const mongoose = require('mongoose');

const stationSchema = new mongoose.Schema(
  {
    stationName: {
      type: String,
      required: [true, 'Station name is required'],
      trim: true,
    },
    stationCode: {
      type: String,
      required: [true, 'Station code is required'],
      unique: true,
      uppercase: true,
      trim: true,
      minlength: [2, 'Station code must be 2 to 6 characters'],
      maxlength: [6, 'Station code must be 2 to 6 characters'],
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true,
    },
    zone: {
      type: String,
      trim: true,
      default: 'IR',
    },
    platforms: {
      type: Number,
      default: 4,
      min: 1,
    },
    isSuburban: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

stationSchema.index({ stationName: 'text', city: 'text', stationCode: 'text' });

module.exports = mongoose.model('Station', stationSchema);
