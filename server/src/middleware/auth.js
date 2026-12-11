const jwt = require('jsonwebtoken');
const Organization = require('../models/Organization');

// Reads "Authorization: Bearer <token>", loads the organization and puts it on req.org
module.exports = async (req, res, next) => {
  try {
    const h = req.headers.authorization || '';
    const token = h.startsWith('Bearer ') ? h.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Please log in' });
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    const org = await Organization.findById(id);
    if (!org || !org.active) return res.status(401).json({ message: 'Account not available' });
    req.org = org;
    next();
  } catch {
    res.status(401).json({ message: 'Session expired. Please log in again' });
  }
};
