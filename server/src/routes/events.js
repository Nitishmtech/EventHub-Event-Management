const express = require('express');
const mongoose = require('mongoose');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const auth = require('../middleware/auth');
const { wrap, httpError, pick } = require('../utils/http');
const { getAvailability } = require('../utils/availability');
const { DATE } = require('../utils/validate');

const router = express.Router();
router.use(auth); // every route below needs a logged-in organization

const BASIC = ['name', 'description', 'category', 'date', 'startTime', 'endTime', 'venue', 'mode', 'organizerName', 'contactEmail', 'contactPhone', 'banner', 'logo'];
const EDITABLE = [...BASIC, 'headline', 'tagline', 'theme', 'sections', 'formFields', 'tickets', 'maxRegistrations', 'regStart', 'regEnd'];

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
async function uniqueSlug(name) {
  const base = slugify(name) || 'event';
  let slug = base;
  let i = 1;
  while (await Event.exists({ slug })) slug = `${base}-${++i}`;
  return slug;
}

// ACCESS CONTROL: an event is only found if it belongs to the logged-in organization.
async function ownEvent(req) {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(404, 'Event not found');
  const ev = await Event.findOne({ _id: req.params.id, org: req.org._id });
  if (!ev) throw httpError(404, 'Event not found');
  return ev;
}

function checkBasic(b) {
  if (!b.name || !String(b.name).trim()) throw httpError(400, 'Event name is required');
  if (!DATE.test(b.date || '')) throw httpError(400, 'Choose a valid event date');
  if (b.startTime && b.endTime && b.endTime <= b.startTime) throw httpError(400, 'End time must be after start time');
}

const defaultSections = [
  { type: 'about', title: 'About the event', body: 'Tell visitors what this event is about.', items: [{ a: 'Key highlight one' }, { a: 'Key highlight two' }] },
  { type: 'schedule', title: 'Event schedule', items: [{ a: '10:00 AM', b: 'Registration and welcome' }] },
  { type: 'speakers', title: 'Speakers and guests', items: [] },
  { type: 'sponsors', title: 'Sponsors', items: [], visible: false },
  { type: 'venue', title: 'Venue details', body: '' },
  { type: 'faq', title: 'FAQs', items: [{ a: 'Is there a fee?', b: 'No, registration is free.' }] },
  { type: 'contact', title: 'Contact us', body: '' },
];
const defaultFields = [
  { key: 'full_name', label: 'Full name', type: 'text', required: true },
  { key: 'email', label: 'Email', type: 'email', required: true },
  { key: 'phone', label: 'Phone', type: 'phone', required: true },
];

function checkCollections(b) {
  if (b.formFields) {
    const seen = new Set();
    for (const f of b.formFields) {
      if (!/^[a-z0-9_]{1,40}$/.test(f.key || '')) throw httpError(400, 'Invalid form field key');
      if (seen.has(f.key)) throw httpError(400, 'Duplicate form field');
      seen.add(f.key);
      if (['select', 'radio', 'checkbox'].includes(f.type) && !(f.options && f.options.length))
        throw httpError(400, `Add options for "${f.label}"`);
    }
  }
  if (b.tickets) for (const t of b.tickets) if (!t.name || !String(t.name).trim()) throw httpError(400, 'Every ticket category needs a name');
  for (const k of ['regStart', 'regEnd']) if (b[k] === '') b[k] = null;
  if (b.regStart && b.regEnd && new Date(b.regEnd) <= new Date(b.regStart)) throw httpError(400, 'Registration end must be after start');
}

// POST /api/events - step 1 of the creation flow
router.post(
  '/',
  wrap(async (req, res) => {
    const b = pick(req.body, BASIC);
    checkBasic(b);
    const ev = await Event.create({
      ...b,
      org: req.org._id,
      slug: await uniqueSlug(b.name),
      headline: b.name,
      sections: defaultSections.map((s) => ({ ...s, visible: s.visible !== false })),
      formFields: defaultFields,
      tickets: [{ name: 'General', quantity: 100 }],
      regStart: new Date(),
      regEnd: new Date(b.date + 'T23:59:59'),
    });
    res.status(201).json(ev);
  })
);

// GET /api/events/:id -> event + live availability
router.get(
  '/:id',
  wrap(async (req, res) => {
    const ev = await ownEvent(req);
    res.json({ event: ev, availability: await getAvailability(ev) });
  })
);

// PUT /api/events/:id - details, landing page, form, tickets, capacity (only whitelisted fields)
router.put(
  '/:id',
  wrap(async (req, res) => {
    const ev = await ownEvent(req);
    const b = pick(req.body, EDITABLE);
    checkBasic({ ...ev.toObject(), ...b });
    checkCollections(b);
    ev.set(b);
    await ev.save();
    res.json(ev);
  })
);

// POST /api/events/:id/status  { status: draft | published | closed | cancelled }
router.post(
  '/:id/status',
  wrap(async (req, res) => {
    const ev = await ownEvent(req);
    const { status } = req.body;
    if (!['draft', 'published', 'closed', 'cancelled'].includes(status)) throw httpError(400, 'Invalid status');
    if (status === 'published' && ev.tickets.length === 0) throw httpError(400, 'Add at least one ticket category before publishing');
    ev.status = status;
    await ev.save();
    res.json(ev);
  })
);

router.delete(
  '/:id',
  wrap(async (req, res) => {
    const ev = await ownEvent(req);
    await Registration.deleteMany({ event: ev._id });
    await ev.deleteOne();
    res.json({ ok: true });
  })
);

// ---- participants ----
async function findRegistrations(ev, q) {
  const filter = { event: ev._id };
  if (q.ticket && mongoose.isValidObjectId(q.ticket)) filter.ticketId = q.ticket;
  if (q.from || q.to) {
    filter.createdAt = {};
    if (q.from) filter.createdAt.$gte = new Date(q.from + 'T00:00:00');
    if (q.to) filter.createdAt.$lte = new Date(q.to + 'T23:59:59.999');
  }
  let rows = await Registration.find(filter).sort({ createdAt: -1 }).lean();
  const s = String(q.search || '').trim().toLowerCase();
  if (s) rows = rows.filter((r) => (r.regId + ' ' + Object.values(r.data || {}).join(' ')).toLowerCase().includes(s));
  return rows;
}

router.get(
  '/:id/registrations',
  wrap(async (req, res) => {
    const ev = await ownEvent(req);
    res.json(await findRegistrations(ev, req.query));
  })
);

// CSV export. Cells starting with = + - @ are prefixed so Excel does not run them as formulas.
router.get(
  '/:id/export',
  wrap(async (req, res) => {
    const ev = await ownEvent(req);
    const rows = await findRegistrations(ev, req.query);
    const cell = (v) => {
      let s = Array.isArray(v) ? v.join('; ') : v ?? '';
      s = String(s);
      if (/^[=+\-@]/.test(s)) s = "'" + s;
      return `"${s.replace(/"/g, '""')}"`;
    };
    const header = ['Registration ID', 'Ticket', 'Registered at', ...ev.formFields.map((f) => f.label)];
    const lines = [header.map(cell).join(',')];
    for (const r of rows)
      lines.push([r.regId, r.ticketName, new Date(r.createdAt).toISOString(), ...ev.formFields.map((f) => r.data?.[f.key])].map(cell).join(','));
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${ev.slug}-participants.csv"`);
    res.send('\ufeff' + lines.join('\r\n'));
  })
);

module.exports = router;
