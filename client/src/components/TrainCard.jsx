import { Link } from 'react-router-dom';
import { Clock, ArrowRight, CalendarDays, Users } from 'lucide-react';
import TrainImage from './TrainImage';
import { CATEGORY_STYLES, formatCurrency } from '../utils/trainHelpers';

const ALL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const TrainCard = ({ train, journeyDate }) => {
  const catStyle = CATEGORY_STYLES[train.trainType] || CATEGORY_STYLES.Express;
  const minFare = train.coaches?.length
    ? Math.min(...train.coaches.map((c) => c.fare))
    : train.baseFare;

  const dateQuery = journeyDate ? `?date=${encodeURIComponent(journeyDate)}` : '';

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden card-shadow hover:border-railway-300 transition duration-200">
      <div className="grid grid-cols-1 md:grid-cols-12">
        {/* Train Thumbnail */}
        <div className="md:col-span-3 relative">
          <TrainImage
            src={train.image}
            alt={train.trainName}
            trainType={train.trainType}
            className="w-full h-44 md:h-full object-cover"
          />
          <span
            className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-bold border ${catStyle.badge}`}
          >
            {train.trainType}
          </span>
        </div>

        {/* Main Info */}
        <div className="md:col-span-9 p-5 flex flex-col justify-between gap-4">
          {/* Top header */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded-md bg-navy-900 text-white text-xs font-bold">
                  #{train.trainNumber}
                </span>
                <h3 className="text-lg font-bold text-slate-900">{train.trainName}</h3>
              </div>
              <div className="flex items-center gap-1.5 mt-2 text-xs text-slate-500">
                <CalendarDays className="w-3.5 h-3.5 text-slate-400" />
                <span>Runs:</span>
                <div className="flex items-center gap-1">
                  {ALL_DAYS.map((day) => {
                    const active = train.runningDays?.includes(day);
                    return (
                      <span
                        key={day}
                        className={`w-5 h-5 rounded text-[10px] font-bold flex items-center justify-center ${
                          active
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        {day[0]}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="text-right">
              <p className="text-xs text-slate-500 font-medium">Starting from</p>
              <p className="text-xl font-extrabold text-navy-900">{formatCurrency(minFare)}</p>
            </div>
          </div>

          {/* Route Timing Strip */}
          <div className="grid grid-cols-3 items-center bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 gap-2">
            <div>
              <p className="text-lg sm:text-xl font-extrabold text-slate-900">{train.departureTime}</p>
              <p className="text-xs font-bold text-railway-700">{train.source?.stationCode}</p>
              <p className="text-xs text-slate-500 truncate">{train.source?.stationName}</p>
            </div>

            <div className="flex flex-col items-center justify-center text-center">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 bg-white px-2.5 py-0.5 rounded-full border border-slate-200">
                <Clock className="w-3 h-3 text-accent-500" />
                {train.durationText}
              </span>
              <div className="w-full h-[2px] bg-slate-300 my-1.5 relative">
                <span className="w-2 h-2 rounded-full bg-railway-600 absolute -top-[3px] left-0" />
                <span className="w-2 h-2 rounded-full bg-accent-500 absolute -top-[3px] right-0" />
              </div>
              <span className="text-[11px] text-slate-400">
                {train.stations?.length || 2} stops
              </span>
            </div>

            <div className="text-right">
              <p className="text-lg sm:text-xl font-extrabold text-slate-900">{train.arrivalTime}</p>
              <p className="text-xs font-bold text-railway-700">{train.destination?.stationCode}</p>
              <p className="text-xs text-slate-500 truncate">{train.destination?.stationName}</p>
            </div>
          </div>

          {/* Coaches & Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap gap-2">
              {train.coaches?.map((coach) => {
                const avail = coach.availableSeats > 0;
                return (
                  <Link
                    key={coach.coachClass}
                    to={`/book/${train._id}${dateQuery ? `${dateQuery}&class=${coach.coachClass}` : `?class=${coach.coachClass}`}`}
                    className={`px-3 py-1.5 rounded-xl border text-xs transition ${
                      avail
                        ? 'bg-emerald-50/70 border-emerald-200 hover:border-railway-500 text-slate-800'
                        : 'bg-rose-50 border-rose-200 text-rose-700 opacity-75'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-bold">
                      <span>{coach.coachClass}</span>
                      <span className="text-navy-900">{formatCurrency(coach.fare)}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] mt-0.5">
                      <Users className="w-3 h-3" />
                      <span className={avail ? 'text-emerald-700 font-semibold' : 'text-rose-600'}>
                        {avail ? `AVL ${coach.availableSeats}` : 'Waitlist / Full'}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <Link
                to={`/trains/${train._id}${dateQuery}`}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition"
              >
                View Details
              </Link>
              <Link
                to={`/book/${train._id}${dateQuery}`}
                className="px-4 py-2 rounded-xl bg-railway-600 hover:bg-railway-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 shadow-sm transition"
              >
                Book Now
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrainCard;
