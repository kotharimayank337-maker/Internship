const express = require('express');
const data = require('../data');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/contact  — a visitor sending you a message
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { name, email, subject, body } = req.body;
    const errors = [];
    if (!name) errors.push('name is required');
    if (!email || !EMAIL_RE.test(email)) errors.push('a valid email is required');
    if (!body) errors.push('body (your message) is required');
    if (errors.length) return res.status(400).json({ error: errors.join(', ') });

    const saved = await data.messages().create({ name, email, subject, body });
    res.status(201).json({ message: 'Thanks for reaching out — I will get back to you soon.', id: saved._id });
  })
);

// GET /api/contact — list received messages (you'd normally protect this with auth)
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const all = await data.messages().list();
    res.json(all);
  })
);

module.exports = router;
