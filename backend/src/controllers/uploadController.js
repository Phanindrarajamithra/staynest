const cloudinary = require('../config/cloudinary');
const AppError = require('../utils/AppError');

exports.uploadImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new AppError('No file uploaded', 400));
    }

    if (!process.env.CLOUDINARY_CLOUD_NAME) {
      // Fallback for dev without Cloudinary — return base64 data URL
      const base64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
      return res.json({
        success: true,
        data: { url: base64, publicId: 'local-dev' },
      });
    }

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'staynest/hostels' },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      stream.end(req.file.buffer);
    });

    res.json({
      success: true,
      data: { url: result.secure_url, publicId: result.public_id },
    });
  } catch (error) {
    next(error);
  }
};
