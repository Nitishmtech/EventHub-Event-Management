const Registration = require('../models/Registration');

// Works out seats, remaining seats and whether registration is open right now.
async function getAvailability(event) {
  const rows = await Registration.aggregate([
    { $match: { event: event._id } },
    { $group: { _id: '$ticketId', n: { $sum: 1 } } },
  ]);
  const byTicket = {};
  let total = 0;
  for (const r of rows) {
    total += r.n;
    if (r._id) byTicket[String(r._id)] = r.n;
  }

  let remaining = 0;
  const tickets = event.tickets.map((t) => {
    const registered = byTicket[String(t._id)] || 0;
    const left = Math.max(0, t.quantity - registered);
    remaining += left;
    return { _id: t._id, name: t.name, quantity: t.quantity, registered, remaining: left };
  });
  if (event.maxRegistrations > 0) {
    remaining = Math.min(remaining, Math.max(0, event.maxRegistrations - total));
    tickets.forEach((t) => (t.remaining = Math.min(t.remaining, remaining)));
  }

  const now = new Date();
  let reason = '';
  if (event.status === 'draft') reason = 'This event is not published yet';
  else if (event.status === 'cancelled') reason = 'This event has been cancelled';
  else if (event.status === 'closed') reason = 'Registrations are closed';
  else if (event.regStart && now < event.regStart) reason = 'Registration has not started yet';
  else if (event.regEnd && now > event.regEnd) reason = 'Registration has ended';
  else if (tickets.length === 0) reason = 'No tickets are available';
  else if (remaining <= 0) reason = 'Sold out. No seats left';

  return { total, remaining, tickets, open: !reason, reason };
}

module.exports = { getAvailability };
