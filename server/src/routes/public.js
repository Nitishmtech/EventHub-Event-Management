const express = require('express');
const crypto = require('crypto');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { wrap, httpError } = require('../utils/http');
const { getAvailability } = require('../utils/availability');
const { validateAnswers } = require('../utils/validate');
const { sendMail, esc } = require('../utils/mail');

const router = express.Router();

// No login needed here. Drafts are never visible.
const findPublic = (slug) => Event.findOne({ slug, status: { $ne: 'draft' } }).populate('org', 'name logo description');

// GET /api/public/events/:slug
router.get(
  '/events/:slug',
  wrap(async (req, res) => {
    const ev = await findPublic(req.params.slug);
    if (!ev) throw httpError(404, 'Event not found');
    res.json({ event: ev, availability: await getAvailability(ev) });
  })
);

// POST /api/public/events/:slug/register  { ticketId, answers }
router.post(
  '/events/:slug/register',
  wrap(async (req, res) => {
    const ev = await findPublic(req.params.slug);
    if (!ev) throw httpError(404, 'Event not found');

    const av = await getAvailability(ev);
    if (!av.open) throw httpError(400, av.reason);

    const ticket = av.tickets.find((t) => String(t._id) === String(req.body.ticketId));
    if (!ticket) throw httpError(400, 'Choose a ticket category', { ticketId: 'Choose a ticket category' });
    if (ticket.remaining <= 0) throw httpError(400, `${ticket.name} is sold out`, { ticketId: 'This category is sold out' });

    const { errors, clean } = validateAnswers(ev.formFields, req.body.answers);
    if (Object.keys(errors).length) throw httpError(400, 'Please fix the highlighted fields', errors);

    const emailField = ev.formFields.find((f) => f.type === 'email');
    const email = emailField ? clean[emailField.key] : undefined;

    const reg = await Registration.create({
      event: ev._id,
      regId: 'REG-' + crypto.randomBytes(5).toString('hex').toUpperCase(),
      ticketId: ticket._id,
      ticketName: ticket.name,
      email,
      data: clean,
    });

    // Re-check after saving so two people grabbing the last seat at the same time cannot oversell.
    const after = await getAvailability(ev);
    const mine = after.tickets.find((t) => String(t._id) === String(ticket._id));
    const overTicket = mine && mine.registered > mine.quantity;
    const overTotal = ev.maxRegistrations > 0 && after.total > ev.maxRegistrations;
    if (overTicket || overTotal) {
      await reg.deleteOne();
      throw httpError(409, 'Sorry, the last seat was just taken');
    }

    if (email) {
      sendMail({
        to: email,
        subject: `You're registered: ${ev.name}`,
        html: `<h2>Registration confirmed</h2>
          <p>Hi ${esc(clean.full_name || '')}, you are registered for <b>${esc(ev.name)}</b>.</p>
          <p><b>Registration ID:</b> ${esc(reg.regId)}<br/><b>Ticket:</b> ${esc(ticket.name)}<br/>
          <b>Date:</b> ${esc(ev.date)} ${esc(ev.startTime)}<br/><b>Venue:</b> ${esc(ev.venue || ev.mode)}</p>
          <p>Please keep this ID for entry.</p>`,
      }).catch((e) => console.error('Email failed:', e.message));
    }
    res.status(201).json({ regId: reg.regId });
  })
);

// GET /api/public/registrations/:regId - for the confirmation page (no personal answers returned)
router.get(
  '/registrations/:regId',
  wrap(async (req, res) => {
    const reg = await Registration.findOne({ regId: req.params.regId }).populate('event', 'name slug date startTime venue mode').lean();
    if (!reg) throw httpError(404, 'Registration not found');
    res.json({ regId: reg.regId, ticketName: reg.ticketName, createdAt: reg.createdAt, event: reg.event });
  })
);

module.exports = router;
