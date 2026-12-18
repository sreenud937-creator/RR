const mongoose = require('mongoose');

const passengerSchema = new mongoose.Schema(
  {
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    fullName: {
      type: String,
      required: [true, 'Passenger full name is required'],
      trim: true,
    },
    age: {
      type: Number,
      required: [true, 'Passenger age is required'],
      min: 1,
      max: 120,
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      required: true,
    },
    passengerCategory: {
      type: String,
      enum: ['Adult', 'Child', 'Senior Citizen', 'Student', 'Divyangjan'],
      default: 'Adult',
    },
    coachCode: {
      type: String,
      default: '',
    },
    seatNumber: {
      type: String,
      default: '',
    },
    berthType: {
      type: String,
      default: '',
    },
    currentStatus: {
      type: String,
      enum: ['CNF', 'CAN'],
      default: 'CNF',
    },
  },
  {
    timestamps: true,
  }
);

passengerSchema.index({ bookingId: 1 });

module.exports = mongoose.model('Passenger', passengerSchema);
