const Favorite = require('../models/Favorite');
const Hostel = require('../models/Hostel');
const AppError = require('../utils/AppError');

exports.addFavorite = async (req, res, next) => {
  try {
    const { hostelId } = req.body;

    const hostel = await Hostel.findById(hostelId);
    if (!hostel || hostel.status !== 'approved') {
      return next(new AppError('Hostel not found', 404));
    }

    const existing = await Favorite.findOne({ userId: req.user._id, hostelId });
    if (existing) {
      return next(new AppError('Already in favorites', 400));
    }

    const favorite = await Favorite.create({ userId: req.user._id, hostelId });
    res.status(201).json({ success: true, data: favorite });
  } catch (error) {
    next(error);
  }
};

exports.removeFavorite = async (req, res, next) => {
  try {
    const favorite = await Favorite.findOneAndDelete({
      userId: req.user._id,
      hostelId: req.params.hostelId,
    });

    if (!favorite) {
      return next(new AppError('Favorite not found', 404));
    }

    res.json({ success: true, message: 'Removed from favorites' });
  } catch (error) {
    next(error);
  }
};

exports.getFavorites = async (req, res, next) => {
  try {
    const favorites = await Favorite.find({ userId: req.user._id })
      .populate({
        path: 'hostelId',
        match: { status: 'approved' },
      })
      .sort({ createdAt: -1 });

    const hostels = favorites.filter((f) => f.hostelId).map((f) => f.hostelId);

    res.json({ success: true, data: hostels });
  } catch (error) {
    next(error);
  }
};
