const mongoose = require('mongoose');
const Train = require('../models/Train');
const Station = require('../models/Station');
const Coach = require('../models/Coach');
const Schedule = require('../models/Schedule');
const { TRAIN_IMAGES } = require('../utils/sampleData');

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const timeToMinutes = (hhmm) => {
  if (!hhmm || !hhmm.includes(':')) return 0;
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};

const getTimeSlotFromHHMM = (hhmm) => {
  const mins = timeToMinutes(hhmm);
  if (mins >= 300 && mins < 720) return 'Morning'; // 05:00 - 11:59
  if (mins >= 720 && mins < 1020) return 'Afternoon'; // 12:00 - 16:59
  if (mins >= 1020 && mins < 1260) return 'Evening'; // 17:00 - 20:59
  return 'Night'; // 21:00 - 04:59
};

const formatDurationText = (minutes) => {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m`;
};

const extractCode = (input) => {
  if (!input) return '';
  const match = input.match(/\(([^)]+)\)/);
  if (match) return match[1].trim().toUpperCase();
  return input.trim().toUpperCase();
};

const matchesStation = (stopOrStation, queryText) => {
  if (!queryText) return true;
  const raw = queryText.trim().toLowerCase();
  const code = extractCode(queryText).toLowerCase();
  return (
    stopOrStation.stationCode?.toLowerCase() === code ||
    stopOrStation.stationName?.toLowerCase().includes(raw) ||
    stopOrStation.city?.toLowerCase().includes(raw)
  );
};

// @desc    Get all trains with optional filters
// @route   GET /api/trains
// @access  Public
const getTrains = async (req, res, next) => {
  try {
    const { category, isLocal, q, status } = req.query;
    const filter = {};

    if (status !== 'all') {
      filter.status = 'active';
    }
    if (category && category !== 'All') {
      filter.trainType = category;
    }
    if (isLocal === 'true') {
      filter.isLocal = true;
    } else if (isLocal === 'false') {
      filter.isLocal = false;
    }
    if (q && q.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [
        { trainNumber: regex },
        { trainName: regex },
        { 'source.stationName': regex },
        { 'source.stationCode': regex },
        { 'destination.stationName': regex },
        { 'destination.stationCode': regex },
      ];
    }

    const trains = await Train.find(filter).sort({ departureTime: 1 });
    res.status(200).json({
      success: true,
      count: trains.length,
      trains,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Search trains by source, destination, date, category, filters & sorting
// @route   POST /api/trains/search
// @access  Public
const searchTrains = async (req, res, next) => {
  try {
    const {
      from = '',
      to = '',
      journeyDate = '',
      category = 'All',
      departureSlot = 'All',
      arrivalSlot = 'All',
      minFare,
      maxFare,
      maxDurationHours,
      sortBy = 'earliest',
    } = req.body;

    const query = { status: 'active' };
    if (category && category !== 'All') {
      query.trainType = category;
    }

    let trains = await Train.find(query);

    // Filter by day of week if journeyDate provided
    if (journeyDate) {
      const dt = new Date(journeyDate);
      if (!Number.isNaN(dt.getTime())) {
        const dayStr = DAY_NAMES[dt.getDay()];
        trains = trains.filter((t) => t.runningDays.includes(dayStr));
      }
    }

    // Match source & destination (supports intermediate stations in order)
    if (from.trim() || to.trim()) {
      trains = trains.filter((t) => {
        const stops = t.stations && t.stations.length > 0 ? t.stations : [t.source, t.destination];
        let fromIdx = -1;
        let toIdx = -1;

        if (from.trim()) {
          fromIdx = stops.findIndex((st) => matchesStation(st, from));
          if (fromIdx === -1 && matchesStation(t.source, from)) fromIdx = 0;
          if (fromIdx === -1) return false;
        } else {
          fromIdx = 0;
        }

        if (to.trim()) {
          toIdx = stops.findIndex((st, idx) => idx > fromIdx && matchesStation(st, to));
          if (toIdx === -1 && matchesStation(t.destination, to) && fromIdx < stops.length - 1) {
            toIdx = stops.length - 1;
          }
          if (toIdx === -1) return false;
        }

        return true;
      });
    }

    // Time slot & fare & duration filters
    trains = trains.filter((t) => {
      if (departureSlot && departureSlot !== 'All') {
        if (getTimeSlotFromHHMM(t.departureTime) !== departureSlot) return false;
      }
      if (arrivalSlot && arrivalSlot !== 'All') {
        if (getTimeSlotFromHHMM(t.arrivalTime) !== arrivalSlot) return false;
      }
      if (minFare !== undefined && minFare !== '' && t.baseFare < Number(minFare)) return false;
      if (maxFare !== undefined && maxFare !== '' && t.baseFare > Number(maxFare)) return false;
      if (maxDurationHours && t.durationMinutes > Number(maxDurationHours) * 60) return false;
      return true;
    });

    // Sorting
    if (sortBy === 'duration') {
      trains.sort((a, b) => a.durationMinutes - b.durationMinutes);
    } else if (sortBy === 'fare') {
      trains.sort((a, b) => a.baseFare - b.baseFare);
    } else {
      trains.sort((a, b) => timeToMinutes(a.departureTime) - timeToMinutes(b.departureTime));
    }

    res.status(200).json({
      success: true,
      count: trains.length,
      trains,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Dedicated local / suburban / MEMU / DEMU timetable search
// @route   GET /api/trains/local
// @access  Public
const getLocalTrains = async (req, res, next) => {
  try {
    const { from = '', to = '', timeSlot = 'All', trainType = 'All' } = req.query;

    const filter = {
      status: 'active',
      $or: [{ isLocal: true }, { trainType: { $in: ['Local', 'MEMU', 'DEMU'] } }],
    };

    if (trainType && trainType !== 'All') {
      filter.trainType = trainType;
    }

    let trains = await Train.find(filter);

    if (from.trim() || to.trim()) {
      trains = trains.filter((t) => {
        const stops = t.stations && t.stations.length > 0 ? t.stations : [t.source, t.destination];
        let fromIdx = 0;
        if (from.trim()) {
          fromIdx = stops.findIndex((st) => matchesStation(st, from));
          if (fromIdx === -1) return false;
        }
        if (to.trim()) {
          const toIdx = stops.findIndex((st, idx) => idx > fromIdx && matchesStation(st, to));
          if (toIdx === -1) return false;
        }
        return true;
      });
    }

    if (timeSlot && timeSlot !== 'All') {
      trains = trains.filter((t) => {
        const slot = t.timeSlot || getTimeSlotFromHHMM(t.departureTime);
        return slot === timeSlot;
      });
    }

    // Chronological order
    trains.sort((a, b) => timeToMinutes(a.departureTime) - timeToMinutes(b.departureTime));

    // Identify next available train relative to current IST time
    const now = new Date();
    const nowMins = now.getHours() * 60 + now.getMinutes();
    const nextTrain =
      trains.find((t) => timeToMinutes(t.departureTime) >= nowMins) || trains[0] || null;

    res.status(200).json({
      success: true,
      isDemonstrationData: true,
      count: trains.length,
      nextAvailableTrainId: nextTrain ? nextTrain._id : null,
      trains,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single train details by ID or trainNumber
// @route   GET /api/trains/:id
// @access  Public
const getTrainById = async (req, res, next) => {
  try {
    const { id } = req.params;
    let train = null;

    if (mongoose.Types.ObjectId.isValid(id)) {
      train = await Train.findById(id);
    }
    if (!train) {
      train = await Train.findOne({ trainNumber: id.trim() });
    }

    if (!train) {
      return res.status(404).json({ success: false, message: 'Train not found.' });
    }

    const [schedule, coachRecords] = await Promise.all([
      Schedule.findOne({ train: train._id }),
      Coach.find({ train: train._id }),
    ]);

    res.status(200).json({
      success: true,
      train,
      schedule,
      coachRecords,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get simulated live train status by train number
// @route   GET /api/trains/live/:trainNumber
// @access  Public
const getLiveTrainStatus = async (req, res, next) => {
  try {
    const trainNumber = req.params.trainNumber.trim();
    const train = await Train.findOne({ trainNumber });
    if (!train) {
      return res.status(404).json({
        success: false,
        message: `No train found with number ${trainNumber}.`,
      });
    }

    const schedule = await Schedule.findOne({ train: train._id });

    res.status(200).json({
      success: true,
      isDemonstrationData: true,
      disclaimer:
        'This live status is simulated demonstration data for academic purposes and does not reflect real-time Indian Railways telemetry.',
      train: {
        _id: train._id,
        trainNumber: train.trainNumber,
        trainName: train.trainName,
        trainType: train.trainType,
        source: train.source,
        destination: train.destination,
        departureTime: train.departureTime,
        arrivalTime: train.arrivalTime,
        durationText: train.durationText,
        runningDays: train.runningDays,
        stations: train.stations,
      },
      liveStatus: schedule?.liveStatus || {
        statusLabel: 'On Time',
        delayMinutes: 0,
        currentStationCode: train.source.stationCode,
        currentStationName: train.source.stationName,
        nextStationName: train.destination.stationName,
        statusMessage: 'Demonstration Schedule: Train ready at origin station.',
        isSimulatedDemo: true,
        lastUpdated: new Date(),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new train (Admin)
// @route   POST /api/trains
// @access  Private/Admin
const createTrain = async (req, res, next) => {
  try {
    const {
      trainNumber,
      trainName,
      trainType,
      sourceCode,
      destinationCode,
      departureTime,
      arrivalTime,
      durationMinutes,
      runningDays,
      coaches,
      baseFare,
      stations,
      isLocal,
      frequency,
      image,
    } = req.body;

    if (!trainNumber || !trainName || !trainType || !sourceCode || !destinationCode || !departureTime || !arrivalTime) {
      return res.status(400).json({
        success: false,
        message: 'Train number, name, category, source, destination, departure and arrival times are required.',
      });
    }

    const [srcStation, dstStation] = await Promise.all([
      Station.findOne({ stationCode: sourceCode.toUpperCase().trim() }),
      Station.findOne({ stationCode: destinationCode.toUpperCase().trim() }),
    ]);

    if (!srcStation || !dstStation) {
      return res.status(400).json({
        success: false,
        message: 'Valid existing source and destination station codes are required.',
      });
    }

    if (srcStation._id.equals(dstStation._id)) {
      return res.status(400).json({
        success: false,
        message: 'Source and destination stations cannot be the same.',
      });
    }

    const computedMinutes =
      Number(durationMinutes) ||
      (() => {
        const diff = timeToMinutes(arrivalTime) - timeToMinutes(departureTime);
        return diff > 0 ? diff : diff + 1440;
      })();

    const defaultStops =
      Array.isArray(stations) && stations.length >= 2
        ? stations
        : [
            {
              station: srcStation._id,
              stationCode: srcStation.stationCode,
              stationName: srcStation.stationName,
              arrivalTime: 'Start',
              departureTime,
              dayNumber: 1,
              distanceKm: 0,
              haltMinutes: 0,
              platform: '1',
            },
            {
              station: dstStation._id,
              stationCode: dstStation.stationCode,
              stationName: dstStation.stationName,
              arrivalTime,
              departureTime: 'End',
              dayNumber: 1,
              distanceKm: 250,
              haltMinutes: 0,
              platform: '1',
            },
          ];

    const trainCoaches =
      Array.isArray(coaches) && coaches.length > 0
        ? coaches
        : [
            {
              coachClass: trainType === 'Local' || trainType === 'MEMU' || trainType === 'DEMU' ? 'GN' : 'SL',
              coachLabel: trainType === 'Local' ? 'Second Class Local' : 'Sleeper Class',
              totalSeats: 120,
              availableSeats: 120,
              fare: Number(baseFare) || 150,
            },
          ];

    const train = await Train.create({
      trainNumber: trainNumber.trim(),
      trainName: trainName.trim(),
      trainType,
      source: {
        station: srcStation._id,
        stationCode: srcStation.stationCode,
        stationName: srcStation.stationName,
        city: srcStation.city,
      },
      destination: {
        station: dstStation._id,
        stationCode: dstStation.stationCode,
        stationName: dstStation.stationName,
        city: dstStation.city,
      },
      stations: defaultStops,
      departureTime,
      arrivalTime,
      durationMinutes: computedMinutes,
      durationText: formatDurationText(computedMinutes),
      runningDays: runningDays && runningDays.length ? runningDays : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      coaches: trainCoaches,
      baseFare: Number(baseFare) || trainCoaches[0].fare,
      image: image || TRAIN_IMAGES[trainType] || TRAIN_IMAGES.Express,
      isLocal: isLocal !== undefined ? Boolean(isLocal) : ['Local', 'MEMU', 'DEMU'].includes(trainType),
      frequency: frequency || '',
      timeSlot: getTimeSlotFromHHMM(departureTime),
    });

    await Schedule.create({
      train: train._id,
      trainNumber: train.trainNumber,
      runningDays: train.runningDays,
      stops: train.stations,
      liveStatus: {
        statusLabel: 'On Time',
        delayMinutes: 0,
        currentStationCode: srcStation.stationCode,
        currentStationName: srcStation.stationName,
        nextStationName: dstStation.stationName,
        statusMessage: 'Demonstration Schedule: Train active in RailReserve timetable.',
        isSimulatedDemo: true,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Train added successfully.',
      train,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update train details (Admin)
// @route   PUT /api/trains/:id
// @access  Private/Admin
const updateTrain = async (req, res, next) => {
  try {
    const train = await Train.findById(req.params.id);
    if (!train) {
      return res.status(404).json({ success: false, message: 'Train not found.' });
    }

    const {
      trainName,
      trainType,
      departureTime,
      arrivalTime,
      durationMinutes,
      runningDays,
      coaches,
      baseFare,
      stations,
      isLocal,
      frequency,
      status,
    } = req.body;

    if (trainName) train.trainName = trainName.trim();
    if (trainType) {
      train.trainType = trainType;
      train.image = TRAIN_IMAGES[trainType] || train.image;
      if (isLocal === undefined) {
        train.isLocal = ['Local', 'MEMU', 'DEMU'].includes(trainType);
      }
    }
    if (departureTime) {
      train.departureTime = departureTime;
      train.timeSlot = getTimeSlotFromHHMM(departureTime);
      if (train.stations?.length > 0) {
        train.stations[0].departureTime = departureTime;
      }
    }
    if (arrivalTime) {
      train.arrivalTime = arrivalTime;
      if (train.stations?.length > 1) {
        train.stations[train.stations.length - 1].arrivalTime = arrivalTime;
      }
    }
    if (durationMinutes) {
      train.durationMinutes = Number(durationMinutes);
      train.durationText = formatDurationText(Number(durationMinutes));
    } else if (departureTime || arrivalTime) {
      const diff = timeToMinutes(train.arrivalTime) - timeToMinutes(train.departureTime);
      const computed = diff > 0 ? diff : diff + 1440;
      train.durationMinutes = computed;
      train.durationText = formatDurationText(computed);
    }
    if (Array.isArray(runningDays) && runningDays.length) train.runningDays = runningDays;
    if (Array.isArray(coaches) && coaches.length) train.coaches = coaches;
    if (baseFare !== undefined) train.baseFare = Number(baseFare);
    if (Array.isArray(stations) && stations.length) train.stations = stations;
    if (isLocal !== undefined) train.isLocal = Boolean(isLocal);
    if (frequency !== undefined) train.frequency = frequency;
    if (status) train.status = status;

    await train.save();

    await Schedule.findOneAndUpdate(
      { train: train._id },
      {
        runningDays: train.runningDays,
        stops: train.stations,
      }
    );

    res.status(200).json({
      success: true,
      message: 'Train updated successfully.',
      train,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete train (Admin)
// @route   DELETE /api/trains/:id
// @access  Private/Admin
const deleteTrain = async (req, res, next) => {
  try {
    const train = await Train.findByIdAndDelete(req.params.id);
    if (!train) {
      return res.status(404).json({ success: false, message: 'Train not found.' });
    }
    await Promise.all([
      Schedule.deleteMany({ train: train._id }),
      Coach.deleteMany({ train: train._id }),
    ]);

    res.status(200).json({
      success: true,
      message: 'Train and associated schedules deleted.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTrains,
  searchTrains,
  getLocalTrains,
  getTrainById,
  getLiveTrainStatus,
  createTrain,
  updateTrain,
  deleteTrain,
};
