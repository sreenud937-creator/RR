import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Printer,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  TrainFront,
  QrCode,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import SkeletonCard from '../components/SkeletonCard';
import { COACH_CLASS_NAMES, formatCurrency, formatDate } from '../utils/trainHelpers';

const TicketViewPage = () => {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const loadBooking = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/bookings/${id}`);
      setBooking(data.booking);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to load electronic ticket.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooking();
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this ticket and release allocated seats?')) {
      return;
    }
    setCancelling(true);
    try {
      const { data } = await api.put(`/bookings/${booking._id}/cancel`, {
        reason: 'Cancelled from E-Ticket view',
      });
      setBooking(data.booking);
      toast.success('Ticket cancelled and seats released.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Cancellation failed.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10">
        <SkeletonCard />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Ticket not found</h1>
        <Link to="/dashboard" className="mt-4 inline-block text-railway-600 font-semibold hover:underline">
          Go to My Bookings
        </Link>
      </div>
    );
  }

  const isConfirmed = booking.bookingStatus === 'CONFIRMED';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-navy-900"
        >
          <ArrowLeft className="w-4 h-4" /> Back to My Bookings
        </Link>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
          >
            <Printer className="w-4 h-4" /> Print / Save PDF E-Ticket
          </button>
          {isConfirmed && (
            <button
              type="button"
              disabled={cancelling}
              onClick={handleCancel}
              className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition"
            >
              {cancelling ? 'Cancelling...' : 'Cancel Ticket'}
            </button>
          )}
        </div>
      </div>

      {/* Printable Electronic Ticket */}
      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden card-shadow print-container">
        {/* Ticket Top Banner */}
        <div className="rail-gradient text-white p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center">
              <TrainFront className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold">RailReserve Electronic Reservation Slip</h1>
              <p className="text-xs text-slate-300">
                Academic Demonstration E-Ticket • Not affiliated with IRCTC / Indian Railways
              </p>
            </div>
          </div>

          <div
            className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 ${
              isConfirmed
                ? 'bg-emerald-500 text-white'
                : 'bg-rose-500 text-white'
            }`}
          >
            {isConfirmed ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
            {booking.bookingStatus}
          </div>
        </div>

        {/* PNR & Booking Metadata */}
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <div>
              <span className="text-[11px] uppercase font-bold text-slate-400">PNR Number</span>
              <p className="text-lg font-extrabold text-navy-900 tracking-wider">{booking.pnr}</p>
            </div>
            <div>
              <span className="text-[11px] uppercase font-bold text-slate-400">Booking ID</span>
              <p className="text-sm font-bold text-slate-800">{booking.bookingId}</p>
            </div>
            <div>
              <span className="text-[11px] uppercase font-bold text-slate-400">Journey Date</span>
              <p className="text-sm font-bold text-slate-800">{formatDate(booking.journeyDate)}</p>
            </div>
            <div>
              <span className="text-[11px] uppercase font-bold text-slate-400">Coach Class</span>
              <p className="text-sm font-bold text-railway-700">
                {COACH_CLASS_NAMES[booking.coachClass] || booking.coachClass}
              </p>
            </div>
          </div>

          {/* Train & Stations */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center border border-slate-200 rounded-2xl p-5">
            <div className="md:col-span-5">
              <span className="text-xs font-bold text-railway-600">
                #{booking.trainSnapshot?.trainNumber} • {booking.trainSnapshot?.trainType}
              </span>
              <h2 className="text-lg font-extrabold text-navy-900 mt-0.5">
                {booking.trainSnapshot?.trainName}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Duration: {booking.trainSnapshot?.durationText}
              </p>
            </div>

            <div className="md:col-span-7 grid grid-cols-3 items-center text-center bg-slate-50 rounded-xl p-3">
              <div className="text-left">
                <p className="text-xs font-bold text-slate-400">FROM</p>
                <p className="text-base font-extrabold text-navy-900">
                  {booking.fromStation?.stationCode}
                </p>
                <p className="text-xs text-slate-600">{booking.fromStation?.stationName}</p>
                <p className="text-xs font-bold text-railway-700 mt-0.5">
                  {booking.trainSnapshot?.departureTime}
                </p>
              </div>
              <div className="text-xs font-semibold text-slate-400">→</div>
              <div className="text-right">
                <p className="text-xs font-bold text-slate-400">TO</p>
                <p className="text-base font-extrabold text-navy-900">
                  {booking.toStation?.stationCode}
                </p>
                <p className="text-xs text-slate-600">{booking.toStation?.stationName}</p>
                <p className="text-xs font-bold text-railway-700 mt-0.5">
                  {booking.trainSnapshot?.arrivalTime}
                </p>
              </div>
            </div>
          </div>

          {/* Passengers Table */}
          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 mb-3">
              Passenger &amp; Seat Allocation Details
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">#</th>
                    <th className="py-3 px-4">Passenger Name</th>
                    <th className="py-3 px-4">Age / Gender</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Coach / Seat</th>
                    <th className="py-3 px-4">Berth</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {booking.passengers?.map((pax, idx) => (
                    <tr key={idx}>
                      <td className="py-3 px-4 font-semibold text-slate-500">{idx + 1}</td>
                      <td className="py-3 px-4 font-bold text-slate-900">{pax.fullName}</td>
                      <td className="py-3 px-4 text-slate-600">
                        {pax.age} / {pax.gender}
                      </td>
                      <td className="py-3 px-4 text-slate-600">{pax.passengerCategory}</td>
                      <td className="py-3 px-4 font-extrabold text-navy-900">
                        {pax.seatNumber || 'Allocated'}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-700">{pax.berthType}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-bold ${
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

          {/* Fare & QR Footer */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center pt-4 border-t border-slate-200">
            <div className="sm:col-span-8 space-y-1 text-xs text-slate-600">
              <p className="text-sm font-extrabold text-navy-900">
                Total Fare Paid: {formatCurrency(booking.totalFare)}{' '}
                <span className="text-xs font-semibold text-slate-500">
                  ({booking.paymentStatus})
                </span>
              </p>
              {booking.bookingStatus === 'CANCELLED' && (
                <p className="text-rose-600 font-semibold">
                  Cancelled on {formatDate(booking.cancelledAt)} • Demonstration Refund:{' '}
                  {formatCurrency(booking.refundAmount)}
                </p>
              )}
              <p className="text-slate-400">
                Base: {formatCurrency(booking.fareBreakdown?.baseFare)} | Fee:{' '}
                {formatCurrency(booking.fareBreakdown?.reservationAndSuperfastFee)} | GST:{' '}
                {formatCurrency(booking.fareBreakdown?.gstAmount)} | Portal Fee:{' '}
                {formatCurrency(booking.fareBreakdown?.convenienceFee)}
              </p>
            </div>

            <div className="sm:col-span-4 flex items-center sm:justify-end gap-3">
              <div className="p-2.5 border border-slate-200 rounded-xl bg-slate-50 text-navy-900">
                <QrCode className="w-12 h-12" />
              </div>
              <div className="text-[11px] text-slate-500">
                <p className="font-bold text-slate-700">E-Ticket Verified</p>
                <p>PNR {booking.pnr}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketViewPage;
