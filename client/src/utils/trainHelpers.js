export const TRAIN_CATEGORIES = [
  'All',
  'Vande Bharat',
  'Superfast',
  'Express',
  'Passenger',
  'MEMU',
  'DEMU',
  'Local',
];

export const COACH_CLASS_NAMES = {
  '1A': 'AC First Class (1A)',
  '2A': 'AC 2 Tier (2A)',
  '3A': 'AC 3 Tier (3A)',
  SL: 'Sleeper (SL)',
  CC: 'AC Chair Car (CC)',
  '2S': 'Second Sitting (2S)',
  GN: 'General Unreserved (GN)',
};

export const CATEGORY_STYLES = {
  'Vande Bharat': {
    badge: 'bg-sky-100 text-sky-800 border-sky-200',
    accent: '#0284C7',
    bgGrad: 'from-sky-900 via-navy-900 to-railway-700',
  },
  Superfast: {
    badge: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    accent: '#4F46E5',
    bgGrad: 'from-indigo-950 via-navy-900 to-railway-700',
  },
  Express: {
    badge: 'bg-blue-100 text-blue-800 border-blue-200',
    accent: '#1D5FD6',
    bgGrad: 'from-navy-950 via-navy-800 to-railway-600',
  },
  Passenger: {
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    accent: '#059669',
    bgGrad: 'from-emerald-950 via-navy-900 to-teal-800',
  },
  MEMU: {
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    accent: '#D97706',
    bgGrad: 'from-amber-950 via-navy-900 to-orange-800',
  },
  DEMU: {
    badge: 'bg-purple-100 text-purple-800 border-purple-200',
    accent: '#7C3AED',
    bgGrad: 'from-purple-950 via-navy-900 to-indigo-800',
  },
  Local: {
    badge: 'bg-orange-100 text-orange-800 border-orange-200',
    accent: '#EA580C',
    bgGrad: 'from-orange-950 via-navy-900 to-amber-700',
  },
};

export const formatDate = (dateInput) => {
  if (!dateInput) return '—';
  const dt = new Date(dateInput);
  if (Number.isNaN(dt.getTime())) return '—';
  return dt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const formatCurrency = (amount) => {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
};

export const getTodayDateString = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

/**
 * Client-side fare preview matching backend seatAllocationService logic.
 */
export const previewFareBreakdown = (unitFare, trainType, coachClass, passengers) => {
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
  const totalFare = Math.max(5, taxableBase + reservationAndSuperfastFee + gstAmount + convenienceFee);

  return {
    baseFare,
    concessionDiscount,
    reservationAndSuperfastFee,
    gstAmount,
    convenienceFee,
    totalFare,
  };
};
