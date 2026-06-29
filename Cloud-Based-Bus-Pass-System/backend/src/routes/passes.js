const express = require('express');
const router = express.Router();
const passController = require('../controllers/passController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', passController.getMyPasses);
router.post('/', passController.createPass);
router.put('/:id/activate', passController.activatePass);
router.post('/:id/renew', passController.renewPass);
router.get('/:id/download', passController.downloadPass);
router.post('/verify', authorize('admin', 'conductor'), passController.verifyPass);

module.exports = router;
