const crypto = require('crypto');
const Booking = require('../models/Booking');
const Passenger = require('../models/Passenger');
const Train = require('../models/Train');
const Notification = require('../models/Notification');
const {
  allocateSeatsAtomically,
  releaseSeatsAtomically,
  calculateFareBreakdown,
} = require('../services/seatAllocationService');

const generatePNR = () => {
  const firstDigit = String(Math.floor(Math.random() * 8) + 2);
  const rest = String(crypto.randomInt(100000000, 999999999));
  return `${firstDigit}${rest}`;
};

const generateBookingId = () => {
  const year = new Date().getFullYear();
  const num = crypto.randomInt(100000, 999999);
  return `RR-${year}-${num}`;
};

const parseJourneyDateBounds = (journeyDateInput) => {
  const str = String(journeyDateInput).trim();
  const ymdMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const base = ymdMatch
    ? new Date(Number(ymdMatch[1]), Number(ymdMatch[2]) - 1, Number(ymdMatch[3]))
    : new Date(journeyDateInput);

  if (Number.isNaN(base.getTime())) return null;

  const startOfDay = new Date(base.getFullYear(), base.getMonth(), base.getDate(), 0, 0, 0, 0);
  const endOfDay = new Date(base.getFullYear(), base.getMonth(), base.getDate(), 23, 59, 59, 999);
  return { startOfDay, endOfDay };
};

// @desc    Create a new ticket booking with atomic seat allocation
// @route   POST /api/bookings
// @access  Private
const createBooking = async (req, res, next) => {
  const { trainId, journeyDate, coachClass, passengers, fromCode, toCode } = req.body;
  let seatsReserved = false;

  try {
    const parsedBounds = parseJourneyDateBounds(journeyDate);
    if (!parsedBounds) {
      return res.status(400).json({
        success: false,
        message: 'Valid journey date is required.',
      });
    }

    const { startOfDay, endOfDay } = parsedBounds;
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    if (startOfDay < todayStart) {
      return res.status(400).json({
        success: false,
        message: 'Journey date cannot be in the past.',
      });
    }

    // Duplicate booking prevention within 2 minutes for identical train, date, class & passenger count
    const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
    const recentDuplicate = await Booking.findOne({
      userId: req.user._id,
      trainId,
      coachClass,
      bookingStatus: 'CONFIRMED',
      journeyDate: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
      'passengers.0.fullName': passengers[0].fullName.trim(),
      createdAt: { $gte: twoMinutesAgo },
    });

    if (recentDuplicate) {
      return res.status(409).json({
        success: false,
        message: 'Duplicate booking detected. Please check My Bookings before submitting again.',
        booking: recentDuplicate,
      });
    }

    // Check train exists before atomic seat reservation
    const trainCheck = await Train.findById(trainId);
    if (!trainCheck) {
      return res.status(404).json({ success: false, message: 'Selected train not found.' });
    }

    // Atomic seat allocation
    const allocationResult = await allocateSeatsAtomically(
      trainId,
      coachClass,
      passengers.length
    );

    if (!allocationResult) {
      return res.status(409).json({
        success: false,
        message: `Insufficient seats available in ${coachClass} class. Please select another coach or train.`,
      });
    }
    seatsReserved = true;

    const { train, coachInfo, allocations } = allocationResult;
    const { fareBreakdown, totalFare } = calculateFareBreakdown(
      coachInfo.fare,
      train.trainType,
      coachClass,
      passengers
    );

    // Resolve boarding & alighting station names
    const boardingIdx = fromCode
      ? train.stations.findIndex((s) => s.stationCode === fromCode.toUpperCase())
      : -1;
    const alightingIdx = toCode
      ? train.stations.findIndex((s) => s.stationCode === toCode.toUpperCase())
      : -1;

    if (boardingIdx !== -1 && alightingIdx !== -1 && boardingIdx >= alightingIdx) {
      await releaseSeatsAtomically(trainId, coachClass, passengers.length).catch(() => {});
      seatsReserved = false;
      return res.status(400).json({
        success: false,
        message: 'Alighting station must come after boarding station along the route.',
      });
    }

    const boardingStop = boardingIdx !== -1 ? train.stations[boardingIdx] : null;
    const alightingStop = alightingIdx !== -1 ? train.stations[alightingIdx] : null;

    const fromStation = boardingStop
      ? { stationCode: boardingStop.stationCode, stationName: boardingStop.stationName }
      : { stationCode: train.source.stationCode, stationName: train.source.stationName };

    const toStation = alightingStop
      ? { stationCode: alightingStop.stationCode, stationName: alightingStop.stationName }
      : { stationCode: train.destination.stationCode, stationName: train.destination.stationName };

    const passengerSnapshots = passengers.map((p, idx) => ({
      fullName: p.fullName.trim(),
      age: Number(p.age),
      gender: p.gender,
      passengerCategory: p.passengerCategory || 'Adult',
      coachCode: allocations[idx].coachCode,
      seatNumber: allocations[idx].seatNumber,
      berthType: allocations[idx].berthType,
      status: 'CNF',
    }));

    const booking = await Booking.create({
      bookingId: generateBookingId(),
      pnr: generatePNR(),
      userId: req.user._id,
      trainId: train._id,
      trainSnapshot: {
        trainNumber: train.trainNumber,
        trainName: train.trainName,
        trainType: train.trainType,
        departureTime: boardingStop?.departureTime || train.departureTime,
        arrivalTime: alightingStop?.arrivalTime || train.arrivalTime,
        durationText: train.durationText,
      },
      fromStation,
      toStation,
      passengers: passengerSnapshots,
      journeyDate: startOfDay,
      coachClass,
      seatNumbers: allocations.map((a) => a.seatNumber),
      fareBreakdown,
      totalFare,
      bookingStatus: 'CONFIRMED',
      paymentStatus: 'PAID',
    });

    const passengerDocs = await Passenger.insertMany(
      passengerSnapshots.map((p) => ({
        bookingId: booking._id,
        userId: req.user._id,
        fullName: p.fullName,
        age: p.age,
        gender: p.gender,
        passengerCategory: p.passengerCategory,
        coachCode: p.coachCode,
        seatNumber: p.seatNumber,
        berthType: p.berthType,
        currentStatus: 'CNF',
      }))
    );

    // Link Passenger IDs back cleanly
    booking.passengers = booking.passengers.map((p, idx) => ({
      ...p.toObject(),
      passengerRef: passengerDocs[idx]._id,
    }));
    await booking.save();

    await Notification.create({
      userId: req.user._id,
      title: `Ticket Confirmed — PNR ${booking.pnr}`,
      message: `${train.trainName} (${train.trainNumber}) from ${fromStation.stationCode} to ${toStation.stationCode}. Seats: ${booking.seatNumbers.join(', ')}.`,
      type: 'BOOKING',
      relatedBookingId: booking.bookingId,
    });

    res.status(201).json({
      success: true,
      message: 'Booking confirmed and seats allocated safely.',
      booking,
    });
  } catch (error) {
    if (seatsReserved) {
      await releaseSeatsAtomically(trainId, coachClass, passengers.length).catch(() => {});
    }
    next(error);
  }
};

