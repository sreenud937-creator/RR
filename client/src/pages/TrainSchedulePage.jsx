import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, CalendarDays, Clock, ArrowRight } from 'lucide-react';
import api from '../services/api';
import SkeletonCard from '../components/SkeletonCard';
import { CATEGORY_STYLES } from '../utils/trainHelpers';

const TrainSchedulePage = () => {
  const [query, setQuery] = useState('');
  const [trains, setTrains] = useState([]);
  const [selectedTrain, setSelectedTrain] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/trains?q=${encodeURIComponent(query)}`);
        const list = data.trains || [];
        setTrains(list);
        if (list.length > 0 && !selectedTrain) {
          setSelectedTrain(list[0]);
        }
      } catch {
        setTrains([]);
      } finally {
        setLoading(false);
      }
    };
    const timer = setTimeout(load, 200);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-railway-600">
            Official Demo Timetable
          </span>
          <h1 className="text-3xl font-extrabold text-navy-900 mt-1">Train Schedule Lookup</h1>
          <p className="text-sm text-slate-500 mt-1">
            Inspect full station-wise arrival/departure timings, halts, and running days.
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search train number, name, or code..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-railway-500"
          />
        </div>
      </div>

      {loading && trains.length === 0 ? (
        <SkeletonCard />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Train Selector List */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-4 card-shadow max-h-[620px] overflow-y-auto space-y-2">
            {trains.map((t) => {
              const active = selectedTrain?._id === t._id;
              const style = CATEGORY_STYLES[t.trainType] || CATEGORY_STYLES.Express;
              return (
                <button
                  key={t._id}
                  type="button"
                  onClick={() => setSelectedTrain(t)}
                  className={`w-full text-left p-3.5 rounded-xl border transition ${
                    active
                      ? 'bg-railway-50 border-railway-400 shadow-sm'
                      : 'bg-white border-slate-100 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded bg-navy-900 text-white text-xs font-bold">
                      #{t.trainNumber}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${style.badge}`}>
                      {t.trainType}
                    </span>
                  </div>
                  <p className="font-bold text-slate-900 text-sm mt-1.5">{t.trainName}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {t.source?.stationCode} ({t.departureTime}) → {t.destination?.stationCode} ({t.arrivalTime})
                  </p>
                </button>
              );
            })}
          </div>

          {/* Selected Train Timetable */}
          <div className="lg:col-span-7">
            {selectedTrain ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 card-shadow">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <h2 className="text-xl font-extrabold text-navy-900">
                      #{selectedTrain.trainNumber} — {selectedTrain.trainName}
                    </h2>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-1.5">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="w-3.5 h-3.5 text-railway-600" />
                        {selectedTrain.runningDays?.join(', ')}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-accent-500" />
                        Duration: {selectedTrain.durationText}
                      </span>
                    </div>
                  </div>
                  <Link
                    to={`/trains/${selectedTrain._id}`}
                    className="px-4 py-2 rounded-xl bg-railway-600 hover:bg-railway-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    View &amp; Book <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="text-xs uppercase text-slate-400 border-b border-slate-200">
                        <th className="py-2.5 pr-3">#</th>
                        <th className="py-2.5 pr-3">Station</th>
                        <th className="py-2.5 pr-3">Arr</th>
                        <th className="py-2.5 pr-3">Dep</th>
                        <th className="py-2.5 pr-3">Halt</th>
                        <th className="py-2.5 pr-3">Day</th>
                        <th className="py-2.5">Dist</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedTrain.stations?.map((st, idx) => (
                        <tr key={`${st.stationCode}-${idx}`} className="hover:bg-slate-50">
                          <td className="py-3 pr-3 text-xs text-slate-400 font-semibold">{idx + 1}</td>
                          <td className="py-3 pr-3">
                            <span className="font-bold text-navy-900 mr-1.5">{st.stationCode}</span>
                            <span className="text-slate-600">{st.stationName}</span>
                          </td>
                          <td className="py-3 pr-3 font-medium text-slate-700">{st.arrivalTime}</td>
                          <td className="py-3 pr-3 font-bold text-railway-700">{st.departureTime}</td>
                          <td className="py-3 pr-3 text-xs text-slate-500">{st.haltMinutes}m</td>
                          <td className="py-3 pr-3 text-xs text-slate-500">Day {st.dayNumber}</td>
                          <td className="py-3 text-xs text-slate-500">{st.distanceKm} km</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-slate-500">
                Select a train from the list to inspect its timetable.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TrainSchedulePage;
