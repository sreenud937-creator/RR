import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Radio,
  Search,
  TrainFront,
  Clock,
  MapPin,
  AlertCircle,
  ArrowRight,
  Info,
  RefreshCw,
} from 'lucide-react';
import api from '../services/api';
import SkeletonCard from '../components/SkeletonCard';
import { CATEGORY_STYLES, formatDate } from '../utils/trainHelpers';

const SAMPLE_TRAINS = [
  { number: '22436', label: '22436 Vande Bharat' },
  { number: '12952', label: '12952 Mumbai Rajdhani' },
  { number: '12124', label: '12124 Deccan Queen' },
  { number: '12628', label: '12628 Karnataka SF' },
];

const LiveStatusPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTrain = searchParams.get('train') || '22436';

  const [trainInput, setTrainInput] = useState(initialTrain);
  const [trainsList, setTrainsList] = useState([]);
  const [statusData, setStatusData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchLiveStatus = async (trainNo) => {
    const cleaned = String(trainNo || '').trim();
    if (!cleaned) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const { data } = await api.get(`/trains/live/${encodeURIComponent(cleaned)}`);
      setStatusData(data);
    } catch (error) {
      setStatusData(null);
      setErrorMsg(
        error.response?.data?.message || `No train found with number ${cleaned}.`
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api
      .get('/trains')
      .then(({ data }) => setTrainsList(data.trains || []))
      .catch(() => setTrainsList([]));
  }, []);

  useEffect(() => {
    const target = searchParams.get('train') || '22436';
    setTrainInput(target);
    fetchLiveStatus(target);
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!trainInput.trim()) return;
    setSearchParams({ train: trainInput.trim() });
  };

  const train = statusData?.train;
  const live = statusData?.liveStatus;
  const catStyle = CATEGORY_STYLES[train?.trainType] || CATEGORY_STYLES.Express;

  const currentIdx = train?.stations?.findIndex(
    (s) => s.stationCode === live?.currentStationCode
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header & Search */}
      <div className="rail-gradient text-white rounded-3xl p-6 sm:p-8 shadow-lg">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-bold">
              <Radio className="w-3.5 h-3.5 animate-pulse" /> Simulated Train Telemetry
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold mt-2">
              Live Train Running Status
            </h1>
            <p className="text-slate-200 text-sm sm:text-base mt-1 max-w-xl">
              Track simulated demonstration train running position, delays, and upcoming station
              halts across the RailReserve network.
            </p>
          </div>

          <div className="bg-amber-400/15 border border-amber-300/30 rounded-2xl p-3.5 max-w-xs text-xs text-amber-100 flex items-start gap-2">
            <Info className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
            <span>
              <strong>Demonstration Mode:</strong> Live status values are simulated schedule data
              controlled via the Admin Dashboard.
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-5 relative">
            <TrainFront className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={trainInput}
              onChange={(e) => setTrainInput(e.target.value)}
              placeholder="Enter train number (e.g. 22436)"
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-white text-slate-900 text-sm font-semibold placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-accent-400"
            />
          </div>

          {trainsList.length > 0 && (
            <div className="sm:col-span-4">
              <select
                value={trainInput}
                onChange={(e) => {
                  setTrainInput(e.target.value);
                  setSearchParams({ train: e.target.value });
                }}
                className="w-full px-3.5 py-3 rounded-xl bg-white text-slate-900 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-accent-400"
              >
                <option value="">Or select from fleet...</option>
                {trainsList.map((t) => (
                  <option key={t._id} value={t.trainNumber}>
                    #{t.trainNumber} — {t.trainName}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !trainInput.trim()}
            className={`${
              trainsList.length > 0 ? 'sm:col-span-3' : 'sm:col-span-7'
            } py-3 px-5 rounded-xl bg-accent-500 hover:bg-accent-600 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg transition`}
          >
            <Search className="w-4 h-4" />
            Check Status
          </button>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-300 font-medium">Quick Select:</span>
          {SAMPLE_TRAINS.map((t) => (
            <button
              key={t.number}
              type="button"
              onClick={() => setSearchParams({ train: t.number })}
              className={`px-3 py-1 rounded-full font-semibold transition ${
                trainInput === t.number
                  ? 'bg-accent-500 text-white'
                  : 'bg-white/15 hover:bg-white/25 text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {loading && <SkeletonCard />}

      {!loading && errorMsg && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 flex items-start gap-3 text-rose-800">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
          <div>
            <h2 className="font-bold text-sm">Train Not Found</h2>
            <p className="text-xs mt-1">{errorMsg}</p>
          </div>
        </div>
      )}

      {!loading && train && live && (
        <div className="space-y-6">
          {/* Status Summary Card */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 card-shadow space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-navy-900 text-white text-xs font-bold">
                    #{train.trainNumber}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${catStyle.badge}`}
                  >
                    {train.trainType}
                  </span>
                  <span
                    className={`px-3 py-0.5 rounded-full text-xs font-extrabold ${
                      live.statusLabel === 'On Time'
                        ? 'bg-emerald-100 text-emerald-800'
                        : live.statusLabel === 'Delayed'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {live.statusLabel}
                    {live.delayMinutes > 0 ? ` (+${live.delayMinutes} min)` : ''}
                  </span>
                </div>
                <h2 className="text-2xl font-extrabold text-navy-900 mt-2">
                  {train.trainName}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {train.source?.stationName} ({train.source?.stationCode}) →{' '}
                  {train.destination?.stationName} ({train.destination?.stationCode}) • Duration:{' '}
                  {train.durationText}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fetchLiveStatus(train.trainNumber)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Refresh
                </button>
                <Link
                  to={`/book/${train._id}`}
                  className="px-4 py-2 rounded-xl bg-railway-600 hover:bg-railway-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  Book Seats <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <div>
                <span className="text-[11px] uppercase font-bold text-slate-400">
                  Current / Last Station
                </span>
                <p className="text-base font-extrabold text-navy-900 mt-0.5">
                  {live.currentStationName || train.source?.stationName} (
                  {live.currentStationCode || train.source?.stationCode})
                </p>
              </div>
              <div>
                <span className="text-[11px] uppercase font-bold text-slate-400">
                  Next Scheduled Stop
                </span>
                <p className="text-base font-extrabold text-railway-700 mt-0.5">
                  {live.nextStationName || train.destination?.stationName}
                </p>
              </div>
              <div>
                <span className="text-[11px] uppercase font-bold text-slate-400">
                  Status Message
                </span>
                <p className="text-xs font-semibold text-slate-700 mt-0.5">
                  {live.statusMessage}
                </p>
                {live.lastUpdated && (
                  <p className="text-[11px] text-slate-400 mt-1">
                    Updated: {formatDate(live.lastUpdated)}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Station Progress Timeline */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 card-shadow">
            <h3 className="text-lg font-extrabold text-navy-900 mb-5 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-accent-500" />
              Route Progress Timeline
            </h3>
            <div className="relative pl-6 border-l-2 border-slate-200 space-y-5">
              {train.stations?.map((stop, idx) => {
                const isCurrent =
                  stop.stationCode === live.currentStationCode ||
                  (currentIdx === -1 && idx === 0);
                const isPassed = currentIdx !== -1 && idx < currentIdx;

                return (
                  <div key={`${stop.stationCode}-${idx}`} className="relative">
                    <span
                      className={`w-4 h-4 rounded-full border-2 border-white shadow absolute -left-[33px] top-1.5 ${
                        isCurrent
                          ? 'bg-accent-500 ring-4 ring-orange-200'
                          : isPassed
                          ? 'bg-emerald-500'
                          : 'bg-slate-300'
                      }`}
                    />
                    <div
                      className={`rounded-2xl p-4 border flex flex-wrap items-center justify-between gap-3 ${
                        isCurrent
                          ? 'bg-orange-50/70 border-accent-300'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2 py-0.5 rounded bg-navy-900 text-white text-xs font-bold">
                            {stop.stationCode}
                          </span>
                          <span className="font-bold text-slate-900 text-sm">
                            {stop.stationName}
                          </span>
                          {isCurrent && (
                            <span className="px-2 py-0.5 rounded-full bg-accent-500 text-white text-[10px] font-extrabold uppercase">
                              Current Position
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          Day {stop.dayNumber || 1} • {stop.distanceKm} km • Platform{' '}
                          {stop.platform || '1'}
                        </p>
                      </div>

                      <div className="flex items-center gap-5 text-xs">
                        <div>
                          <span className="block text-[10px] uppercase font-bold text-slate-400">
                            Arrival
                          </span>
                          <span className="font-bold text-slate-800">{stop.arrivalTime}</span>
                        </div>
                        <div>
                          <span className="block text-[10px] uppercase font-bold text-slate-400">
                            Departure
                          </span>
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
      )}
    </div>
  );
};

export default LiveStatusPage;
