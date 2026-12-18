import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  Clock,
  MapPin,
  TrainFront,
  Users,
  ArrowLeft,
} from 'lucide-react';
import api from '../services/api';
import TrainImage from '../components/TrainImage';
import SkeletonCard from '../components/SkeletonCard';
import { CATEGORY_STYLES, COACH_CLASS_NAMES, formatCurrency, getTodayDateString } from '../utils/trainHelpers';

const TrainDetailsPage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const journeyDate = searchParams.get('date') || getTodayDateString();

  const [train, setTrain] = useState(null);
  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTrain = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/trains/${id}`);
        setTrain(data.train);
        setSchedule(data.schedule);
      } catch {
        setTrain(null);
      } finally {
        setLoading(false);
      }
    };
    loadTrain();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10 space-y-5">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (!train) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Train not found</h1>
        <Link to="/search" className="mt-4 inline-block text-railway-600 font-semibold hover:underline">
          Back to Train Search
        </Link>
      </div>
    );
  }

  const catStyle = CATEGORY_STYLES[train.trainType] || CATEGORY_STYLES.Express;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <Link
        to="/search"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-navy-900"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Train Search
      </Link>

      {/* Hero Summary Card */}
      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden card-shadow grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 relative min-h-[240px]">
          <TrainImage
            src={train.image}
            alt={train.trainName}
            trainType={train.trainType}
            className="w-full h-full object-cover"
          />
          <span className={`absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-bold border ${catStyle.badge}`}>
            {train.trainType}
          </span>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-navy-900 text-white text-xs font-bold">
                Train #{train.trainNumber}
              </span>
              {schedule?.liveStatus && (
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                  Demo Status: {schedule.liveStatus.statusLabel}
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-2">
              {train.trainName}
            </h1>
            <p className="text-sm text-slate-500 mt-1 flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-railway-600" />
              Running Days: <strong className="text-slate-700">{train.runningDays?.join(', ')}</strong>
            </p>
          </div>

          <div className="grid grid-cols-3 items-center bg-slate-50 rounded-2xl p-4 border border-slate-100">
            <div>
              <p className="text-2xl font-extrabold text-navy-900">{train.departureTime}</p>
              <p className="text-xs font-bold text-railway-700">{train.source?.stationCode}</p>
              <p className="text-xs text-slate-500">{train.source?.stationName}</p>
            </div>
            <div className="text-center">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 bg-white px-3 py-1 rounded-full border border-slate-200">
                <Clock className="w-3.5 h-3.5 text-accent-500" />
                {train.durationText}
              </span>
            </div>
            <div className="text-right">
              <p className="text-2xl font-extrabold text-navy-900">{train.arrivalTime}</p>
              <p className="text-xs font-bold text-railway-700">{train.destination?.stationCode}</p>
              <p className="text-xs text-slate-500">{train.destination?.stationName}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to={`/live-status?train=${train.trainNumber}`}
              className="text-sm font-semibold text-railway-600 hover:underline"
            >
              Check Live Demo Status
            </Link>
            <Link
              to={`/book/${train._id}?date=${encodeURIComponent(journeyDate)}`}
              className="px-6 py-3 rounded-xl bg-accent-500 hover:bg-accent-600 text-white font-bold text-sm inline-flex items-center gap-2 shadow-md transition"
            >
              Proceed to Booking
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Coach Configuration & Fares */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 card-shadow">
        <h2 className="text-xl font-extrabold text-navy-900 mb-4 flex items-center gap-2">
          <TrainFront className="w-5 h-5 text-railway-600" />
          Coaches, Seat Availability &amp; Fares
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {train.coaches?.map((coach) => {
            const avail = coach.availableSeats > 0;
            return (
              <div
                key={coach.coachClass}
                className="border border-slate-200 rounded-2xl p-4 flex flex-col justify-between bg-slate-50/50"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-lg bg-navy-900 text-white text-xs font-bold">
                      {coach.coachClass}
                    </span>
                    <span className="text-lg font-extrabold text-navy-900">
                      {formatCurrency(coach.fare)}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-800 mt-2">
                    {COACH_CLASS_NAMES[coach.coachClass] || coach.coachLabel}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    <span className={avail ? 'text-emerald-700 font-bold' : 'text-rose-600 font-bold'}>
                      {avail ? `${coach.availableSeats} / ${coach.totalSeats} seats available` : 'No seats available'}
                    </span>
                  </p>
                </div>

                <Link
                  to={`/book/${train._id}?date=${encodeURIComponent(journeyDate)}&class=${coach.coachClass}`}
                  className={`mt-4 w-full py-2 rounded-xl text-center text-xs font-bold transition ${
                    avail
                      ? 'bg-railway-600 hover:bg-railway-700 text-white'
                      : 'bg-slate-200 text-slate-500 pointer-events-none'
                  }`}
                >
                  {avail ? `Book ${coach.coachClass}` : 'Sold Out'}
                </Link>
              </div>
            );
          })}
        </div>
      </div>

      {/* Station Timeline */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 card-shadow">
        <h2 className="text-xl font-extrabold text-navy-900 mb-6 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-accent-500" />
          Complete Route &amp; Station Timeline
        </h2>

        <div className="relative pl-6 border-l-2 border-railway-200 space-y-6">
          {train.stations?.map((stop, idx) => {
            const isFirst = idx === 0;
            const isLast = idx === train.stations.length - 1;
            return (
              <div key={`${stop.stationCode}-${idx}`} className="relative">
                <span
                  className={`w-4 h-4 rounded-full border-2 border-white shadow absolute -left-[33px] top-1 ${
                    isFirst
                      ? 'bg-emerald-500'
                      : isLast
                      ? 'bg-accent-500'
                      : 'bg-railway-600'
                  }`}
                />
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-navy-900 text-white text-xs font-bold">
                        {stop.stationCode}
                      </span>
                      <h3 className="font-bold text-slate-900">{stop.stationName}</h3>
                      <span className="text-xs text-slate-500">Day {stop.dayNumber || 1}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Distance: {stop.distanceKm} km • Platform {stop.platform || '1'} • Halt:{' '}
                      {stop.haltMinutes || 0} min
                    </p>
                  </div>

                  <div className="flex items-center gap-5 text-sm">
                    <div>
                      <span className="block text-[10px] uppercase font-bold text-slate-400">Arrival</span>
                      <span className="font-bold text-slate-900">{stop.arrivalTime}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase font-bold text-slate-400">Departure</span>
                      <span className="font-bold text-railway-700">{stop.departureTime}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TrainDetailsPage;
