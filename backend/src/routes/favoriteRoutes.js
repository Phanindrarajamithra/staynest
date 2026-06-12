const express = require('express');
const favoriteController = require('../controllers/favoriteController');
const { favoriteValidation } = require('../validators/hostelValidator');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('student'));

router.get('/', favoriteController.getFavorites);
router.post('/', favoriteValidation, validate, favoriteController.addFavorite);
router.delete('/:hostelId', favoriteController.removeFavorite);

module.exports = router;
