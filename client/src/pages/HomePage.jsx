import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  Search,
  Calendar,
  TrainFront,
  Zap,
  ShieldCheck,
  Clock,
  Ticket,
  MapPin,
  FileSearch,
  Radio,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Armchair,
} from 'lucide-react';
import StationAutocomplete from '../components/StationAutocomplete';
import TrainImage from '../components/TrainImage';
import { TRAIN_CATEGORIES, getTodayDateString } from '../utils/trainHelpers';

const POPULAR_ROUTES = [
  { from: 'NDLS', fromName: 'New Delhi', to: 'BSB', toName: 'Varanasi', train: 'Vande Bharat', fare: '₹1,750' },
  { from: 'NDLS', fromName: 'New Delhi', to: 'MMCT', toName: 'Mumbai Central', train: 'Mumbai Rajdhani', fare: '₹2,290' },
  { from: 'PUNE', fromName: 'Pune Jn', to: 'CSMT', toName: 'Mumbai CSMT', train: 'Deccan Queen', fare: '₹120' },
  { from: 'SBC', fromName: 'Bengaluru', to: 'NDLS', toName: 'New Delhi', train: 'Karnataka SF', fare: '₹890' },
];

const LOCAL_ROUTES = [
  { from: 'CCG', to: 'BVI', title: 'Churchgate → Borivali Fast', freq: 'Every 6 mins', fare: '₹15' },
  { from: 'CSMT', to: 'KYN', title: 'CSMT → Kalyan Slow Local', freq: 'Every 10 mins', fare: '₹20' },
  { from: 'MSB', to: 'TBM', title: 'Chennai Beach → Tambaram', freq: 'Every 20 mins', fare: '₹15' },
  { from: 'NDLS', to: 'ALJN', title: 'New Delhi → Aligarh MEMU', freq: 'Daily Morning', fare: '₹35' },
];

