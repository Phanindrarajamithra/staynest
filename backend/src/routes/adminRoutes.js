const express = require('express');
const adminController = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/analytics', adminController.getAnalytics);
router.get('/users', adminController.getUsers);
router.get('/hostels', adminController.getAllHostels);
router.get('/hostels/pending', adminController.getPendingHostels);
router.put('/approve/:id', adminController.approveHostel);
router.put('/reject/:id', adminController.rejectHostel);
router.delete('/hostels/:id', adminController.deleteHostel);

module.exports = router;
