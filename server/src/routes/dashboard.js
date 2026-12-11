const express = require('express');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const auth = require('../middleware/auth');
const { wrap } = require('../utils/http');

const router = express.Router();

// GET /api/dashboard - numbers for the logged-in organization only
router.get(
  '/',
  auth,
  wrap(async (req, res) => {
    const events = await Event.find({ org: req.org._id }).sort({ date: 1 }).select('name slug date startTime venue mode status banner').lean();
    const ids = events.map((e) => e._id);
    const counts = await Registration.aggregate([{ $match: { event: { $in: ids } } }, { $group: { _id: '$event', n: { $sum: 1 } } }]);
    const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
    events.forEach((e) => (e.registrations = countMap[String(e._id)] || 0));

    const today = new Date().toISOString().slice(0, 10);
    const recent = await Registration.find({ event: { $in: ids } }).sort({ createdAt: -1 }).limit(8).lean();
    const nameMap = Object.fromEntries(events.map((e) => [String(e._id), e.name]));

    res.json({
      totalEvents: events.length,
      activeEvents: events.filter((e) => e.status === 'published').length,
      totalRegistrations: counts.reduce((s, c) => s + c.n, 0),
      upcoming: events.filter((e) => e.date >= today),
      past: events.filter((e) => e.date < today).reverse(),
      recent: recent.map((r) => ({
        regId: r.regId,
        eventId: r.event,
        eventName: nameMap[String(r.event)],
        ticketName: r.ticketName,
        createdAt: r.createdAt,
        who: r.data?.full_name || r.email || '-',
      })),
    });
  })
);

module.exports = router;
