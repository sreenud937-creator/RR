const Station = require('../models/Station');

// @desc    Get all stations or search autocomplete by ?q=
// @route   GET /api/stations
// @access  Public
const getStations = async (req, res, next) => {
  try {
    const { q, suburban } = req.query;
    const filter = {};

    if (suburban === 'true') {
      filter.isSuburban = true;
    }

    if (q && q.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [{ stationName: regex }, { stationCode: regex }, { city: regex }];
    }

    const stations = await Station.find(filter).sort({ stationName: 1 }).limit(100);
    res.status(200).json({
      success: true,
      count: stations.length,
      stations,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new station
// @route   POST /api/stations
// @access  Private/Admin
const createStation = async (req, res, next) => {
  try {
    const { stationName, stationCode, city, state, zone, platforms, isSuburban } = req.body;
    if (!stationName || !stationCode || !city || !state) {
      return res.status(400).json({
        success: false,
        message: 'Station name, code, city, and state are required.',
      });
    }

    const station = await Station.create({
      stationName: stationName.trim(),
      stationCode: stationCode.trim().toUpperCase(),
      city: city.trim(),
      state: state.trim(),
      zone: zone ? zone.trim().toUpperCase() : 'IR',
      platforms: Number(platforms) || 4,
      isSuburban: Boolean(isSuburban),
    });

    res.status(201).json({
      success: true,
      message: 'Station added successfully.',
      station,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update station
// @route   PUT /api/stations/:id
// @access  Private/Admin
const updateStation = async (req, res, next) => {
  try {
    const updates = { ...req.body };
    if (updates.stationCode) updates.stationCode = updates.stationCode.trim().toUpperCase();

    const station = await Station.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!station) {
      return res.status(404).json({ success: false, message: 'Station not found.' });
    }

    res.status(200).json({
      success: true,
      message: 'Station updated successfully.',
      station,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete station
// @route   DELETE /api/stations/:id
// @access  Private/Admin
const deleteStation = async (req, res, next) => {
  try {
    const station = await Station.findByIdAndDelete(req.params.id);
    if (!station) {
      return res.status(404).json({ success: false, message: 'Station not found.' });
    }

    res.status(200).json({
      success: true,
      message: 'Station deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStations,
  createStation,
  updateStation,
  deleteStation,
};
