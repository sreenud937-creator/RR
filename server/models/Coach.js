const mongoose = require('mongoose');

const coachSchema = new mongoose.Schema(
  {
    train: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Train',
      required: true,
    },
    coachCode: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    coachClass: {
      type: String,
      enum: ['1A', '2A', '3A', 'SL', 'CC', '2S', 'GN'],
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
    amenities: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

coachSchema.index({ train: 1, coachClass: 1 });

module.exports = mongoose.model('Coach', coachSchema);