const HomePage = () => {
  const navigate = useNavigate();
  const [from, setFrom] = useState('New Delhi (NDLS)');
  const [to, setTo] = useState('Varanasi Junction (BSB)');
  const [journeyDate, setJourneyDate] = useState(getTodayDateString());
  const [category, setCategory] = useState('All');

  const handleSwap = () => {
    setFrom(to);
    setTo(from);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (from.trim()) params.set('from', from.trim());
    if (to.trim()) params.set('to', to.trim());
    if (journeyDate) params.set('date', journeyDate);
    if (category && category !== 'All') params.set('category', category);
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden rail-gradient text-white">
        <div
          className="absolute inset-0 opacity-25 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1800&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-navy-950/75 via-navy-900/70 to-navy-950/90" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-semibold tracking-wide text-amber-300 mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              Express • Superfast • Vande Bharat • Local &amp; Suburban
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Your Journey, <span className="text-accent-400">Our Priority.</span>
            </h1>
            <p className="mt-3 text-lg sm:text-xl text-slate-200 max-w-2xl">
              Book train tickets easily with RailReserve. Search intercity expresses, check suburban
              local timetables, and manage e-tickets in one unified portal.
            </p>
          </div>

          {/* Search Booking Card */}
          <form
            onSubmit={handleSearch}
            className="mt-9 bg-white text-slate-900 rounded-2xl p-5 sm:p-6 shadow-2xl border border-slate-200"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-4">
                <StationAutocomplete
                  label="From Station"
                  value={from}
                  onChange={setFrom}
                  placeholder="Enter origin city or code"
                />
              </div>

              <div className="md:col-span-1 flex justify-center pb-0.5">
                <button
                  type="button"
                  onClick={handleSwap}
                  className="w-10 h-10 rounded-xl border border-slate-200 bg-slate-50 hover:bg-railway-50 hover:border-railway-300 text-railway-700 flex items-center justify-center transition"
                  title="Swap Origin and Destination"
                >
                  <ArrowLeftRight className="w-4 h-4" />
                </button>
              </div>

              <div className="md:col-span-4">
                <StationAutocomplete
                  label="To Station"
                  value={to}
                  onChange={setTo}
                  placeholder="Enter destination city or code"
                />
              </div>

              <div className="md:col-span-3">
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                  Journey Date
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-railway-600 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    value={journeyDate}
                    min={getTodayDateString()}
                    onChange={(e) => setJourneyDate(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-railway-500"
                  />
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 mr-1">
                  Category:
                </span>
                {TRAIN_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                      category === cat
                        ? 'bg-navy-900 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                className="px-7 py-3 rounded-xl bg-accent-500 hover:bg-accent-600 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 transition shrink-0"
              >
                <Search className="w-4 h-4" />
                Search Trains
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Featured Railway Services */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              to: '/search',
              title: 'Ticket Booking',
              desc: 'Express, Rajdhani & Chair Car',
              icon: Ticket,
              color: 'bg-blue-50 text-railway-600',
            },
            {
              to: '/local-trains',
              title: 'Local & Suburban',
              desc: 'EMU, MEMU & DEMU Timetables',
              icon: TrainFront,
              color: 'bg-orange-50 text-accent-600',
            },
            {
              to: '/pnr-status',
              title: 'PNR Status',
              desc: 'Check seat & coach details',
              icon: FileSearch,
              color: 'bg-emerald-50 text-emerald-600',
            },
            {
              to: '/live-status',
              title: 'Live Train Status',
              desc: 'Simulated running schedule',
              icon: Radio,
              color: 'bg-purple-50 text-purple-600',
            },
          ].map((svc) => {
            const Icon = svc.icon;
            return (
              <Link
                key={svc.to}
                to={svc.to}
                className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 card-shadow hover:-translate-y-0.5 hover:border-railway-300 transition flex items-start gap-3.5"
              >
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${svc.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900">{svc.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{svc.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Popular Train Routes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14">
        <div className="flex items-end justify-between mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-railway-600">
              High-Demand Corridors
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-1">
              Popular Train Routes
            </h2>
          </div>
          <Link to="/search" className="text-sm font-semibold text-railway-600 hover:underline inline-flex items-center gap-1">
            Explore all trains <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {POPULAR_ROUTES.map((route) => (
            <Link
              key={`${route.from}-${route.to}`}
              to={`/search?from=${route.from}&to=${route.to}&date=${journeyDate}`}
              className="bg-white border border-slate-200 rounded-2xl p-5 card-shadow hover:border-railway-400 transition group"
            >
              <div className="flex items-center justify-between text-xs font-bold text-railway-600 mb-3">
                <span className="px-2.5 py-1 rounded-full bg-railway-50">{route.train}</span>
                <span className="text-navy-900">{route.fare}+</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-lg font-extrabold text-navy-900">{route.from}</p>
                  <p className="text-xs text-slate-500">{route.fromName}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-accent-500 group-hover:translate-x-1 transition" />
                <div className="text-right">
                  <p className="text-lg font-extrabold text-navy-900">{route.to}</p>
                  <p className="text-xs text-slate-500">{route.toName}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Vande Bharat Express Spotlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14">
        <div className="bg-navy-900 text-white rounded-3xl overflow-hidden shadow-xl grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 relative min-h-[240px]">
            <TrainImage
              src="https://images.unsplash.com/photo-1592844002373-a55ecd7af140?auto=format&fit=crop&w=1200&q=80"
              alt="Vande Bharat Semi-High-Speed Train"
              trainType="Vande Bharat"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Zap className="w-4 h-4" /> Semi-High-Speed Flagship
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-2">
              Vande Bharat Express Experience
            </h2>
            <p className="text-slate-300 text-sm sm:text-base mt-3 leading-relaxed">
              Enjoy aerodynamic comfort, executive rotating chairs, GPS passenger info, and faster
              intercity connections across Delhi–Varanasi and Mumbai–Gandhinagar corridors.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-6 text-xs">
              <div className="bg-white/10 rounded-xl p-3">
                <p className="font-bold text-white">AC Chair Car (CC)</p>
                <p className="text-slate-300 mt-0.5">Ergonomic reclining seats</p>
              </div>
              <div className="bg-white/10 rounded-xl p-3">
                <p className="font-bold text-white">Executive (1A)</p>
                <p className="text-slate-300 mt-0.5">Premium 180° seating</p>
              </div>
              <div className="bg-white/10 rounded-xl p-3 col-span-2 sm:col-span-1">
                <p className="font-bold text-white">Instant E-Ticket</p>
                <p className="text-slate-300 mt-0.5">Atomic seat allocation</p>
              </div>
            </div>
            <div className="mt-6">
              <Link
                to="/search?category=Vande+Bharat"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent-500 hover:bg-accent-600 text-white text-sm font-bold transition"
              >
                Explore Vande Bharat Trains
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Local Train Routes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14">
        <div className="flex items-end justify-between mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-accent-600">
              Suburban &amp; Daily Commute
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-1">
              Popular Local Train Routes
            </h2>
          </div>
          <Link to="/local-trains" className="text-sm font-semibold text-railway-600 hover:underline inline-flex items-center gap-1">
            Open Local Timetable <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {LOCAL_ROUTES.map((lr) => (
            <Link
              key={lr.title}
              to={`/local-trains?from=${lr.from}&to=${lr.to}`}
              className="bg-white border border-slate-200 rounded-2xl p-5 card-shadow hover:border-accent-400 transition"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-accent-600 text-xs font-bold">
                  Suburban / MEMU
                </span>
                <span className="text-sm font-extrabold text-navy-900">{lr.fare}</span>
              </div>
              <h3 className="font-bold text-slate-900 text-sm">{lr.title}</h3>
              <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-railway-600" />
                {lr.freq}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Why Choose RailReserve & Booking Steps */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Why Choose */}
        <div className="bg-white border border-slate-200 rounded-3xl p-7 sm:p-8 card-shadow">
          <span className="text-xs font-bold uppercase tracking-wider text-railway-600">
            Built for Reliability
          </span>
          <h2 className="text-2xl font-extrabold text-navy-900 mt-1">Why Choose RailReserve?</h2>
          <div className="mt-6 space-y-4">
            {[
              {
                icon: ShieldCheck,
                title: 'Atomic Double-Booking Prevention',
                desc: 'MongoDB atomic seat allocation ensures confirmed berths are strictly reserved before ticket issuance.',
              },
              {
                icon: MapPin,
                title: 'Unified Intercity & Suburban Search',
                desc: 'Search Vande Bharat, Rajdhani, Express, MEMU, DEMU, and Local suburban trains from one platform.',
              },
              {
                icon: Armchair,
                title: 'Saved Passengers & Concession Preview',
                desc: 'Auto-fill saved co-travellers and view transparent fare breakdowns with GST and concession calculations.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-railway-50 text-railway-600 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{item.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Booking Steps */}
        <div className="bg-white border border-slate-200 rounded-3xl p-7 sm:p-8 card-shadow">
          <span className="text-xs font-bold uppercase tracking-wider text-accent-600">
            Simple 4-Step Flow
          </span>
          <h2 className="text-2xl font-extrabold text-navy-900 mt-1">How Booking Works</h2>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { step: '01', title: 'Search Route', desc: 'Pick origin, destination, date, and train category.' },
              { step: '02', title: 'Select Coach Class', desc: 'Compare 1A, 2A, 3A, SL, CC, 2S, or GN availability.' },
              { step: '03', title: 'Add Passengers', desc: 'Enter details or select from saved passengers.' },
              { step: '04', title: 'Instant E-Ticket', desc: 'Receive a unique PNR and printable electronic ticket.' },
            ].map((s) => (
              <div key={s.step} className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-xs font-extrabold text-accent-600">STEP {s.step}</span>
                <h3 className="font-bold text-slate-900 text-sm mt-1">{s.title}</h3>
                <p className="text-xs text-slate-500 mt-1">{s.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3 text-xs text-emerald-700 font-semibold">
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Instant PNR Generation
            </span>
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Printable E-Tickets
            </span>
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> One-Click Cancellation
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
