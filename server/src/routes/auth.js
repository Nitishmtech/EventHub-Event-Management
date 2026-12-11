const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const Organization = require('../models/Organization');
const auth = require('../middleware/auth');
const upload = require('../utils/upload');
const { wrap, httpError } = require('../utils/http');
const { EMAIL, PHONE } = require('../utils/validate');

const router = express.Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 50, message: { message: 'Too many attempts, try again later' } });
const sign = (org) => jwt.sign({ id: org._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// POST /api/auth/signup  (multipart: name, email, phone, password, description, logo)
router.post(
  '/signup',
  limiter,
  upload.single('logo'),
  wrap(async (req, res) => {
    const { name, email, phone, password, description } = req.body;
    const errors = {};
    if (!name || name.trim().length < 2) errors.name = 'Enter the organization name';
    if (!EMAIL.test(email || '')) errors.email = 'Enter a valid email';
    if (!PHONE.test(phone || '')) errors.phone = 'Enter a valid phone number';
    if (!password || password.length < 6) errors.password = 'Password must be at least 6 characters';
    if (Object.keys(errors).length) throw httpError(400, 'Please fix the highlighted fields', errors);

    if (await Organization.exists({ email: email.toLowerCase() }))
      throw httpError(409, 'An account with this email already exists', { email: 'Email already registered' });

    const org = await Organization.create({
      name: name.trim(),
      email,
      phone: phone.trim(),
      description: (description || '').slice(0, 1000),
      logo: req.file ? `/uploads/${req.file.filename}` : undefined,
      passwordHash: await bcrypt.hash(password, 10),
    });
    res.status(201).json({ token: sign(org), org });
  })
);

// POST /api/auth/login
router.post(
  '/login',
  limiter,
  wrap(async (req, res) => {
    const { email, password } = req.body;
    const org = await Organization.findOne({ email: String(email || '').toLowerCase() });
    if (!org || !(await bcrypt.compare(String(password || ''), org.passwordHash)))
      throw httpError(401, 'Wrong email or password');
    if (!org.active) throw httpError(403, 'This account has been deactivated');
    res.json({ token: sign(org), org });
  })
);

router.get('/me', auth, (req, res) => res.json({ org: req.org }));

module.exports = router;