// @desc    Get logged-in user's bookings
// @route   GET /api/bookings/my-bookings
// @access  Private
const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate('trainId', 'trainNumber trainName trainType source destination')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get booking by ID (owner or admin only)
// @route   GET /api/bookings/:id
// @access  Private
const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate(
      'trainId',
      'trainNumber trainName trainType source destination departureTime arrivalTime'
    );

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (
      booking.userId.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this booking.',
      });
    }

    res.status(200).json({
      success: true,
      booking,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Lookup booking by 10-digit PNR number
// @route   GET /api/bookings/pnr/:pnr
// @access  Public
const getBookingByPnr = async (req, res, next) => {
  try {
    const pnr = req.params.pnr.trim();
    const booking = await Booking.findOne({ pnr }).populate(
      'trainId',
      'trainNumber trainName trainType departureTime arrivalTime durationText'
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: `No reservation found for PNR ${pnr}. Try demo PNRs 4521897630 or 8934120567.`,
      });
    }

    res.status(200).json({
      success: true,
      isDemonstrationData: true,
      pnrDetails: {
        pnr: booking.pnr,
        bookingId: booking.bookingId,
        bookingStatus: booking.bookingStatus,
        paymentStatus: booking.paymentStatus,
        journeyDate: booking.journeyDate,
        coachClass: booking.coachClass,
        fromStation: booking.fromStation,
        toStation: booking.toStation,
        train: booking.trainSnapshot,
        passengers: booking.passengers.map((p) => ({
          fullName: p.fullName,
          age: p.age,
          gender: p.gender,
          passengerCategory: p.passengerCategory,
          coachCode: p.coachCode,
          seatNumber: p.seatNumber,
          berthType: p.berthType,
          status: p.status,
        })),
        totalFare: booking.totalFare,
        cancelledAt: booking.cancelledAt,
        refundAmount: booking.refundAmount,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel an eligible booking and restore seats atomically
// @route   PUT /api/bookings/:id/cancel
// @access  Private
const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    // Ownership verification
    if (
      booking.userId.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: you can only cancel your own bookings.',
      });
    }

    if (booking.bookingStatus === 'CANCELLED') {
      return res.status(400).json({
        success: false,
        message: 'This booking has already been cancelled.',
      });
    }

    const cancellationFee = Math.min(booking.totalFare, 60 * booking.passengers.length);
    const refundAmount = Math.max(0, booking.totalFare - cancellationFee);

    booking.bookingStatus = 'CANCELLED';
    booking.paymentStatus = 'REFUNDED';
    booking.cancelledAt = new Date();
    booking.cancellationReason = req.body.reason || 'Cancelled by passenger';
    booking.refundAmount = refundAmount;
    booking.passengers = booking.passengers.map((p) => ({
      ...p.toObject(),
      status: 'CAN',
    }));

    await booking.save();

    await Promise.all([
      Passenger.updateMany({ bookingId: booking._id }, { currentStatus: 'CAN' }),
      releaseSeatsAtomically(booking.trainId, booking.coachClass, booking.passengers.length),
      Notification.create({
        userId: booking.userId,
        title: `Booking Cancelled — PNR ${booking.pnr}`,
        message: `Your ticket (${booking.bookingId}) has been cancelled. Demonstration refund of ₹${refundAmount} initiated and seats released.`,
        type: 'CANCELLATION',
        relatedBookingId: booking.bookingId,
      }),
    ]);

    res.status(200).json({
      success: true,
      message: 'Booking cancelled and seats restored successfully.',
      booking,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  getBookingByPnr,
  cancelBooking,
};
