const express = require('express');
const router = express.Router();
const Bus = require('../models/Bus');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, authorize('admin'), async (req, res) => {
  const buses = await Bus.find().populate('assignedRoute', 'routeNumber name');
  res.json({ success: true, buses });
});
router.get('/:id', protect, async (req, res) => {
  const bus = await Bus.findById(req.params.id).populate('assignedRoute');
  if (!bus) return res.status(404).json({ error: 'Bus not found' });
  res.json({ success: true, bus });
});
router.post('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const bus = await Bus.create(req.body);
    res.status(201).json({ success: true, bus });
  } catch (err) { next(err); }
});
router.put('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const bus = await Bus.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, bus });
  } catch (err) { next(err); }
});

module.exports = router;
