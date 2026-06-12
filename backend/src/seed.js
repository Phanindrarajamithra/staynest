const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const connectDB = require('./config/db');
const User = require('./models/User');
const Hostel = require('./models/Hostel');

const seed = async () => {
  await connectDB();

  const adminEmail = 'admin@staynest.com';
  let admin = await User.findOne({ email: adminEmail });

  if (!admin) {
    admin = await User.create({
      name: 'Admin',
      email: adminEmail,
      password: 'admin123',
      role: 'admin',
    });
    console.log('Admin user created: admin@staynest.com / admin123');
  }

  let owner = await User.findOne({ email: 'owner@staynest.com' });
  if (!owner) {
    owner = await User.create({
      name: 'Demo Owner',
      email: 'owner@staynest.com',
      password: 'owner123',
      role: 'owner',
    });
    console.log('Owner user created: owner@staynest.com / owner123');
  }

  const existingHostels = await Hostel.countDocuments();
  if (existingHostels === 0) {
    await Hostel.insertMany([
      {
        ownerId: owner._id,
        name: 'Sunrise PG for Boys',
        description: 'Clean and affordable PG near college campus with homely food and WiFi.',
        city: 'Bangalore',
        area: 'Koramangala',
        collegeNearby: 'Christ University',
        rent: 8500,
        photos: ['https://images.unsplash.com/photo-1560448204-e02f11c2d0e2?w=800'],
        facilities: ['WiFi', 'Food', 'Laundry', 'Hot Water'],
        location: { lat: 12.9352, lng: 77.6245 },
        rating: 4.5,
        contactNumber: '+919876543210',
        status: 'approved',
      },
      {
        ownerId: owner._id,
        name: 'Green Valley Girls Hostel',
        description: 'Safe girls hostel with 24/7 security, AC rooms, and study room.',
        city: 'Bangalore',
        area: 'Indiranagar',
        collegeNearby: 'RV College',
        rent: 12000,
        photos: ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800'],
        facilities: ['WiFi', 'AC', 'Food', 'Study Room'],
        location: { lat: 12.9784, lng: 77.6408 },
        rating: 4.8,
        contactNumber: '+919876543211',
        status: 'approved',
      },
      {
        ownerId: owner._id,
        name: 'Budget Stay PG',
        description: 'Affordable option for students on a tight budget.',
        city: 'Pune',
        area: 'Viman Nagar',
        collegeNearby: 'Symbiosis University',
        rent: 6000,
        photos: ['https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800'],
        facilities: ['WiFi', 'Hot Water'],
        location: { lat: 18.5679, lng: 73.9143 },
        rating: 3.9,
        contactNumber: '+919876543212',
        status: 'pending',
      },
    ]);
    console.log('Sample hostels seeded');
  }

  console.log('Seed complete');
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
