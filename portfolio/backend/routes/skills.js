const express = require('express');
const data = require('../data');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

// GET /api/skills?category=frontend
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    const all = await data.skills().list(filter);
    res.json(all);
  })
);

// POST /api/skills
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'name is required' });
    const created = await data.skills().create(req.body);
    res.status(201).json(created);
  })
);

// PUT /api/skills/:id
router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const updated = await data.skills().update(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Skill not found' });
    res.json(updated);
  })
);

// DELETE /api/skills/:id
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const removed = await data.skills().remove(req.params.id);
    if (!removed) return res.status(404).json({ error: 'Skill not found' });
    res.status(204).send();
  })
);

module.exports = router;
