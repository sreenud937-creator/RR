const mongoose = require('mongoose');

const bookingPassengerSnapshotSchema = new mongoose.Schema(
  {
    passengerRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Passenger',
    },
    fullName: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 1, max: 120 },
    gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
    passengerCategory: {
      type: String,
      enum: ['Adult', 'Child', 'Senior Citizen', 'Student', 'Divyangjan'],
      default: 'Adult',
    },
    coachCode: { type: String, default: '' },
    seatNumber: { type: String, default: '' },
    berthType: { type: String, default: '' },
    status: { type: String, enum: ['CNF', 'CAN'], default: 'CNF' },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    pnr: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    trainId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Train',
      required: true,
    },
    trainSnapshot: {
      trainNumber: String,
      trainName: String,
      trainType: String,
      departureTime: String,
      arrivalTime: String,
      durationText: String,
    },
    fromStation: {
      stationCode: { type: String, required: true, uppercase: true },
      stationName: { type: String, required: true },
    },
    toStation: {
      stationCode: { type: String, required: true, uppercase: true },
      stationName: { type: String, required: true },
    },
    passengers: {
      type: [bookingPassengerSnapshotSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 1 && arr.length <= 6,
        message: 'A booking must include between 1 and 6 passengers',
      },
    },
    journeyDate: {
      type: Date,
      required: [true, 'Journey date is required'],
    },
    coachClass: {
      type: String,
      enum: ['1A', '2A', '3A', 'SL', 'CC', '2S', 'GN'],
      required: [true, 'Coach class is required'],
    },
    seatNumbers: {
      type: [String],
      default: [],
    },
    fareBreakdown: {
      baseFare: { type: Number, default: 0 },
      concessionDiscount: { type: Number, default: 0 },
      reservationAndSuperfastFee: { type: Number, default: 0 },
      gstAmount: { type: Number, default: 0 },
      convenienceFee: { type: Number, default: 0 },
    },
    totalFare: {
      type: Number,
      required: true,
      min: 0,
    },
    bookingStatus: {
      type: String,
      enum: ['CONFIRMED', 'CANCELLED'],
      default: 'CONFIRMED',
    },
    paymentStatus: {
      type: String,
      enum: ['PAID', 'REFUNDED', 'PENDING'],
      default: 'PAID',
    },
    cancelledAt: {
      type: Date,
      default: null,
    },
    cancellationReason: {
      type: String,
      default: '',
    },
    refundAmount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.index({ userId: 1, createdAt: -1 });
bookingSchema.index({ trainId: 1, journeyDate: 1 });
bookingSchema.index({ bookingStatus: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
