import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  UserPlus,
  Trash2,
  ShieldCheck,
  CreditCard,
  CheckCircle2,
  Users,
  TrainFront,
  BookmarkCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import SkeletonCard from '../components/SkeletonCard';
import {
  COACH_CLASS_NAMES,
  formatCurrency,
  getTodayDateString,
  previewFareBreakdown,
} from '../utils/trainHelpers';

const EMPTY_PASSENGER = {
  fullName: '',
  age: '',
  gender: 'Male',
  passengerCategory: 'Adult',
};

const BookingPage = () => {
  const { trainId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, refreshProfile } = useAuth();

  const [train, setTrain] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [journeyDate, setJourneyDate] = useState(searchParams.get('date') || getTodayDateString());
  const [coachClass, setCoachClass] = useState(searchParams.get('class') || '');
  const [fromCode, setFromCode] = useState('');
  const [toCode, setToCode] = useState('');
  const [passengers, setPassengers] = useState([{ ...EMPTY_PASSENGER }]);

  useEffect(() => {
    const loadTrain = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/trains/${trainId}`);
        const t = data.train;
        setTrain(t);
        setFromCode(t.source?.stationCode || t.stations?.[0]?.stationCode || '');
        setToCode(
          t.destination?.stationCode ||
            t.stations?.[t.stations.length - 1]?.stationCode ||
            ''
        );

        const requestedClass = searchParams.get('class');
        const validRequested = t.coaches?.find(
          (c) => c.coachClass === requestedClass && c.availableSeats > 0
        );
        const firstAvailable = t.coaches?.find((c) => c.availableSeats > 0) || t.coaches?.[0];
        setCoachClass((validRequested || firstAvailable)?.coachClass || '');
      } catch {
        toast.error('Unable to load train details.');
      } finally {
        setLoading(false);
      }
    };
    loadTrain();
  }, [trainId, searchParams]);

  const selectedCoach = useMemo(
    () => train?.coaches?.find((c) => c.coachClass === coachClass),
    [train, coachClass]
  );

  const fareSummary = useMemo(() => {
    if (!selectedCoach || !train) return null;
    return previewFareBreakdown(selectedCoach.fare, train.trainType, coachClass, passengers);
  }, [selectedCoach, train, coachClass, passengers]);

  const addPassenger = () => {
    if (passengers.length >= 6) {
      toast.error('Maximum 6 passengers allowed per booking.');
      return;
    }
    setPassengers((prev) => [...prev, { ...EMPTY_PASSENGER }]);
  };

  const removePassenger = (index) => {
    if (passengers.length === 1) return;
    setPassengers((prev) => prev.filter((_, i) => i !== index));
  };

  const updatePassenger = (index, field, value) => {
    setPassengers((prev) =>
      prev.map((p, i) => (i === index ? { ...p, [field]: value } : p))
    );
  };

  const fillFromSaved = (saved) => {
    const emptyIdx = passengers.findIndex((p) => !p.fullName.trim());
    const entry = {
      fullName: saved.fullName,
      age: saved.age,
      gender: saved.gender,
      passengerCategory: saved.passengerCategory || 'Adult',
    };
    if (emptyIdx !== -1) {
      setPassengers((prev) => prev.map((p, i) => (i === emptyIdx ? entry : p)));
    } else if (passengers.length < 6) {
      setPassengers((prev) => [...prev, entry]);
    } else {
      toast.error('All 6 passenger slots are filled.');
    }
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!selectedCoach || selectedCoach.availableSeats < passengers.length) {
      toast.error('Insufficient seats available in selected coach class.');
      return;
    }

    if (train?.stations?.length >= 2 && fromCode && toCode) {
      const fromIdx = train.stations.findIndex((s) => s.stationCode === fromCode);
      const toIdx = train.stations.findIndex((s) => s.stationCode === toCode);
      if (fromIdx !== -1 && toIdx !== -1 && fromIdx >= toIdx) {
        toast.error('Alighting station must come after boarding station along the route.');
        return;
      }
    }

    for (let i = 0; i < passengers.length; i += 1) {
      const p = passengers[i];
      if (!p.fullName.trim() || !p.age || Number(p.age) < 1 || Number(p.age) > 120) {
        toast.error(`Please enter valid name and age for Passenger ${i + 1}.`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/bookings', {
        trainId: train._id,
        journeyDate,
        coachClass,
        fromCode,
        toCode,
        passengers: passengers.map((p) => ({
          ...p,
          age: Number(p.age),
        })),
      });
      toast.success(`Booking Confirmed! PNR: ${data.booking.pnr}`);
      await refreshProfile();
      navigate(`/tickets/${data.booking._id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Booking failed. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10 space-y-4">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (!train) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Train record not found</h1>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-railway-600">
          Secure Reservation Workflow
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-1">
          Complete Your Booking
        </h1>
      </div>

      <form onSubmit={handleConfirmBooking} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form Steps */}
        <div className="lg:col-span-8 space-y-6">
          {/* Step 1 & 2: Train & Journey Details */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 card-shadow">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-navy-900 text-white text-xs font-bold flex items-center justify-center">
                  1
                </span>
                <div>
                  <h2 className="font-bold text-slate-900">
                    #{train.trainNumber} — {train.trainName}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {train.trainType} • Departs {train.departureTime} • Arrives {train.arrivalTime}
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-railway-50 text-railway-700 text-xs font-bold">
                {train.durationText}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1.5">
                  Journey Date
                </label>
                <input
                  type="date"
                  required
                  value={journeyDate}
                  min={getTodayDateString()}
                  onChange={(e) => setJourneyDate(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1.5">
                  Boarding Station
                </label>
                <select
                  value={fromCode}
                  onChange={(e) => setFromCode(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm font-medium bg-white"
                >
                  {train.stations?.slice(0, -1).map((st) => (
                    <option key={st.stationCode} value={st.stationCode}>
                      {st.stationName} ({st.stationCode})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1.5">
                  Alighting Station
                </label>
                <select
                  value={toCode}
                  onChange={(e) => setToCode(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm font-medium bg-white"
                >
                  {train.stations?.slice(1).map((st) => (
                    <option key={st.stationCode} value={st.stationCode}>
                      {st.stationName} ({st.stationCode})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Step 2 / Coach Class Selection */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 card-shadow">
            <div className="flex items-center gap-2.5 mb-4">
              <span className="w-7 h-7 rounded-lg bg-navy-900 text-white text-xs font-bold flex items-center justify-center">
                2
              </span>
              <h2 className="font-bold text-slate-900">Select Coach Class</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {train.coaches?.map((coach) => {
                const selected = coachClass === coach.coachClass;
                const enoughSeats = coach.availableSeats >= passengers.length;
                return (
                  <button
                    key={coach.coachClass}
                    type="button"
                    disabled={!enoughSeats}
                    onClick={() => setCoachClass(coach.coachClass)}
                    className={`p-4 rounded-2xl border text-left transition ${
                      selected
                        ? 'border-railway-600 bg-railway-50/70 ring-2 ring-railway-500/20'
                        : enoughSeats
                        ? 'border-slate-200 hover:border-railway-300 bg-white'
                        : 'border-slate-200 bg-slate-100 opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded bg-navy-900 text-white text-xs font-bold">
                        {coach.coachClass}
                      </span>
                      <span className="font-extrabold text-navy-900">{formatCurrency(coach.fare)}</span>
                    </div>
                    <p className="text-xs font-semibold text-slate-700 mt-2">
                      {COACH_CLASS_NAMES[coach.coachClass] || coach.coachLabel}
                    </p>
                    <p
                      className={`text-xs font-bold mt-1 ${
                        enoughSeats ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      {enoughSeats ? `${coach.availableSeats} seats available` : 'Insufficient seats'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Passenger Information */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 card-shadow space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-navy-900 text-white text-xs font-bold flex items-center justify-center">
                  3
                </span>
                <div>
                  <h2 className="font-bold text-slate-900">Passenger Details</h2>
                  <p className="text-xs text-slate-500">Add up to 6 passengers per PNR</p>
                </div>
              </div>

              <button
                type="button"
                onClick={addPassenger}
                className="px-3.5 py-2 rounded-xl bg-railway-50 hover:bg-railway-100 text-railway-700 text-xs font-bold inline-flex items-center gap-1.5 transition"
              >
                <UserPlus className="w-4 h-4" />
                Add Passenger
              </button>
            </div>

            {/* Saved Passengers Quick Fill */}
            {user?.savedPassengers?.length > 0 && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
                  <BookmarkCheck className="w-3.5 h-3.5 text-railway-600" />
                  Quick-Fill from Saved Passengers
                </p>
                <div className="flex flex-wrap gap-2">
                  {user.savedPassengers.map((sp) => (
                    <button
                      key={sp._id}
                      type="button"
                      onClick={() => fillFromSaved(sp)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-railway-400 text-xs font-semibold text-slate-700 transition"
                    >
                      + {sp.fullName} ({sp.age}, {sp.gender[0]})
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-4">
              {passengers.map((p, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-navy-900">
                      Passenger {idx + 1}
                    </span>
                    {passengers.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removePassenger(idx)}
                        className="text-xs font-semibold text-rose-600 hover:underline inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-5">
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={p.fullName}
                        onChange={(e) => updatePassenger(idx, 'fullName', e.target.value)}
                        placeholder="As on ID proof"
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Age
                      </label>
                      <input
                        type="number"
                        required
                        min={1}
                        max={120}
                        value={p.age}
                        onChange={(e) => updatePassenger(idx, 'age', e.target.value)}
                        placeholder="25"
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Gender
                      </label>
                      <select
                        value={p.gender}
                        onChange={(e) => updatePassenger(idx, 'gender', e.target.value)}
                        className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-sm"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Category
                      </label>
                      <select
                        value={p.passengerCategory}
                        onChange={(e) => updatePassenger(idx, 'passengerCategory', e.target.value)}
                        className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-sm"
                      >
                        <option value="Adult">Adult</option>
                        <option value="Child">Child (25% off)</option>
                        <option value="Senior Citizen">Senior Citizen (10% off)</option>
                        <option value="Student">Student (10% off)</option>
                        <option value="Divyangjan">Divyangjan (25% off)</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sticky Fare Breakdown & Confirm */}
        <div className="lg:col-span-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 card-shadow sticky top-24 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <TrainFront className="w-5 h-5 text-railway-600" />
              <h3 className="font-extrabold text-navy-900 text-lg">Fare Breakdown</h3>
            </div>

            {fareSummary ? (
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>
                    Base Fare ({passengers.length} × {formatCurrency(selectedCoach.fare)})
                  </span>
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(fareSummary.baseFare)}
                  </span>
                </div>

                {fareSummary.concessionDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Concession Discount</span>
                    <span className="font-semibold">
                      - {formatCurrency(fareSummary.concessionDiscount)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-slate-600">
                  <span>Reservation / Superfast Fee</span>
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(fareSummary.reservationAndSuperfastFee)}
                  </span>
                </div>

                <div className="flex justify-between text-slate-600">
                  <span>GST (5% AC Classes)</span>
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(fareSummary.gstAmount)}
                  </span>
                </div>

                <div className="flex justify-between text-slate-600">
                  <span>Portal Convenience Fee</span>
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(fareSummary.convenienceFee)}
                  </span>
                </div>

                <div className="pt-3 border-t border-slate-200 flex justify-between items-center">
                  <span className="font-extrabold text-navy-900 text-base">Total Payable</span>
                  <span className="font-extrabold text-2xl text-railway-700">
                    {formatCurrency(fareSummary.totalFare)}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">Select a coach class to view fare.</p>
            )}

            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Atomic Seat Allocation guarantees confirmed seats are exclusively locked before PNR
                generation.
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting || !selectedCoach}
              className="w-full py-3.5 rounded-xl bg-accent-500 hover:bg-accent-600 disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 transition"
            >
              <CreditCard className="w-4 h-4" />
              {submitting ? 'Allocating Seats...' : 'Confirm & Issue E-Ticket'}
            </button>

            <div className="flex items-center justify-center gap-4 text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Users className="w-3.5 h-3.5" /> {passengers.length} Traveller(s)
              </span>
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Demo Payment Mode
              </span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default BookingPage;
