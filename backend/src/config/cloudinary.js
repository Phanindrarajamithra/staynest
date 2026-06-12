const { v2: cloudinary } = require('cloudinary');
const { cloudinary: cloudinaryConfig } = require('./env');

if (cloudinaryConfig.cloudName) {
  cloudinary.config({
    cloud_name: cloudinaryConfig.cloudName,
    api_key: cloudinaryConfig.apiKey,
    api_secret: cloudinaryConfig.apiSecret,
  });
}

module.exports = cloudinary;
