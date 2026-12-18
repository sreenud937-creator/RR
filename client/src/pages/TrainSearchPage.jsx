import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeftRight, Filter, Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import api from '../services/api';
import StationAutocomplete from '../components/StationAutocomplete';
import TrainCard from '../components/TrainCard';
import SkeletonCard from '../components/SkeletonCard';
import EmptyState from '../components/EmptyState';
import { TRAIN_CATEGORIES, getTodayDateString } from '../utils/trainHelpers';

const TIME_SLOTS = ['All', 'Morning', 'Afternoon', 'Evening', 'Night'];

const TrainSearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [from, setFrom] = useState(searchParams.get('from') || '');
  const [to, setTo] = useState(searchParams.get('to') || '');
  const [journeyDate, setJourneyDate] = useState(searchParams.get('date') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');

  const [departureSlot, setDepartureSlot] = useState('All');
  const [arrivalSlot, setArrivalSlot] = useState('All');
  const [maxFare, setMaxFare] = useState('');
  const [maxDurationHours, setMaxDurationHours] = useState('');
  const [sortBy, setSortBy] = useState('earliest');

  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    setFrom(searchParams.get('from') || '');
    setTo(searchParams.get('to') || '');
    setJourneyDate(searchParams.get('date') || '');
    setCategory(searchParams.get('category') || 'All');
  }, [searchParams]);

  const fetchTrains = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/trains/search', {
        from,
        to,
        journeyDate,
        category,
        departureSlot,
        arrivalSlot,
        maxFare: maxFare || undefined,
        maxDurationHours: maxDurationHours || undefined,
        sortBy,
      });
      setTrains(data.trains || []);
    } catch {
      setTrains([]);
    } finally {
      setLoading(false);
    }
  }, [from, to, journeyDate, category, departureSlot, arrivalSlot, maxFare, maxDurationHours, sortBy]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTrains();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchTrains]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const next = new URLSearchParams();
    if (from) next.set('from', from);
    if (to) next.set('to', to);
    if (journeyDate) next.set('date', journeyDate);
    if (category !== 'All') next.set('category', category);
    setSearchParams(next);
    fetchTrains();
  };

  const resetAll = () => {
    setFrom('');
    setTo('');
    setJourneyDate('');
    setCategory('All');
    setDepartureSlot('All');
    setArrivalSlot('All');
    setMaxFare('');
    setMaxDurationHours('');
    setSortBy('earliest');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Search Bar */}
      <form
        onSubmit={handleSearchSubmit}
        className="bg-white border border-slate-200 rounded-2xl p-5 card-shadow mb-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-3">
            <StationAutocomplete label="From Station" value={from} onChange={setFrom} />
          </div>
          <div className="md:col-span-1 flex justify-center">
            <button
              type="button"
              onClick={() => {
                setFrom(to);
                setTo(from);
              }}
              className="w-10 h-10 rounded-xl border border-slate-200 bg-slate-50 hover:bg-railway-50 text-railway-700 flex items-center justify-center transition"
              title="Swap stations"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          </div>
          <div className="md:col-span-3">
            <StationAutocomplete label="To Station" value={to} onChange={setTo} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
              Journey Date
            </label>
            <input
              type="date"
              value={journeyDate}
              min={getTodayDateString()}
              onChange={(e) => setJourneyDate(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-railway-500"
            />
          </div>
          <div className="md:col-span-3 flex gap-2">
            <button
              type="submit"
              className="flex-1 py-2.5 px-4 rounded-xl bg-railway-600 hover:bg-railway-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition"
            >
              <Search className="w-4 h-4" />
              Search
            </button>
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden px-3 py-2.5 rounded-xl border border-slate-300 text-slate-700"
              title="Toggle Filters"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Filters Sidebar */}
        <aside className={`lg:col-span-3 space-y-5 ${showFilters ? 'block' : 'hidden lg:block'}`}>
          <div className="bg-white border border-slate-200 rounded-2xl p-5 card-shadow space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
                <Filter className="w-4 h-4 text-railway-600" />
                Refine Results
              </h2>
              <button
                type="button"
                onClick={resetAll}
                className="text-xs font-semibold text-railway-600 hover:underline inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Train Category
              </p>
              <div className="space-y-1.5">
                {TRAIN_CATEGORIES.map((cat) => (
                  <label key={cat} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="category"
                      checked={category === cat}
                      onChange={() => setCategory(cat)}
                      className="text-railway-600 focus:ring-railway-500"
                    />
                    <span>{cat}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Departure Time
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setDepartureSlot(slot)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
                      departureSlot === slot
                        ? 'bg-navy-900 text-white border-navy-900'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Arrival Time
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setArrivalSlot(slot)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
                      arrivalSlot === slot
                        ? 'bg-navy-900 text-white border-navy-900'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Max Base Fare (₹)
              </label>
              <input
                type="number"
                min={0}
                value={maxFare}
                onChange={(e) => setMaxFare(e.target.value)}
                placeholder="e.g. 2500"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Max Duration (Hours)
              </label>
              <input
                type="number"
                min={1}
                value={maxDurationHours}
                onChange={(e) => setMaxDurationHours(e.target.value)}
                placeholder="e.g. 16"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
          </div>
        </aside>

        {/* Results Column */}
        <div className="lg:col-span-9 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl px-5 py-3.5">
            <p className="text-sm font-semibold text-slate-700">
              {loading ? 'Searching trains...' : `${trains.length} train${trains.length === 1 ? '' : 's'} available`}
            </p>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1.5 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 bg-slate-50 focus:outline-none"
              >
                <option value="earliest">Earliest Departure</option>
                <option value="duration">Shortest Duration</option>
                <option value="fare">Lowest Fare</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="space-y-4">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : trains.length === 0 ? (
            <EmptyState
              title="No trains matched your search"
              description="Try clearing the date or intermediate station filter, or explore all available routes."
              actionLabel="Show All Trains"
              onAction={resetAll}
            />
          ) : (
            <div className="space-y-4">
              {trains.map((train) => (
                <TrainCard key={train._id} train={train} journeyDate={journeyDate} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrainSearchPage;
