const express = require('express');
const multer = require('multer');
const uploadController = require('../controllers/uploadController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files allowed'), false);
  },
});

router.post('/', protect, authorize('owner', 'admin'), upload.single('image'), uploadController.uploadImage);

module.exports = router;
