const express = require('express');
const router = express.Router();
const Route = require('../models/Route');
const { protect, authorize } = require('../middleware/auth');

// Public - get all active routes
router.get('/', async (req, res) => {
  const { search, page = 1, limit = 20 } = req.query;
  const query = { isActive: true };
  if (search) query.$text = { $search: search };

  const routes = await Route.find(query).limit(limit * 1).skip((page - 1) * limit);
  const total = await Route.countDocuments(query);
  res.json({ success: true, routes, total });
});

router.get('/:id', async (req, res) => {
  const route = await Route.findById(req.params.id);
  if (!route) return res.status(404).json({ error: 'Route not found' });
  res.json({ success: true, route });
});

// Admin only
router.post('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const route = await Route.create(req.body);
    res.status(201).json({ success: true, route });
  } catch (err) { next(err); }
});

router.put('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const route = await Route.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!route) return res.status(404).json({ error: 'Route not found' });
    res.json({ success: true, route });
  } catch (err) { next(err); }
});

router.delete('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    await Route.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: 'Route deactivated' });
  } catch (err) { next(err); }
});

module.exports = router;
