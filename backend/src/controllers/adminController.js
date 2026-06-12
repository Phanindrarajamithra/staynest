const User = require('../models/User');
const Hostel = require('../models/Hostel');
const AppError = require('../utils/AppError');
const { getPagination, paginatedResponse } = require('../utils/pagination');

exports.getUsers = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};

    if (req.query.role) filter.role = req.query.role;
    if (req.query.search) {
      filter.$or = [
        { name: new RegExp(req.query.search, 'i') },
        { email: new RegExp(req.query.search, 'i') },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(filter),
    ]);

    res.json(paginatedResponse(users, total, page, limit));
  } catch (error) {
    next(error);
  }
};

exports.getPendingHostels = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);

    const [hostels, total] = await Promise.all([
      Hostel.find({ status: 'pending' })
        .populate('ownerId', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Hostel.countDocuments({ status: 'pending' }),
    ]);

    res.json(paginatedResponse(hostels, total, page, limit));
  } catch (error) {
    next(error);
  }
};

exports.getAllHostels = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};
    if (req.query.status) filter.status = req.query.status;

    const [hostels, total] = await Promise.all([
      Hostel.find(filter).populate('ownerId', 'name email').sort({ createdAt: -1 }).skip(skip).limit(limit),
      Hostel.countDocuments(filter),
    ]);

    res.json(paginatedResponse(hostels, total, page, limit));
  } catch (error) {
    next(error);
  }
};

exports.approveHostel = async (req, res, next) => {
  try {
    const hostel = await Hostel.findByIdAndUpdate(
      req.params.id,
      { status: 'approved' },
      { new: true }
    );

    if (!hostel) {
      return next(new AppError('Hostel not found', 404));
    }

    res.json({ success: true, data: hostel });
  } catch (error) {
    next(error);
  }
};

exports.rejectHostel = async (req, res, next) => {
  try {
    const hostel = await Hostel.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected' },
      { new: true }
    );

    if (!hostel) {
      return next(new AppError('Hostel not found', 404));
    }

    res.json({ success: true, data: hostel });
  } catch (error) {
    next(error);
  }
};

exports.deleteHostel = async (req, res, next) => {
  try {
    const hostel = await Hostel.findByIdAndDelete(req.params.id);

    if (!hostel) {
      return next(new AppError('Hostel not found', 404));
    }

    res.json({ success: true, message: 'Hostel removed' });
  } catch (error) {
    next(error);
  }
};

exports.getAnalytics = async (req, res, next) => {
  try {
    const [usersByRole, hostelsByStatus, topCities, recentUsers] = await Promise.all([
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
      Hostel.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Hostel.aggregate([
        { $group: { _id: '$city', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
      ]),
      User.aggregate([
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 30 },
      ]),
    ]);

    const totalUsers = usersByRole.reduce((sum, r) => sum + r.count, 0);
    const totalHostels = hostelsByStatus.reduce((sum, s) => sum + s.count, 0);

    res.json({
      success: true,
      data: {
        totalUsers,
        totalHostels,
        usersByRole: Object.fromEntries(usersByRole.map((r) => [r._id, r.count])),
        hostelsByStatus: Object.fromEntries(hostelsByStatus.map((s) => [s._id, s.count])),
        topCities: topCities.map((c) => ({ city: c._id, count: c.count })),
        registrationsOverTime: recentUsers.map((r) => ({ date: r._id, count: r.count })),
      },
    });
  } catch (error) {
    next(error);
  }
};
