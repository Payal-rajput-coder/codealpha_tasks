const express = require('express');
const router = express.Router();
const { getAllIntents, createIntent, updateIntent, deleteIntent, bulkImport } = require('../controllers/intentController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

router.get('/', getAllIntents);
router.post('/', createIntent);
router.put('/:id', updateIntent);
router.delete('/:id', deleteIntent);
router.post('/bulk-import', bulkImport);

module.exports = router;
