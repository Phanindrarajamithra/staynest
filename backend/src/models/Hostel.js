const mongoose = require('mongoose');

const FACILITIES = ['WiFi', 'AC', 'Food', 'Laundry', 'Parking', 'Gym', 'Study Room', 'Hot Water'];

const hostelSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: [true, 'Hostel name is required'], trim: true },
    description: { type: String, required: [true, 'Description is required'] },
    city: { type: String, required: [true, 'City is required'], index: true },
    area: { type: String, required: [true, 'Area is required'], index: true },
    collegeNearby: { type: String, required: [true, 'Nearby college is required'], index: true },
    rent: { type: Number, required: [true, 'Rent is required'], min: 0 },
    photos: [{ type: String }],
    facilities: [{ type: String, enum: FACILITIES }],
    location: {
      lat: { type: Number, required: [true, 'Latitude is required'] },
      lng: { type: Number, required: [true, 'Longitude is required'] },
    },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    contactNumber: { type: String, required: [true, 'Contact number is required'] },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Hostel', hostelSchema);
module.exports.FACILITIES = FACILITIES;
