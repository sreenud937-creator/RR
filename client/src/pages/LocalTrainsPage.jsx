import { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Train,
  Clock,
  ArrowRight,
  Info,
  Sparkles,
  MapPin,
  Search,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import api from '../services/api';
import StationAutocomplete from '../components/StationAutocomplete';
import SkeletonCard from '../components/SkeletonCard';
import EmptyState from '../components/EmptyState';
import { formatCurrency, getTodayDateString } from '../utils/trainHelpers';

const SLOTS = ['All', 'Morning', 'Afternoon', 'Evening', 'Night'];
const LOCAL_TYPES = ['All', 'Local', 'MEMU', 'DEMU'];

const QUICK_CORRIDORS = [
  { label: 'Churchgate → Borivali', from: 'CCG', to: 'BVI' },
  { label: 'CSMT → Kalyan', from: 'CSMT', to: 'KYN' },
  { label: 'Virar → Churchgate', from: 'VR', to: 'CCG' },
  { label: 'Chennai Beach → Tambaram', from: 'MSB', to: 'TBM' },
  { label: 'New Delhi → Aligarh MEMU', from: 'NDLS', to: 'ALJN' },
];

const LocalTrainsPage = () => {
  const [searchParams] = useSearchParams();
  const [from, setFrom] = useState(searchParams.get('from') || '');
  const [to, setTo] = useState(searchParams.get('to') || '');
  const [timeSlot, setTimeSlot] = useState('All');
  const [trainType, setTrainType] = useState('All');
  const [trains, setTrains] = useState([]);
  const [nextId, setNextId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    setFrom(searchParams.get('from') || '');
    setTo(searchParams.get('to') || '');
  }, [searchParams]);

  const fetchLocalTrains = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (from) params.set('from', from);
      if (to) params.set('to', to);
      if (timeSlot !== 'All') params.set('timeSlot', timeSlot);
      if (trainType !== 'All') params.set('trainType', trainType);

      const { data } = await api.get(`/trains/local?${params.toString()}`);
      setTrains(data.trains || []);
      setNextId(data.nextAvailableTrainId || null);
    } catch {
      setTrains([]);
    } finally {
      setLoading(false);
    }
  }, [from, to, timeSlot, trainType]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchLocalTrains();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchLocalTrains]);

  const applyQuickCorridor = (corridor) => {
    setFrom(corridor.from);
    setTo(corridor.to);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Banner */}
      <div className="rail-gradient text-white rounded-3xl p-6 sm:p-8 shadow-lg">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-bold">
              <Train className="w-3.5 h-3.5" /> Suburban • MEMU • DEMU Timetable
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold mt-2">
              Local &amp; Suburban Train Services
            </h1>
            <p className="text-slate-200 text-sm sm:text-base mt-1 max-w-2xl">
              Check chronological suburban schedules, train frequencies, intermediate stops, and book
              instant unreserved or sitting tickets.
            </p>
          </div>
          <div className="bg-amber-400/15 border border-amber-300/30 rounded-2xl p-3.5 max-w-xs text-xs text-amber-100 flex items-start gap-2">
            <Info className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
            <span>
              <strong>Demonstration Data:</strong> Local and suburban schedules shown here are
              sample academic demonstration timetables.
            </span>
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 card-shadow space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-4">
            <StationAutocomplete
              label="From Suburban Station"
              value={from}
              onChange={setFrom}
              suburbanOnly
              placeholder="e.g. Churchgate (CCG)"
            />
          </div>
          <div className="md:col-span-4">
            <StationAutocomplete
              label="To Suburban Station"
              value={to}
              onChange={setTo}
              suburbanOnly
              placeholder="e.g. Borivali (BVI)"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
              Service Type
            </label>
            <select
              value={trainType}
              onChange={(e) => setTrainType(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm font-medium bg-white"
            >
              {LOCAL_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2 flex gap-2">
            <button
              type="button"
              onClick={fetchLocalTrains}
              className="w-full py-2.5 px-4 rounded-xl bg-railway-600 hover:bg-railway-700 text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 transition"
            >
              <Search className="w-4 h-4" />
              Find
            </button>
          </div>
        </div>

        {/* Time Slot Filter + Quick Corridors */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Time of Day:
            </span>
            {SLOTS.map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => setTimeSlot(slot)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  timeSlot === slot
                    ? 'bg-accent-500 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {slot}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-400 font-medium">Quick:</span>
            {QUICK_CORRIDORS.map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={() => applyQuickCorridor(c)}
                className="px-2.5 py-1 rounded-lg bg-railway-50 hover:bg-railway-100 text-railway-700 text-xs font-semibold transition"
              >
                {c.label}
              </button>
            ))}
            {(from || to || timeSlot !== 'All' || trainType !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  setFrom('');
                  setTo('');
                  setTimeSlot('All');
                  setTrainType('All');
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Chronological Timetable List */}
      {loading ? (
        <div className="space-y-4">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : trains.length === 0 ? (
        <EmptyState
          title="No local trains found for this filter"
          description="Try selecting All time slots or clearing the station filters to view the full demonstration timetable."
          actionLabel="View Full Local Timetable"
          onAction={() => {
            setFrom('');
            setTo('');
            setTimeSlot('All');
            setTrainType('All');
          }}
        />
      ) : (
        <div className="space-y-3">
          {trains.map((train) => {
            const isNext = train._id === nextId;
            const expanded = expandedId === train._id;
            const localFare = train.coaches?.length
              ? Math.min(...train.coaches.map((c) => c.fare))
              : train.baseFare;

            return (
              <div
                key={train._id}
                className={`bg-white rounded-2xl border p-5 card-shadow transition ${
                  isNext ? 'border-accent-400 ring-2 ring-orange-100' : 'border-slate-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-navy-900 text-white text-xs font-bold">
                        #{train.trainNumber}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-accent-600 text-xs font-bold">
                        {train.trainType}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                        {train.timeSlot}
                      </span>
                      {isNext && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                          <Sparkles className="w-3 h-3" /> Next Available Train
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">{train.trainName}</h3>
                    {train.frequency && (
                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-railway-600" />
                        Frequency: <strong>{train.frequency}</strong>
                      </p>
                    )}
                  </div>

                  {/* Timings */}
                  <div className="flex items-center gap-6 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-100">
                    <div>
                      <p className="text-lg font-extrabold text-navy-900">{train.departureTime}</p>
                      <p className="text-xs font-bold text-railway-600">{train.source?.stationCode}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[11px] font-semibold text-slate-500">{train.durationText}</p>
                      <ArrowRight className="w-4 h-4 text-slate-400 mx-auto" />
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-extrabold text-navy-900">{train.arrivalTime}</p>
                      <p className="text-xs font-bold text-railway-600">
                        {train.destination?.stationCode}
                      </p>
                    </div>
                  </div>

                  {/* Fare & Book */}
                  <div className="flex items-center gap-3 ml-auto">
                    <div className="text-right">
                      <p className="text-[11px] text-slate-400">Local Fare</p>
                      <p className="text-lg font-extrabold text-navy-900">
                        {formatCurrency(localFare)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : train._id)}
                      className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1"
                    >
                      Stops
                      {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                    <Link
                      to={`/book/${train._id}?date=${getTodayDateString()}`}
                      className="px-4 py-2.5 rounded-xl bg-accent-500 hover:bg-accent-600 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
                    >
                      Book Ticket
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Intermediate Station Route Strip */}
                {expanded && (
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-railway-600" />
                      Station-to-Station Route ({train.stations?.length || 0} stops)
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {train.stations?.map((st, idx) => (
                        <div key={`${st.stationCode}-${idx}`} className="flex items-center gap-2">
                          <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                            <span className="font-bold text-navy-900">{st.stationCode}</span>
                            <span className="text-slate-500 ml-1">{st.stationName}</span>
                            <span className="block text-[11px] font-semibold text-railway-600">
                              {st.departureTime === 'End' ? `Arr ${st.arrivalTime}` : `Dep ${st.departureTime}`} • PF {st.platform}
                            </span>
                          </div>
                          {idx < train.stations.length - 1 && (
                            <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default LocalTrainsPage;
