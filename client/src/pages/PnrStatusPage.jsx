import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  FileSearch,
  Search,
  CheckCircle2,
  XCircle,
  TrainFront,
  Calendar,
  AlertCircle,
  ArrowRight,
  Info,
} from 'lucide-react';
import api from '../services/api';
import SkeletonCard from '../components/SkeletonCard';
import { COACH_CLASS_NAMES, formatCurrency, formatDate } from '../utils/trainHelpers';

const DEMO_PNRS = ['4521897630', '8934120567', '6120943811'];

const PnrStatusPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPnr = searchParams.get('pnr') || '';

  const [pnrInput, setPnrInput] = useState(initialPnr);
  const [pnrDetails, setPnrDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const lookupPnr = async (pnrToCheck) => {
    const cleaned = pnrToCheck.trim();
    if (!cleaned) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const { data } = await api.get(`/bookings/pnr/${encodeURIComponent(cleaned)}`);
      setPnrDetails(data.pnrDetails);
    } catch (error) {
      setPnrDetails(null);
      setErrorMsg(
        error.response?.data?.message ||
          `No reservation found for PNR ${cleaned}. Try demo PNRs 4521897630 or 8934120567.`
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialPnr) {
      setPnrInput(initialPnr);
      lookupPnr(initialPnr);
    }
  }, [initialPnr]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = pnrInput.trim();
    if (!cleaned) return;
    setSearchParams({ pnr: cleaned });
    lookupPnr(cleaned);
  };

  const handleQuickPnr = (code) => {
    setPnrInput(code);
    setSearchParams({ pnr: code });
    lookupPnr(code);
  };

  const isConfirmed = pnrDetails?.bookingStatus === 'CONFIRMED';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="rail-gradient text-white rounded-3xl p-6 sm:p-8 shadow-lg">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-bold">
              <FileSearch className="w-3.5 h-3.5" /> 10-Digit PNR Enquiry
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold mt-2">Check PNR Status</h1>
            <p className="text-slate-200 text-sm sm:text-base mt-1 max-w-xl">
              Enter your 10-digit RailReserve PNR number to view live passenger berth allocation,
              coach details, and booking status.
            </p>
          </div>

          <div className="bg-amber-400/15 border border-amber-300/30 rounded-2xl p-3.5 max-w-xs text-xs text-amber-100 flex items-start gap-2">
            <Info className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
            <span>
              <strong>Academic Demo:</strong> Sample PNRs and newly booked PNRs from this portal
              are stored in MongoDB for instant verification.
            </span>
          </div>
        </div>

        {/* Search Form */}
        <form onSubmit={handleSubmit} className="mt-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <FileSearch className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={pnrInput}
              onChange={(e) => setPnrInput(e.target.value)}
              maxLength={12}
              placeholder="Enter 10-digit PNR (e.g. 4521897630)"
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-white text-slate-900 text-sm font-semibold placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-accent-400"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !pnrInput.trim()}
            className="px-6 py-3 rounded-xl bg-accent-500 hover:bg-accent-600 disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg transition shrink-0"
          >
            <Search className="w-4 h-4" />
            {loading ? 'Checking...' : 'Get PNR Status'}
          </button>
        </form>

        {/* Quick Demo Chips */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-300 font-medium">Sample PNRs:</span>
          {DEMO_PNRS.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => handleQuickPnr(code)}
              className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white font-semibold transition"
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      {/* Loading */}
      {loading && <SkeletonCard />}

      {/* Error */}
      {!loading && errorMsg && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 flex items-start gap-3 text-rose-800">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
          <div>
            <h2 className="font-bold text-sm">PNR Record Not Found</h2>
            <p className="text-xs mt-1">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Results */}
      {!loading && pnrDetails && (
        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden card-shadow">
          {/* Status Top Bar */}
          <div className="p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4 bg-slate-50/70">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                PNR Enquiry Result
              </span>
              <div className="flex flex-wrap items-center gap-3 mt-1">
                <h2 className="text-2xl font-extrabold text-navy-900 tracking-wider">
                  {pnrDetails.pnr}
                </h2>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 ${
                    isConfirmed
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {isConfirmed ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5" />
                  )}
                  {pnrDetails.bookingStatus}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Booking ID: <strong>{pnrDetails.bookingId}</strong> • Payment:{' '}
                <strong>{pnrDetails.paymentStatus}</strong>
              </p>
            </div>

            <div className="text-left sm:text-right">
              <p className="text-xs text-slate-400 font-semibold uppercase">Total Fare</p>
              <p className="text-xl font-extrabold text-navy-900">
                {formatCurrency(pnrDetails.totalFare)}
              </p>
              {!isConfirmed && pnrDetails.refundAmount > 0 && (
                <p className="text-xs text-rose-600 font-semibold">
                  Refund: {formatCurrency(pnrDetails.refundAmount)}
                </p>
              )}
            </div>
          </div>

          {/* Train & Journey Strip */}
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center border border-slate-200 rounded-2xl p-5">
              <div className="md:col-span-5 space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-railway-600">
                  <TrainFront className="w-4 h-4" />
                  #{pnrDetails.train?.trainNumber} • {pnrDetails.train?.trainType}
                </div>
                <h3 className="text-lg font-extrabold text-navy-900">
                  {pnrDetails.train?.trainName}
                </h3>
                <p className="text-xs text-slate-500 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-railway-600" />
                  Journey Date: <strong>{formatDate(pnrDetails.journeyDate)}</strong> •{' '}
                  {COACH_CLASS_NAMES[pnrDetails.coachClass] || pnrDetails.coachClass}
                </p>
              </div>

              <div className="md:col-span-7 grid grid-cols-3 items-center text-center bg-slate-50 rounded-xl p-3.5">
                <div className="text-left">
                  <p className="text-[11px] font-bold text-slate-400">BOARDING</p>
                  <p className="text-base font-extrabold text-navy-900">
                    {pnrDetails.fromStation?.stationCode}
                  </p>
                  <p className="text-xs text-slate-600 truncate">
                    {pnrDetails.fromStation?.stationName}
                  </p>
                  <p className="text-xs font-bold text-railway-700 mt-0.5">
                    {pnrDetails.train?.departureTime}
                  </p>
                </div>

                <div className="flex flex-col items-center">
                  <span className="text-[11px] font-semibold text-slate-500">
                    {pnrDetails.train?.durationText}
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400 my-1" />
                </div>

                <div className="text-right">
                  <p className="text-[11px] font-bold text-slate-400">DESTINATION</p>
                  <p className="text-base font-extrabold text-navy-900">
                    {pnrDetails.toStation?.stationCode}
                  </p>
                  <p className="text-xs text-slate-600 truncate">
                    {pnrDetails.toStation?.stationName}
                  </p>
                  <p className="text-xs font-bold text-railway-700 mt-0.5">
                    {pnrDetails.train?.arrivalTime}
                  </p>
                </div>
              </div>
            </div>

            {/* Passenger Status Table */}
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
                Passenger Current Status
              </h3>
              <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">#</th>
                      <th className="py-3 px-4">Passenger</th>
                      <th className="py-3 px-4">Age / Gender</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Coach / Seat</th>
                      <th className="py-3 px-4">Berth</th>
                      <th className="py-3 px-4">Current Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pnrDetails.passengers?.map((pax, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="py-3 px-4 text-slate-500 font-semibold">{idx + 1}</td>
                        <td className="py-3 px-4 font-bold text-slate-900">{pax.fullName}</td>
                        <td className="py-3 px-4 text-slate-600">
                          {pax.age} / {pax.gender}
                        </td>
                        <td className="py-3 px-4 text-slate-600">{pax.passengerCategory}</td>
                        <td className="py-3 px-4 font-extrabold text-navy-900">
                          {pax.seatNumber || pax.coachCode || '—'}
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-700">
                          {pax.berthType || '—'}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              pax.status === 'CNF'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-rose-100 text-rose-700'
                            }`}
                          >
                            {pax.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Link
                to={`/live-status?train=${pnrDetails.train?.trainNumber}`}
                className="text-sm font-semibold text-railway-600 hover:underline inline-flex items-center gap-1"
              >
                Check Live Demo Status for Train #{pnrDetails.train?.trainNumber}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/search"
                className="px-4 py-2 rounded-xl bg-railway-600 hover:bg-railway-700 text-white text-xs font-bold transition"
              >
                Book Another Ticket
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PnrStatusPage;
