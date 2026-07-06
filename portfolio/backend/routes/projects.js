const express = require('express');
const data = require('../data');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function validateProjectBody(body, { partial = false } = {}) {
  const errors = [];
  if (!partial || body.title !== undefined) {
    if (!body.title || typeof body.title !== 'string') errors.push('title is required');
  }
  if (!partial || body.summary !== undefined) {
    if (!body.summary || typeof body.summary !== 'string') errors.push('summary is required');
  }
  if (body.stack !== undefined && !Array.isArray(body.stack)) {
    errors.push('stack must be an array of strings');
  }
  return errors;
}

// GET /api/projects?category=web&featured=true
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.featured !== undefined) filter.featured = req.query.featured === 'true';

    const all = await data.projects().list(filter);
    res.json(all);
  })
);

// GET /api/projects/:idOrSlug
router.get(
  '/:idOrSlug',
  asyncHandler(async (req, res) => {
    const { idOrSlug } = req.params;
    const store = data.projects();
    const bySlug = await store.getBySlug(idOrSlug);
    const project = bySlug || (await store.get(idOrSlug));
    if (!project) {
      return res.status(404).json({ error: `No project found for "${idOrSlug}"` });
    }
    res.json(project);
  })
);

// POST /api/projects
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const errors = validateProjectBody(req.body);
    if (errors.length) return res.status(400).json({ error: errors.join(', ') });

    const payload = { ...req.body };
    if (!payload.slug) payload.slug = slugify(payload.title);

    const created = await data.projects().create(payload);
    res.status(201).json(created);
  })
);

// PUT /api/projects/:id
router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const errors = validateProjectBody(req.body, { partial: true });
    if (errors.length) return res.status(400).json({ error: errors.join(', ') });

    const updated = await data.projects().update(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Project not found' });
    res.json(updated);
  })
);

// DELETE /api/projects/:id
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const removed = await data.projects().remove(req.params.id);
    if (!removed) return res.status(404).json({ error: 'Project not found' });
    res.status(204).send();
  })
);

module.exports = router;
