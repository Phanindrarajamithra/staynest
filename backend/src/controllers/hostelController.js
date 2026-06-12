const Hostel = require('../models/Hostel');
const AppError = require('../utils/AppError');
const { haversineDistance } = require('../utils/distance');
const { getPagination, paginatedResponse } = require('../utils/pagination');

const buildFilter = (query, user) => {
  const filter = { status: 'approved' };

  if (query.city) filter.city = new RegExp(query.city, 'i');
  if (query.area) filter.area = new RegExp(query.area, 'i');
  if (query.college) filter.collegeNearby = new RegExp(query.college, 'i');
  if (query.minRent || query.maxRent) {
    filter.rent = {};
    if (query.minRent) filter.rent.$gte = Number(query.minRent);
    if (query.maxRent) filter.rent.$lte = Number(query.maxRent);
  }
  if (query.minRating) filter.rating = { $gte: Number(query.minRating) };

  return filter;
};

exports.getHostels = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = buildFilter(req.query, req.user);

    let hostels = await Hostel.find(filter)
      .populate('ownerId', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    const collegeLat = parseFloat(req.query.collegeLat);
    const collegeLng = parseFloat(req.query.collegeLng);
    const maxDistance = parseFloat(req.query.maxDistance);

    if (!isNaN(collegeLat) && !isNaN(collegeLng)) {
      hostels = hostels.map((h) => ({
        ...h,
        distance: haversineDistance(collegeLat, collegeLng, h.location.lat, h.location.lng),
      }));

      if (!isNaN(maxDistance)) {
        hostels = hostels.filter((h) => h.distance <= maxDistance);
      }

      hostels.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
    }

    const total = hostels.length;
    const paginated = hostels.slice(skip, skip + limit);

    res.json(paginatedResponse(paginated, total, page, limit));
  } catch (error) {
    next(error);
  }
};

exports.getHostel = async (req, res, next) => {
  try {
    const hostel = await Hostel.findById(req.params.id).populate('ownerId', 'name email');

    if (!hostel) {
      return next(new AppError('Hostel not found', 404));
    }

    const isOwner = req.user && String(hostel.ownerId._id || hostel.ownerId) === String(req.user._id);
    const isAdmin = req.user?.role === 'admin';

    if (hostel.status !== 'approved' && !isOwner && !isAdmin) {
      return next(new AppError('Hostel not found', 404));
    }

    let data = hostel.toObject();
    const collegeLat = parseFloat(req.query.collegeLat);
    const collegeLng = parseFloat(req.query.collegeLng);

    if (!isNaN(collegeLat) && !isNaN(collegeLng)) {
      data.distance = haversineDistance(
        collegeLat,
        collegeLng,
        hostel.location.lat,
        hostel.location.lng
      );
    }

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.createHostel = async (req, res, next) => {
  try {
    const hostel = await Hostel.create({ ...req.body, ownerId: req.user._id, status: 'pending' });
    res.status(201).json({ success: true, data: hostel });
  } catch (error) {
    next(error);
  }
};

exports.updateHostel = async (req, res, next) => {
  try {
    let hostel = await Hostel.findById(req.params.id);

    if (!hostel) {
      return next(new AppError('Hostel not found', 404));
    }

    if (String(hostel.ownerId) !== String(req.user._id) && req.user.role !== 'admin') {
      return next(new AppError('Not authorized to update this hostel', 403));
    }

    const majorFields = ['name', 'description', 'rent', 'city', 'area', 'collegeNearby', 'location'];
    const changedMajor = majorFields.some(
      (f) => req.body[f] !== undefined && JSON.stringify(req.body[f]) !== JSON.stringify(hostel[f])
    );

    Object.assign(hostel, req.body);
    if (changedMajor && req.user.role !== 'admin') {
      hostel.status = 'pending';
    }

    await hostel.save();
    res.json({ success: true, data: hostel });
  } catch (error) {
    next(error);
  }
};

exports.deleteHostel = async (req, res, next) => {
  try {
    const hostel = await Hostel.findById(req.params.id);

    if (!hostel) {
      return next(new AppError('Hostel not found', 404));
    }

    if (String(hostel.ownerId) !== String(req.user._id) && req.user.role !== 'admin') {
      return next(new AppError('Not authorized to delete this hostel', 403));
    }

    await hostel.deleteOne();
    res.json({ success: true, message: 'Hostel deleted' });
  } catch (error) {
    next(error);
  }
};

exports.getMyHostels = async (req, res, next) => {
  try {
    const hostels = await Hostel.find({ ownerId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: hostels });
  } catch (error) {
    next(error);
  }
};
