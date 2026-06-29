const Intent = require('../models/Intent');

exports.getAllIntents = async (req, res) => {
  try {
    const { search, category, page = 1, limit = 20 } = req.query;
    const query = {};
    if (search) {
      query.$or = [
        { displayName: { $regex: search, $options: 'i' } },
        { tag: { $regex: search, $options: 'i' } },
        { patterns: { $elemMatch: { $regex: search, $options: 'i' } } },
      ];
    }
    if (category) query.category = category;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const intents = await Intent.find(query).sort({ priority: -1, usageCount: -1 }).skip(skip).limit(parseInt(limit));
    const total = await Intent.countDocuments(query);

    res.json({ success: true, intents, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createIntent = async (req, res) => {
  try {
    const intent = await Intent.create(req.body);
    res.status(201).json({ success: true, intent });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: 'Intent tag already exists.' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateIntent = async (req, res) => {
  try {
    const intent = await Intent.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!intent) return res.status(404).json({ success: false, message: 'Intent not found.' });
    res.json({ success: true, intent });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteIntent = async (req, res) => {
  try {
    const intent = await Intent.findByIdAndDelete(req.params.id);
    if (!intent) return res.status(404).json({ success: false, message: 'Intent not found.' });
    res.json({ success: true, message: 'Intent deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.bulkImport = async (req, res) => {
  try {
    const { intents } = req.body;
    if (!Array.isArray(intents)) {
      return res.status(400).json({ success: false, message: 'intents must be an array.' });
    }
    const results = await Intent.insertMany(intents, { ordered: false });
    res.json({ success: true, imported: results.length, message: `${results.length} intents imported.` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message, imported: err.insertedDocs?.length || 0 });
  }
};
