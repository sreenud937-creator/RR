const mongoose = require('mongoose');

const scheduleStopSchema = new mongoose.Schema(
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
    },
    departureTime: {
      type: String,
      required: true,
    },
    dayNumber: {
      type: Number,
      default: 1,
    },
    distanceKm: {
      type: Number,
      default: 0,
    },
    haltMinutes: {
      type: Number,
      default: 2,
    },
    platform: {
      type: String,
      default: '1',
    },
  },
  { _id: false }
);

const scheduleSchema = new mongoose.Schema(
  {
    train: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Train',
      required: true,
      unique: true,
    },
    trainNumber: {
      type: String,
      required: true,
      trim: true,
    },
    runningDays: {
      type: [String],
      default: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    },
    stops: [scheduleStopSchema],
    liveStatus: {
      statusLabel: {
        type: String,
        enum: ['On Time', 'Delayed', 'Arrived', 'Scheduled'],
        default: 'On Time',
      },
      delayMinutes: {
        type: Number,
        default: 0,
      },
      currentStationCode: {
        type: String,
        default: '',
      },
      currentStationName: {
        type: String,
        default: '',
      },
      nextStationName: {
        type: String,
        default: '',
      },
      statusMessage: {
        type: String,
        default: 'Simulated demonstration schedule running on time.',
      },
      isSimulatedDemo: {
        type: Boolean,
        default: true,
      },
      lastUpdated: {
        type: Date,
        default: Date.now,
      },
    },
  },
  {
    timestamps: true,
  }
);

scheduleSchema.index({ trainNumber: 1 });

module.exports = mongoose.model('Schedule', scheduleSchema);
