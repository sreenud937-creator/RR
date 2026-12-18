import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Ticket,
  CalendarClock,
  History,
  XCircle,
  Users,
  Bell,
  Settings,
  User,
  Eye,
  FileSearch,
  Trash2,
  Plus,
  CheckCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import SkeletonCard from '../components/SkeletonCard';
import EmptyState from '../components/EmptyState';
import { formatCurrency, formatDate } from '../utils/trainHelpers';

const TABS = [
  { id: 'upcoming', label: 'Upcoming Journeys', icon: CalendarClock },
  { id: 'all', label: 'My Bookings', icon: Ticket },
  { id: 'history', label: 'Booking History', icon: History },
  { id: 'cancelled', label: 'Cancelled Tickets', icon: XCircle },
  { id: 'passengers', label: 'Saved Passengers', icon: Users },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'settings', label: 'Profile & Settings', icon: Settings },
];

const CustomerDashboardPage = () => {
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('upcoming');
  const [bookings, setBookings] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Saved passenger form
  const [spForm, setSpForm] = useState({
    fullName: '',
    age: '',
    gender: 'Male',
    passengerCategory: 'Adult',
  });

  // Profile & password forms
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    mobile: user?.mobile || '',
  });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [bRes, nRes] = await Promise.all([
        api.get('/bookings/my-bookings'),
        api.get('/notifications'),
      ]);
      setBookings(bRes.data.bookings || []);
      setNotifications(nRes.data.notifications || []);
    } catch {
      toast.error('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  useEffect(() => {
    if (user) {
      setProfileForm({ name: user.name || '', mobile: user.mobile || '' });
    }
  }, [user]);

  const upcomingBookings = useMemo(() => {
    const nowStart = new Date();
    nowStart.setHours(0, 0, 0, 0);
    return bookings.filter(
      (b) => b.bookingStatus === 'CONFIRMED' && new Date(b.journeyDate) >= nowStart
    );
  }, [bookings]);

  const pastBookings = useMemo(() => {
    const nowStart = new Date();
    nowStart.setHours(0, 0, 0, 0);
    return bookings.filter(
      (b) => b.bookingStatus === 'CONFIRMED' && new Date(b.journeyDate) < nowStart
    );
  }, [bookings]);

  const cancelledBookings = useMemo(
    () => bookings.filter((b) => b.bookingStatus === 'CANCELLED'),
    [bookings]
  );

  const unreadNotifications = notifications.filter((n) => !n.isRead).length;

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Cancel this booking and release seats?')) return;
    try {
      await api.put(`/bookings/${bookingId}/cancel`, { reason: 'Cancelled from Customer Dashboard' });
      toast.success('Booking cancelled and refund initiated.');
      loadDashboardData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to cancel booking.');
    }
  };

  const handleAddSavedPassenger = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/saved-passengers', spForm);
      toast.success('Passenger saved!');
      setSpForm({ fullName: '', age: '', gender: 'Male', passengerCategory: 'Adult' });
      await refreshProfile();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not save passenger.');
    }
  };

  const handleRemoveSavedPassenger = async (id) => {
    try {
      await api.delete(`/auth/saved-passengers/${id}`);
      toast.success('Saved passenger removed.');
      await refreshProfile();
    } catch {
      toast.error('Failed to remove passenger.');
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/profile', profileForm);
      toast.success('Profile updated.');
      await refreshProfile();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile.');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/change-password', pwForm);
      toast.success('Password changed successfully.');
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password.');
    }
  };

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      toast.error('Could not update notifications.');
    }
  };

  const markOneRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    } catch {
      // ignore
    }
  };

  const renderBookingList = (list, emptyTitle, emptyDesc) => {
    if (loading) return <SkeletonCard />;
    if (list.length === 0) {
      return (
        <EmptyState
          title={emptyTitle}
          description={emptyDesc}
          actionLabel="Search & Book Trains"
          onAction={() => navigate('/search')}
        />
      );
    }

    return (
      <div className="space-y-4">
        {list.map((b) => {
          const isConf = b.bookingStatus === 'CONFIRMED';
          return (
            <div
              key={b._id}
              className="bg-white border border-slate-200 rounded-2xl p-5 card-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-navy-900 text-white text-xs font-bold">
                    PNR: {b.pnr}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      isConf ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {b.bookingStatus}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">{b.bookingId}</span>
                </div>

                <h3 className="text-base font-bold text-slate-900">
                  #{b.trainSnapshot?.trainNumber} {b.trainSnapshot?.trainName}
                </h3>
                <p className="text-xs text-slate-600">
                  <strong>{b.fromStation?.stationCode}</strong> →{' '}
                  <strong>{b.toStation?.stationCode}</strong> • Journey:{' '}
                  <strong>{formatDate(b.journeyDate)}</strong> • Class: <strong>{b.coachClass}</strong>{' '}
                  • Pax: <strong>{b.passengers?.length}</strong>
                </p>
                <p className="text-xs text-slate-500">
                  Seats: <span className="font-semibold text-navy-900">{b.seatNumbers?.join(', ')}</span>
                  {!isConf && b.refundAmount > 0 && (
                    <span className="ml-3 text-rose-600 font-semibold">
                      Refund: {formatCurrency(b.refundAmount)} ({b.paymentStatus})
                    </span>
                  )}
                </p>
              </div>

              <div className="flex flex-wrap sm:flex-col items-end justify-between gap-2 shrink-0">
                <p className="text-lg font-extrabold text-navy-900">{formatCurrency(b.totalFare)}</p>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/tickets/${b._id}`}
                    className="px-3 py-1.5 rounded-xl bg-railway-600 hover:bg-railway-700 text-white text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" /> View Ticket
                  </Link>
                  <Link
                    to={`/pnr-status?pnr=${b.pnr}`}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <FileSearch className="w-3.5 h-3.5" /> PNR
                  </Link>
                  {isConf && (
                    <button
                      type="button"
                      onClick={() => handleCancelBooking(b._id)}
                      className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Profile Summary Header */}
      <div className="rail-gradient text-white rounded-3xl p-6 sm:p-7 flex flex-wrap items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center text-2xl font-extrabold">
            {user?.name?.charAt(0)?.toUpperCase() || <User />}
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">{user?.name}</h1>
            <p className="text-xs sm:text-sm text-slate-200">
              {user?.email} • +91 {user?.mobile}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-white/10 rounded-xl px-4 py-2">
            <p className="text-lg font-extrabold">{upcomingBookings.length}</p>
            <p className="text-[11px] text-slate-200">Upcoming</p>
          </div>
          <div className="bg-white/10 rounded-xl px-4 py-2">
            <p className="text-lg font-extrabold">{bookings.length}</p>
            <p className="text-[11px] text-slate-200">Total Trips</p>
          </div>
          <div className="bg-white/10 rounded-xl px-4 py-2">
            <p className="text-lg font-extrabold">{unreadNotifications}</p>
            <p className="text-[11px] text-slate-200">Alerts</p>
          </div>
        </div>
      </div>

      {/* Navigation Tabs + Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-3">
          <div className="bg-white border border-slate-200 rounded-2xl p-2.5 card-shadow space-y-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                    active
                      ? 'bg-railway-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    {tab.label}
                  </span>
                  {tab.id === 'notifications' && unreadNotifications > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        active ? 'bg-white text-railway-700' : 'bg-accent-500 text-white'
                      }`}
                    >
                      {unreadNotifications}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        <div className="lg:col-span-9">
          {activeTab === 'upcoming' &&
            renderBookingList(
              upcomingBookings,
              'No upcoming journeys',
              'You do not have any upcoming confirmed train trips yet.'
            )}

          {activeTab === 'all' &&
            renderBookingList(
              bookings,
              'No bookings yet',
              'Your confirmed and cancelled reservations will appear here.'
            )}

          {activeTab === 'history' &&
            renderBookingList(
              pastBookings,
              'No completed trip history',
              'Past completed journeys will be archived here.'
            )}

          {activeTab === 'cancelled' &&
            renderBookingList(
              cancelledBookings,
              'No cancelled tickets',
              'Any cancelled reservations and refund statuses will show here.'
            )}

          {activeTab === 'passengers' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddSavedPassenger}
                className="bg-white border border-slate-200 rounded-2xl p-5 card-shadow space-y-4"
              >
                <h2 className="font-extrabold text-navy-900 text-lg">Add Saved Passenger</h2>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    value={spForm.fullName}
                    onChange={(e) => setSpForm({ ...spForm, fullName: e.target.value })}
                    className="px-3 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                  <input
                    type="number"
                    required
                    min={1}
                    max={120}
                    placeholder="Age"
                    value={spForm.age}
                    onChange={(e) => setSpForm({ ...spForm, age: e.target.value })}
                    className="px-3 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                  <select
                    value={spForm.gender}
                    onChange={(e) => setSpForm({ ...spForm, gender: e.target.value })}
                    className="px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                  <select
                    value={spForm.passengerCategory}
                    onChange={(e) => setSpForm({ ...spForm, passengerCategory: e.target.value })}
                    className="px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                  >
                    <option value="Adult">Adult</option>
                    <option value="Child">Child</option>
                    <option value="Senior Citizen">Senior Citizen</option>
                    <option value="Student">Student</option>
                    <option value="Divyangjan">Divyangjan</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-railway-600 hover:bg-railway-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Save Passenger
                </button>
              </form>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 card-shadow">
                <h3 className="font-bold text-slate-900 mb-3">Saved Travellers Master List</h3>
                {user?.savedPassengers?.length ? (
                  <div className="divide-y divide-slate-100">
                    {user.savedPassengers.map((sp) => (
                      <div key={sp._id} className="py-3 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-slate-900 text-sm">{sp.fullName}</p>
                          <p className="text-xs text-slate-500">
                            {sp.age} yrs • {sp.gender} • {sp.passengerCategory}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveSavedPassenger(sp._id)}
                          className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">No saved passengers added yet.</p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 card-shadow space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-extrabold text-navy-900 text-lg">Notifications</h2>
                {unreadNotifications > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-xs font-bold text-railway-600 hover:underline inline-flex items-center gap-1"
                  >
                    <CheckCheck className="w-4 h-4" /> Mark all read
                  </button>
                )}
              </div>
              {notifications.length === 0 ? (
                <p className="text-sm text-slate-500">No notifications yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {notifications.map((n) => (
                    <div
                      key={n._id}
                      onClick={() => !n.isRead && markOneRead(n._id)}
                      className={`p-4 rounded-xl border cursor-pointer transition ${
                        n.isRead
                          ? 'bg-slate-50 border-slate-100'
                          : 'bg-railway-50/70 border-railway-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-bold text-sm text-slate-900">{n.title}</h3>
                        <span className="text-[11px] text-slate-400">{formatDate(n.createdAt)}</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{n.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <form
                onSubmit={handleUpdateProfile}
                className="bg-white border border-slate-200 rounded-2xl p-5 card-shadow space-y-4"
              >
                <h2 className="font-extrabold text-navy-900 text-lg">Profile Information</h2>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Mobile Number</label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={profileForm.mobile}
                    onChange={(e) => setProfileForm({ ...profileForm, mobile: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-railway-600 hover:bg-railway-700 text-white text-xs font-bold"
                >
                  Save Profile
                </button>
              </form>

              <form
                onSubmit={handleChangePassword}
                className="bg-white border border-slate-200 rounded-2xl p-5 card-shadow space-y-4"
              >
                <h2 className="font-extrabold text-navy-900 text-lg">Change Password</h2>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    Current Password
                  </label>
                  <input
                    type="password"
                    required
                    value={pwForm.currentPassword}
                    onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={pwForm.newPassword}
                    onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold"
                >
                  Update Password
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboardPage;
