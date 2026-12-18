const Train = require('../models/Train');

const COACH_PREFIX = {
  '1A': 'H',
  '2A': 'A',
  '3A': 'B',
  SL: 'S',
  CC: 'C',
  '2S': 'D',
  GN: 'GN',
};

const BERTH_CYCLE = ['LB', 'MB', 'UB', 'LB', 'MB', 'UB', 'SL', 'SU'];
const CHAIR_CYCLE = ['WS', 'MS', 'AS', 'AS', 'WS'];

/**
 * Atomically reserve `passengerCount` seats in the requested coachClass.
 * Uses a single-document conditional atomic update ($elemMatch + $inc) so concurrent
 * requests cannot double-book or oversell seats even on standalone MongoDB.
 */
const allocateSeatsAtomically = async (trainId, coachClass, passengerCount) => {
  const updatedTrain = await Train.findOneAndUpdate(
    {
      _id: trainId,
      status: 'active',
      coaches: {
        $elemMatch: {
          coachClass,
          availableSeats: { $gte: passengerCount },
        },
      },
    },
    {
      $inc: { 'coaches.$.availableSeats': -passengerCount },
    },
    { new: true }
  );

  if (!updatedTrain) {
    return null;
  }

  const coachInfo = updatedTrain.coaches.find((c) => c.coachClass === coachClass);
  const previousAvailable = coachInfo.availableSeats + passengerCount;
  const startIndex = Math.max(0, coachInfo.totalSeats - previousAvailable);

  const prefix = COACH_PREFIX[coachClass] || 'C';
  const allocations = [];

  for (let i = 0; i < passengerCount; i += 1) {
    const absoluteSeat = startIndex + i + 1;
    if (coachClass === 'GN') {
      allocations.push({
        coachCode: 'GN',
        seatNumber: `GN-OPEN-${absoluteSeat}`,
        berthType: 'GN',
      });
    } else {
      const coachIndex = Math.floor((absoluteSeat - 1) / 72) + 1;
      const seatInCoach = ((absoluteSeat - 1) % 72) + 1;
      const coachCode = `${prefix}${coachIndex}`;

      let berthType = 'SEAT';
      if (['1A', '2A', '3A', 'SL'].includes(coachClass)) {
        berthType = BERTH_CYCLE[(seatInCoach - 1) % BERTH_CYCLE.length];
      } else if (['CC', '2S'].includes(coachClass)) {
        berthType = CHAIR_CYCLE[(seatInCoach - 1) % CHAIR_CYCLE.length];
      }

      allocations.push({
        coachCode,
        seatNumber: `${coachCode}-${seatInCoach}`,
        berthType,
      });
    }
  }

  return {
    train: updatedTrain,
    coachInfo,
    allocations,
  };
};

/**
 * Atomically restore seats on cancellation or compensating rollback.
 */
const releaseSeatsAtomically = async (trainId, coachClass, passengerCount) => {
  const train = await Train.findById(trainId);
  if (!train) return null;

  const coach = train.coaches.find((c) => c.coachClass === coachClass);
  if (!coach) return null;

  const maxToRestore = Math.min(passengerCount, coach.totalSeats - coach.availableSeats);
  if (maxToRestore <= 0) return train;

  return Train.findOneAndUpdate(
    {
      _id: trainId,
      'coaches.coachClass': coachClass,
    },
    {
      $inc: { 'coaches.$.availableSeats': maxToRestore },
    },
    { new: true }
  );
};

/**
 * Calculate detailed fare breakdown including concessions, surcharges, and GST.
 */
const calculateFareBreakdown = (unitFare, trainType, coachClass, passengers) => {
  let baseFare = 0;
  let concessionDiscount = 0;

  passengers.forEach((p) => {
    baseFare += unitFare;
    if (p.passengerCategory === 'Senior Citizen' || p.passengerCategory === 'Student') {
      concessionDiscount += Math.round(unitFare * 0.1);
    } else if (p.passengerCategory === 'Child' && Number(p.age) <= 12) {
      concessionDiscount += Math.round(unitFare * 0.25);
    } else if (p.passengerCategory === 'Divyangjan') {
      concessionDiscount += Math.round(unitFare * 0.25);
    }
  });

  const taxableBase = Math.max(0, baseFare - concessionDiscount);
  const perPaxFee =
    trainType === 'Vande Bharat'
      ? 60
      : trainType === 'Superfast'
      ? 45
      : trainType === 'Local' || coachClass === 'GN'
      ? 0
      : 20;
  const reservationAndSuperfastFee = perPaxFee * passengers.length;

  const isAC = ['1A', '2A', '3A', 'CC'].includes(coachClass);
  const gstAmount = isAC ? Math.round((taxableBase + reservationAndSuperfastFee) * 0.05) : 0;
  const convenienceFee = coachClass === 'GN' ? 5 : isAC ? 30 : 15;

  const totalFare = Math.max(
    5,
    taxableBase + reservationAndSuperfastFee + gstAmount + convenienceFee
  );

  return {
    fareBreakdown: {
      baseFare,
      concessionDiscount,
      reservationAndSuperfastFee,
      gstAmount,
      convenienceFee,
    },
    totalFare,
  };
};

module.exports = {
  allocateSeatsAtomically,
  releaseSeatsAtomically,
  calculateFareBreakdown,
};
