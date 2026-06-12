const express = require('express');
const hostelController = require('../controllers/hostelController');
const { hostelValidation } = require('../validators/hostelValidator');
const validate = require('../middleware/validate');
const { protect, authorize, optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', optionalAuth, hostelController.getHostels);
router.get('/mine', protect, authorize('owner'), hostelController.getMyHostels);
router.get('/:id', optionalAuth, hostelController.getHostel);
router.post('/', protect, authorize('owner'), hostelValidation, validate, hostelController.createHostel);
router.put('/:id', protect, authorize('owner', 'admin'), hostelController.updateHostel);
router.delete('/:id', protect, authorize('owner', 'admin'), hostelController.deleteHostel);

module.exports = router;
