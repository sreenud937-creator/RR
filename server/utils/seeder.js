require('dotenv').config();
const connectDB = require('../config/db');
const User = require('../models/User');
const Station = require('../models/Station');
const Train = require('../models/Train');
const Coach = require('../models/Coach');
const Schedule = require('../models/Schedule');
const Booking = require('../models/Booking');
const Passenger = require('../models/Passenger');
const Notification = require('../models/Notification');
const { STATIONS_DATA, TRAINS_DATA, TRAIN_IMAGES } = require('./sampleData');

const seedDatabase = async () => {
  await connectDB();

  console.log('Clearing existing RailReserve collections...');
  await Promise.all([
    Notification.deleteMany({}),
    Passenger.deleteMany({}),
    Booking.deleteMany({}),
    Schedule.deleteMany({}),
    Coach.deleteMany({}),
    Train.deleteMany({}),
    Station.deleteMany({}),
    User.deleteMany({}),
  ]);

  console.log('Syncing collection indexes...');
  await Promise.all([
    User.syncIndexes(),
    Station.syncIndexes(),
    Train.syncIndexes(),
    Coach.syncIndexes(),
    Schedule.syncIndexes(),
    Booking.syncIndexes(),
    Passenger.syncIndexes(),
    Notification.syncIndexes(),
  ]);

  console.log('Seeding users...');
  const adminUser = await User.create({
    name: 'Vikramaditya Rao',
    email: 'admin@railreserve.in',
    mobile: '9876543210',
    password: 'Admin@123',
    role: 'admin',
    status: 'active',
  });

  const customerOne = await User.create({
    name: 'Aarav Sharma',
    email: 'aarav@railreserve.in',
    mobile: '9811223344',
    password: 'Customer@123',
    role: 'customer',
    status: 'active',
    savedPassengers: [
      { fullName: 'Aarav Sharma', age: 27, gender: 'Male', passengerCategory: 'Adult' },
      { fullName: 'Meera Sharma', age: 62, gender: 'Female', passengerCategory: 'Senior Citizen' },
    ],
  });

  const customerTwo = await User.create({
    name: 'Priya Nair',
    email: 'priya@railreserve.in',
    mobile: '9822334455',
    password: 'Customer@123',
    role: 'customer',
    status: 'active',
    savedPassengers: [
      { fullName: 'Priya Nair', age: 24, gender: 'Female', passengerCategory: 'Student' },
    ],
  });

  console.log('Seeding stations...');
  const createdStations = await Station.insertMany(STATIONS_DATA);
  const stationMap = new Map(createdStations.map((s) => [s.stationCode, s]));

  console.log('Seeding trains, coaches, and schedules...');
  const createdTrains = [];

  for (const t of TRAINS_DATA) {
    const src = stationMap.get(t.sourceCode);
    const dst = stationMap.get(t.destinationCode);

    const stops = t.stops.map((stop) => {
      const stDoc = stationMap.get(stop.stationCode);
      return {
        station: stDoc ? stDoc._id : undefined,
        stationCode: stop.stationCode,
        stationName: stDoc ? stDoc.stationName : stop.stationCode,
        arrivalTime: stop.arrivalTime,
        departureTime: stop.departureTime,
        dayNumber: stop.dayNumber || 1,
        distanceKm: stop.distanceKm || 0,
        haltMinutes: stop.haltMinutes || 0,
        platform: stop.platform || '1',
      };
    });

    const trainDoc = await Train.create({
      trainNumber: t.trainNumber,
      trainName: t.trainName,
      trainType: t.trainType,
      source: {
        station: src._id,
        stationCode: src.stationCode,
        stationName: src.stationName,
        city: src.city,
      },
      destination: {
        station: dst._id,
        stationCode: dst.stationCode,
        stationName: dst.stationName,
        city: dst.city,
      },
      stations: stops,
      departureTime: t.departureTime,
      arrivalTime: t.arrivalTime,
      durationMinutes: t.durationMinutes,
      durationText: t.durationText,
      runningDays: t.runningDays,
      coaches: t.coaches,
      baseFare: t.baseFare,
      image: TRAIN_IMAGES[t.trainType] || TRAIN_IMAGES.Express,
      isLocal: t.isLocal,
      frequency: t.frequency || '',
      timeSlot: t.timeSlot,
      status: 'active',
    });

    createdTrains.push(trainDoc);

    // Create Coach records
    const coachDocs = t.coaches.map((c, idx) => ({
      train: trainDoc._id,
      coachCode: `${c.coachClass}-${idx + 1}`,
      coachClass: c.coachClass,
      totalSeats: c.totalSeats,
      availableSeats: c.availableSeats,
      fare: c.fare,
      amenities:
        c.coachClass === '1A' || c.coachClass === 'CC'
          ? ['Air Conditioned', 'Charging Point', 'Reading Lamp', 'Bio-Toilets']
          : c.coachClass === '2A' || c.coachClass === '3A'
          ? ['Air Conditioned', 'Bedding', 'Charging Point']
          : ['Ventilated Seating', 'Luggage Rack'],
    }));
    await Coach.insertMany(coachDocs);

    // Create Schedule record
    const curSt = stationMap.get(t.liveDemo.currentStationCode) || src;
    const nxtSt = stationMap.get(t.liveDemo.nextStationCode) || dst;

    await Schedule.create({
      train: trainDoc._id,
      trainNumber: trainDoc.trainNumber,
      runningDays: trainDoc.runningDays,
      stops,
      liveStatus: {
        statusLabel: t.liveDemo.statusLabel,
        delayMinutes: t.liveDemo.delayMinutes,
        currentStationCode: curSt.stationCode,
        currentStationName: curSt.stationName,
        nextStationName: nxtSt.stationName,
        statusMessage: t.liveDemo.statusMessage,
        isSimulatedDemo: true,
        lastUpdated: new Date(),
      },
    });
  }

  console.log('Seeding sample bookings for PNR and dashboard demo...');
  const vandeBharat = createdTrains.find((tr) => tr.trainNumber === '22436');
  const rajdhani = createdTrains.find((tr) => tr.trainNumber === '12952');
  const deccanQueen = createdTrains.find((tr) => tr.trainNumber === '12124');

  const futureDate1 = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
  const futureDate2 = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const pastDate = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000);

  const demoBooking1 = await Booking.create({
    bookingId: 'RR-2026-100001',
    pnr: '4521897630',
    userId: customerOne._id,
    trainId: vandeBharat._id,
    trainSnapshot: {
      trainNumber: vandeBharat.trainNumber,
      trainName: vandeBharat.trainName,
      trainType: vandeBharat.trainType,
      departureTime: vandeBharat.departureTime,
      arrivalTime: vandeBharat.arrivalTime,
      durationText: vandeBharat.durationText,
    },
    fromStation: { stationCode: 'NDLS', stationName: 'New Delhi' },
    toStation: { stationCode: 'BSB', stationName: 'Varanasi Junction' },
    passengers: [
      {
        fullName: 'Aarav Sharma',
        age: 27,
        gender: 'Male',
        passengerCategory: 'Adult',
        coachCode: 'C4',
        seatNumber: 'C4-21',
        berthType: 'WS',
        status: 'CNF',
      },
      {
        fullName: 'Meera Sharma',
        age: 62,
        gender: 'Female',
        passengerCategory: 'Senior Citizen',
        coachCode: 'C4',
        seatNumber: 'C4-22',
        berthType: 'MS',
        status: 'CNF',
      },
    ],
    journeyDate: futureDate1,
    coachClass: 'CC',
    seatNumbers: ['C4-21', 'C4-22'],
    fareBreakdown: {
      baseFare: 3500,
      concessionDiscount: 350,
      reservationAndSuperfastFee: 160,
      gstAmount: 166,
      convenienceFee: 30,
    },
    totalFare: 3506,
    bookingStatus: 'CONFIRMED',
    paymentStatus: 'PAID',
  });

  await Passenger.insertMany(
    demoBooking1.passengers.map((p) => ({
      bookingId: demoBooking1._id,
      userId: customerOne._id,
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

  const demoBooking2 = await Booking.create({
    bookingId: 'RR-2026-100002',
    pnr: '8934120567',
    userId: customerTwo._id,
    trainId: rajdhani._id,
    trainSnapshot: {
      trainNumber: rajdhani.trainNumber,
      trainName: rajdhani.trainName,
      trainType: rajdhani.trainType,
      departureTime: rajdhani.departureTime,
      arrivalTime: rajdhani.arrivalTime,
      durationText: rajdhani.durationText,
    },
    fromStation: { stationCode: 'NDLS', stationName: 'New Delhi' },
    toStation: { stationCode: 'MMCT', stationName: 'Mumbai Central' },
    passengers: [
      {
        fullName: 'Priya Nair',
        age: 24,
        gender: 'Female',
        passengerCategory: 'Student',
        coachCode: 'B2',
        seatNumber: 'B2-17',
        berthType: 'LB',
        status: 'CNF',
      },
    ],
    journeyDate: futureDate2,
    coachClass: '3A',
    seatNumbers: ['B2-17'],
    fareBreakdown: {
      baseFare: 2290,
      concessionDiscount: 229,
      reservationAndSuperfastFee: 85,
      gstAmount: 107,
      convenienceFee: 20,
    },
    totalFare: 2273,
    bookingStatus: 'CONFIRMED',
    paymentStatus: 'PAID',
  });

  await Passenger.create({
    bookingId: demoBooking2._id,
    userId: customerTwo._id,
    fullName: 'Priya Nair',
    age: 24,
    gender: 'Female',
    passengerCategory: 'Student',
    coachCode: 'B2',
    seatNumber: 'B2-17',
    berthType: 'LB',
    currentStatus: 'CNF',
  });

  await Booking.create({
    bookingId: 'RR-2026-099841',
    pnr: '6120943811',
    userId: customerOne._id,
    trainId: deccanQueen._id,
    trainSnapshot: {
      trainNumber: deccanQueen.trainNumber,
      trainName: deccanQueen.trainName,
      trainType: deccanQueen.trainType,
      departureTime: deccanQueen.departureTime,
      arrivalTime: deccanQueen.arrivalTime,
      durationText: deccanQueen.durationText,
    },
    fromStation: { stationCode: 'PUNE', stationName: 'Pune Junction' },
    toStation: { stationCode: 'CSMT', stationName: 'Chhatrapati Shivaji Maharaj Terminus' },
    passengers: [
      {
        fullName: 'Aarav Sharma',
        age: 27,
        gender: 'Male',
        passengerCategory: 'Adult',
        coachCode: 'D3',
        seatNumber: 'D3-42',
        berthType: 'WS',
        status: 'CAN',
      },
    ],
    journeyDate: pastDate,
    coachClass: '2S',
    seatNumbers: ['D3-42'],
    fareBreakdown: {
      baseFare: 120,
      concessionDiscount: 0,
      reservationAndSuperfastFee: 15,
      gstAmount: 0,
      convenienceFee: 10,
    },
    totalFare: 145,
    bookingStatus: 'CANCELLED',
    paymentStatus: 'REFUNDED',
    cancelledAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
    cancellationReason: 'Change in travel plans',
    refundAmount: 115,
  });

  await Notification.insertMany([
    {
      userId: customerOne._id,
      title: 'Ticket Confirmed — PNR 4521897630',
      message: 'Your Vande Bharat Express (22436) booking from NDLS to BSB is confirmed. Seats: C4-21, C4-22.',
      type: 'BOOKING',
      isRead: false,
      relatedBookingId: 'RR-2026-100001',
    },
    {
      userId: customerOne._id,
      title: 'Welcome to RailReserve',
      message: 'Explore intercity Express, Vande Bharat, and Suburban Local train schedules in this academic demonstration portal.',
      type: 'SYSTEM',
      isRead: true,
    },
    {
      userId: customerTwo._id,
      title: 'Ticket Confirmed — PNR 8934120567',
      message: 'Your Mumbai Rajdhani (12952) 3A booking is confirmed. Berth: B2-17 (Lower Berth).',
      type: 'BOOKING',
      isRead: false,
      relatedBookingId: 'RR-2026-100002',
    },
    {
      userId: adminUser._id,
      title: 'System Seeded Successfully',
      message: 'Sample stations, trains across all 7 categories, schedules, and demonstration bookings are active.',
      type: 'SYSTEM',
      isRead: false,
    },
  ]);

  console.log('RailReserve database seeded successfully!');
  console.log('Demo Accounts:');
  console.log('  Admin:    admin@railreserve.in / Admin@123');
  console.log('  Customer: aarav@railreserve.in / Customer@123');
  console.log('  Customer: priya@railreserve.in / Customer@123');
  console.log('Demo PNRs: 4521897630, 8934120567, 6120943811');
};

if (require.main === module) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seeding error:', err);
      process.exit(1);
    });
}

module.exports = seedDatabase;
