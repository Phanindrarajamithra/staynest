const { body } = require('express-validator');
const { FACILITIES } = require('../models/Hostel');

exports.hostelValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('area').trim().notEmpty().withMessage('Area is required'),
  body('collegeNearby').trim().notEmpty().withMessage('College is required'),
  body('rent').isFloat({ min: 0 }).withMessage('Valid rent is required'),
  body('contactNumber').trim().notEmpty().withMessage('Contact number is required'),
  body('location.lat').isFloat().withMessage('Latitude is required'),
  body('location.lng').isFloat().withMessage('Longitude is required'),
  body('facilities').optional().isArray(),
  body('facilities.*').optional().isIn(FACILITIES),
  body('photos').optional().isArray(),
];

exports.favoriteValidation = [
  body('hostelId').notEmpty().withMessage('Hostel ID is required'),
];
