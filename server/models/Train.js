const mongoose = require('mongoose');

const TRAIN_TYPES = [
  'Express',
  'Superfast',
  'Vande Bharat',
  'Passenger',
  'MEMU',
  'DEMU',
  'Local',
];

const COACH_CLASSES = ['1A', '2A', '3A', 'SL', 'CC', '2S', 'GN'];

const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const trainStopSchema = new mongoose.Schema(
  {
    station: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Station',
    },
    stationCode: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    stationName: {
      type: String,
      required: true,
      trim: true,
    },
    arrivalTime: {
      type: String,
      required: true,
      trim: true,
    },
    departureTime: {
      type: String,
      required: true,
      trim: true,
    },
    dayNumber: {
      type: Number,
      default: 1,
      min: 1,
    },
    distanceKm: {
      type: Number,
      default: 0,
      min: 0,
    },
    haltMinutes: {
      type: Number,
      default: 2,
      min: 0,
    },
    platform: {
      type: String,
      default: '1',
    },
  },
  { _id: false }
);

const trainCoachSummarySchema = new mongoose.Schema(
  {
    coachClass: {
      type: String,
      enum: COACH_CLASSES,
      required: true,
    },
    coachLabel: {
      type: String,
      required: true,
    },
    totalSeats: {
      type: Number,
      required: true,
      min: 1,
    },
    availableSeats: {
      type: Number,
      required: true,
      min: 0,
    },
    fare: {
      type: Number,
      required: true,
      min: 5,
    },
  },
  { _id: false }
);

const trainSchema = new mongoose.Schema(
  {
    trainNumber: {
      type: String,
      required: [true, 'Train number is required'],
      unique: true,
      trim: true,
    },
    trainName: {
      type: String,
      required: [true, 'Train name is required'],
      trim: true,
    },
    trainType: {
      type: String,
      enum: TRAIN_TYPES,
      required: [true, 'Train category is required'],
    },
    source: {
      station: { type: mongoose.Schema.Types.ObjectId, ref: 'Station' },
      stationCode: { type: String, required: true, uppercase: true, trim: true },
      stationName: { type: String, required: true, trim: true },
      city: { type: String, trim: true, default: '' },
    },
    destination: {
      station: { type: mongoose.Schema.Types.ObjectId, ref: 'Station' },
      stationCode: { type: String, required: true, uppercase: true, trim: true },
      stationName: { type: String, required: true, trim: true },
      city: { type: String, trim: true, default: '' },
    },
    stations: [trainStopSchema],
    departureTime: {
      type: String,
      required: [true, 'Departure time (HH:mm) is required'],
      trim: true,
    },
    arrivalTime: {
      type: String,
      required: [true, 'Arrival time (HH:mm) is required'],
      trim: true,
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: 5,
    },
    durationText: {
      type: String,
      required: true,
    },
    runningDays: {
      type: [String],
      enum: DAYS_OF_WEEK,
      default: DAYS_OF_WEEK,
    },
    coaches: [trainCoachSummarySchema],
    baseFare: {
      type: Number,
      required: [true, 'Base fare is required'],
      min: [5, 'Base fare must be at least 5'],
    },
    image: {
      type: String,
      default: '',
    },
    isLocal: {
      type: Boolean,
      default: false,
    },
    frequency: {
      type: String,
      default: '',
    },
    timeSlot: {
      type: String,
      enum: ['Morning', 'Afternoon', 'Evening', 'Night'],
      default: 'Morning',
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

trainSchema.index({ trainType: 1, isLocal: 1, status: 1 });
trainSchema.index({ 'source.stationCode': 1, 'destination.stationCode': 1 });
trainSchema.index({ 'stations.stationCode': 1 });

module.exports = mongoose.model('Train', trainSchema);
module.exports.TRAIN_TYPES = TRAIN_TYPES;
module.exports.COACH_CLASSES = COACH_CLASSES;
module.exports.DAYS_OF_WEEK = DAYS_OF_WEEK;
