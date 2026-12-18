import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  TrainFront,
  MapPin,
  Clock,
  Users,
  Ticket,
  BarChart3,
  Plus,
  Trash2,
  Search,
  ShieldCheck,
  Edit3,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import {
  CategoryBarChart,
  BookingSplitChart,
  DailyRevenueChart,
} from '../components/admin/AdminCharts';
import { TRAIN_CATEGORIES, formatCurrency, formatDate } from '../utils/trainHelpers';

const ADMIN_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'trains', label: 'Trains', icon: TrainFront },
  { id: 'stations', label: 'Stations', icon: MapPin },
  { id: 'schedules', label: 'Schedules', icon: Clock },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'bookings', label: 'Bookings', icon: Ticket },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
];

const AdminDashboardPage = () => {
  const [tab, setTab] = useState('overview');
  const [dashboard, setDashboard] = useState(null);
  const [trains, setTrains] = useState([]);
  const [stations, setStations] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reports, setReports] = useState(null);

  const [userSearch, setUserSearch] = useState('');
  const [pnrSearch, setPnrSearch] = useState('');

  // Train Add/Edit form
  const [editingTrainId, setEditingTrainId] = useState(null);
  const [trainForm, setTrainForm] = useState({
    trainNumber: '',
    trainName: '',
    trainType: 'Express',
    sourceCode: 'NDLS',
    destinationCode: 'BSB',
    departureTime: '08:00',
    arrivalTime: '16:00',
    baseFare: 650,
    frequency: '',
  });

  // Station Add/Edit form
  const [editingStationId, setEditingStationId] = useState(null);
  const [stationForm, setStationForm] = useState({
    stationName: '',
    stationCode: '',
    city: '',
    state: '',
    zone: 'IR',
    platforms: 4,
    isSuburban: false,
  });

  const loadOverview = async () => {
    try {
      const [dRes, rRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/reports'),
      ]);
      setDashboard(dRes.data);
      setReports(rRes.data);
    } catch {
      toast.error('Failed to load admin overview.');
    }
  };

  const loadTrains = async () => {
    try {
      const { data } = await api.get('/trains?status=all');
      setTrains(data.trains || []);
    } catch {
      toast.error('Failed to load trains.');
    }
  };

  const loadStations = async () => {
    try {
      const { data } = await api.get('/stations');
      setStations(data.stations || []);
    } catch {
      toast.error('Failed to load stations.');
    }
  };

  const loadSchedules = async () => {
    try {
      const { data } = await api.get('/admin/schedules');
      setSchedules(data.schedules || []);
    } catch {
      toast.error('Failed to load schedules.');
    }
  };

  const loadUsers = async (q = '') => {
    try {
      const { data } = await api.get(`/admin/users?q=${encodeURIComponent(q)}`);
      setUsers(data.users || []);
    } catch {
      toast.error('Failed to load users.');
    }
  };

  const loadBookings = async (pnr = '') => {
    try {
      const { data } = await api.get(`/admin/bookings?pnr=${encodeURIComponent(pnr)}`);
      setBookings(data.bookings || []);
    } catch {
      toast.error('Failed to load bookings.');
    }
  };

  useEffect(() => {
    loadOverview();
    loadTrains();
    loadStations();
    loadSchedules();
    loadUsers();
    loadBookings();
  }, []);

  // Train CRUD
  const handleSaveTrain = async (e) => {
    e.preventDefault();
    try {
      if (editingTrainId) {
        await api.put(`/trains/${editingTrainId}`, {
          trainName: trainForm.trainName,
          trainType: trainForm.trainType,
          departureTime: trainForm.departureTime,
          arrivalTime: trainForm.arrivalTime,
          baseFare: Number(trainForm.baseFare),
          frequency: trainForm.frequency,
        });
        toast.success('Train updated.');
      } else {
        await api.post('/trains', trainForm);
        toast.success('New train created.');
      }
      setEditingTrainId(null);
      setTrainForm({
        trainNumber: '',
        trainName: '',
        trainType: 'Express',
        sourceCode: 'NDLS',
        destinationCode: 'BSB',
        departureTime: '08:00',
        arrivalTime: '16:00',
        baseFare: 650,
        frequency: '',
      });
      loadTrains();
      loadOverview();
      loadSchedules();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Train operation failed.');
    }
  };

  const handleDeleteTrain = async (id) => {
    if (!window.confirm('Delete this train and its schedule?')) return;
    try {
      await api.delete(`/trains/${id}`);
      toast.success('Train deleted.');
      loadTrains();
      loadOverview();
      loadSchedules();
    } catch {
      toast.error('Failed to delete train.');
    }
  };

  // Station CRUD
  const handleSaveStation = async (e) => {
    e.preventDefault();
    try {
      if (editingStationId) {
        await api.put(`/stations/${editingStationId}`, stationForm);
        toast.success('Station updated.');
      } else {
        await api.post('/stations', stationForm);
        toast.success('Station added.');
      }
      setEditingStationId(null);
      setStationForm({
        stationName: '',
        stationCode: '',
        city: '',
        state: '',
        zone: 'IR',
        platforms: 4,
        isSuburban: false,
      });
      loadStations();
      loadOverview();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Station operation failed.');
    }
  };

  const handleDeleteStation = async (id) => {
    if (!window.confirm('Delete this station?')) return;
    try {
      await api.delete(`/stations/${id}`);
      toast.success('Station deleted.');
      loadStations();
    } catch {
      toast.error('Failed to delete station.');
    }
  };

  // Schedule live status toggle
  const handleToggleScheduleStatus = async (sch) => {
    const nextLabel = sch.liveStatus?.statusLabel === 'On Time' ? 'Delayed' : 'On Time';
    const nextDelay = nextLabel === 'Delayed' ? 15 : 0;
    try {
      await api.put(`/admin/schedules/${sch.train?._id}`, {
        liveStatus: {
          statusLabel: nextLabel,
          delayMinutes: nextDelay,
          statusMessage:
            nextLabel === 'Delayed'
              ? 'Demonstration Schedule: Delayed by 15 minutes (Admin updated).'
              : 'Demonstration Schedule: Running on time.',
        },
      });
      toast.success(`Schedule updated to ${nextLabel}`);
      loadSchedules();
    } catch {
      toast.error('Failed to update schedule.');
    }
  };

  // User status toggle
  const handleToggleUserStatus = async (u) => {
    const nextStatus = u.status === 'active' ? 'suspended' : 'active';
    try {
      await api.put(`/admin/users/${u._id}/status`, { status: nextStatus });
      toast.success(`User marked ${nextStatus}.`);
      loadUsers(userSearch);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update user status.');
    }
  };

  const stats = dashboard?.stats || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Admin Header */}
      <div className="rail-gradient text-white rounded-3xl p-6 sm:p-7 flex flex-wrap items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-accent-500 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">Railway Administration Portal</h1>
            <p className="text-xs sm:text-sm text-slate-200">
              Manage fleet trains, stations, schedules, user accounts, bookings, and reports.
            </p>
          </div>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="flex flex-wrap gap-2 bg-white border border-slate-200 rounded-2xl p-2 card-shadow">
        {ADMIN_TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition ${
                active
                  ? 'bg-navy-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB: OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'Registered Users', value: stats.totalUsers ?? 0, color: 'text-navy-900' },
              { label: 'Total Trains', value: stats.totalTrains ?? 0, color: 'text-railway-700' },
              { label: 'Total Bookings', value: stats.totalBookings ?? 0, color: 'text-navy-900' },
              { label: 'Confirmed', value: stats.confirmedBookings ?? 0, color: 'text-emerald-700' },
              { label: 'Cancelled', value: stats.cancelledBookings ?? 0, color: 'text-rose-600' },
              { label: 'Demo Revenue', value: formatCurrency(stats.totalRevenue), color: 'text-accent-600' },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-white border border-slate-200 rounded-2xl p-4 card-shadow">
                <p className="text-xs font-semibold text-slate-500">{kpi.label}</p>
                <p className={`text-2xl font-extrabold mt-1 ${kpi.color}`}>{kpi.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <CategoryBarChart data={dashboard?.trainsByCategory || []} />
            <BookingSplitChart
              confirmed={stats.confirmedBookings || 0}
              cancelled={stats.cancelledBookings || 0}
            />
          </div>

          <DailyRevenueChart daily={reports?.dailyBookings || []} />
        </div>
      )}

      {/* TAB: TRAIN MANAGEMENT */}
      {tab === 'trains' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveTrain}
            className="bg-white border border-slate-200 rounded-2xl p-6 card-shadow space-y-4"
          >
            <h2 className="font-extrabold text-navy-900 text-lg flex items-center gap-2">
              <Plus className="w-5 h-5 text-railway-600" />
              {editingTrainId ? 'Update Train Details' : 'Add New Train'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                required
                disabled={Boolean(editingTrainId)}
                placeholder="Train No (e.g. 12050)"
                value={trainForm.trainNumber}
                onChange={(e) => setTrainForm({ ...trainForm, trainNumber: e.target.value })}
                className="px-3 py-2 border border-slate-200 rounded-xl text-sm disabled:bg-slate-100"
              />
              <input
                type="text"
                required
                placeholder="Train Name"
                value={trainForm.trainName}
                onChange={(e) => setTrainForm({ ...trainForm, trainName: e.target.value })}
                className="px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
              <select
                value={trainForm.trainType}
                onChange={(e) => setTrainForm({ ...trainForm, trainType: e.target.value })}
                className="px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
              >
                {TRAIN_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="number"
                required
                min={5}
                placeholder="Base Fare (₹)"
                value={trainForm.baseFare}
                onChange={(e) => setTrainForm({ ...trainForm, baseFare: e.target.value })}
                className="px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />

              {!editingTrainId && (
                <>
                  <select
                    value={trainForm.sourceCode}
                    onChange={(e) => setTrainForm({ ...trainForm, sourceCode: e.target.value })}
                    className="px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                  >
                    {stations.map((s) => (
                      <option key={s._id} value={s.stationCode}>
                        From: {s.stationCode} ({s.stationName})
                      </option>
                    ))}
                  </select>
                  <select
                    value={trainForm.destinationCode}
                    onChange={(e) => setTrainForm({ ...trainForm, destinationCode: e.target.value })}
                    className="px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                  >
                    {stations.map((s) => (
                      <option key={s._id} value={s.stationCode}>
                        To: {s.stationCode} ({s.stationName})
                      </option>
                    ))}
                  </select>
                </>
              )}

              <input
                type="time"
                required
                value={trainForm.departureTime}
                onChange={(e) => setTrainForm({ ...trainForm, departureTime: e.target.value })}
                className="px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
              <input
                type="time"
                required
                value={trainForm.arrivalTime}
                onChange={(e) => setTrainForm({ ...trainForm, arrivalTime: e.target.value })}
                className="px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-railway-600 hover:bg-railway-700 text-white text-xs font-bold"
              >
                {editingTrainId ? 'Save Changes' : 'Add Train'}
              </button>
              {editingTrainId && (
                <button
                  type="button"
                  onClick={() => setEditingTrainId(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden card-shadow">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Train</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Route</th>
                    <th className="py-3 px-4">Timings</th>
                    <th className="py-3 px-4">Base Fare</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {trains.map((t) => (
                    <tr key={t._id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <span className="font-bold text-navy-900">#{t.trainNumber}</span>
                        <span className="block text-xs text-slate-600">{t.trainName}</span>
                      </td>
                      <td className="py-3 px-4 text-xs font-bold">{t.trainType}</td>
                      <td className="py-3 px-4 text-xs font-semibold">
                        {t.source?.stationCode} → {t.destination?.stationCode}
                      </td>
                      <td className="py-3 px-4 text-xs">
                        {t.departureTime} – {t.arrivalTime}
                      </td>
                      <td className="py-3 px-4 font-bold">{formatCurrency(t.baseFare)}</td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTrainId(t._id);
                            setTrainForm({
                              trainNumber: t.trainNumber,
                              trainName: t.trainName,
                              trainType: t.trainType,
                              sourceCode: t.source?.stationCode,
                              destinationCode: t.destination?.stationCode,
                              departureTime: t.departureTime,
                              arrivalTime: t.arrivalTime,
                              baseFare: t.baseFare,
                              frequency: t.frequency || '',
                            });
                          }}
                          className="p-1.5 rounded-lg text-railway-600 hover:bg-railway-50"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTrain(t._id)}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: STATION MANAGEMENT */}
      {tab === 'stations' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveStation}
            className="bg-white border border-slate-200 rounded-2xl p-6 card-shadow space-y-4"
          >
            <h2 className="font-extrabold text-navy-900 text-lg">
              {editingStationId ? 'Update Station' : 'Add Railway Station'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <input
                type="text"
                required
                placeholder="Code (e.g. LKO)"
                value={stationForm.stationCode}
                onChange={(e) => setStationForm({ ...stationForm, stationCode: e.target.value })}
                className="px-3 py-2 border border-slate-200 rounded-xl text-sm uppercase"
              />
              <input
                type="text"
                required
                placeholder="Station Name"
                value={stationForm.stationName}
                onChange={(e) => setStationForm({ ...stationForm, stationName: e.target.value })}
                className="px-3 py-2 border border-slate-200 rounded-xl text-sm sm:col-span-2"
              />
              <input
                type="text"
                required
                placeholder="City"
                value={stationForm.city}
                onChange={(e) => setStationForm({ ...stationForm, city: e.target.value })}
                className="px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
              <input
                type="text"
                required
                placeholder="State"
                value={stationForm.state}
                onChange={(e) => setStationForm({ ...stationForm, state: e.target.value })}
                className="px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 px-2">
                <input
                  type="checkbox"
                  checked={stationForm.isSuburban}
                  onChange={(e) => setStationForm({ ...stationForm, isSuburban: e.target.checked })}
                />
                Suburban
              </label>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-railway-600 hover:bg-railway-700 text-white text-xs font-bold"
              >
                {editingStationId ? 'Update Station' : 'Add Station'}
              </button>
              {editingStationId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingStationId(null);
                    setStationForm({
                      stationName: '',
                      stationCode: '',
                      city: '',
                      state: '',
                      zone: 'IR',
                      platforms: 4,
                      isSuburban: false,
                    });
                  }}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden card-shadow">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Code</th>
                    <th className="py-3 px-4">Station Name</th>
                    <th className="py-3 px-4">City / State</th>
                    <th className="py-3 px-4">Suburban</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stations.map((s) => (
                    <tr key={s._id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-extrabold text-navy-900">{s.stationCode}</td>
                      <td className="py-3 px-4 font-semibold">{s.stationName}</td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        {s.city}, {s.state}
                      </td>
                      <td className="py-3 px-4 text-xs">
                        {s.isSuburban ? 'Yes' : 'Mainline'}
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingStationId(s._id);
                            setStationForm({
                              stationName: s.stationName || '',
                              stationCode: s.stationCode || '',
                              city: s.city || '',
                              state: s.state || '',
                              zone: s.zone || 'IR',
                              platforms: s.platforms || 4,
                              isSuburban: Boolean(s.isSuburban),
                            });
                          }}
                          className="p-1.5 rounded-lg text-railway-600 hover:bg-railway-50"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteStation(s._id)}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: SCHEDULE MANAGEMENT */}
      {tab === 'schedules' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden card-shadow">
          <div className="p-5 border-b border-slate-100">
            <h2 className="font-extrabold text-navy-900 text-lg">Schedule &amp; Live Demo Controls</h2>
            <p className="text-xs text-slate-500">
              Toggle demonstration running status or inspect intermediate station counts.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Train</th>
                  <th className="py-3 px-4">Running Days</th>
                  <th className="py-3 px-4">Stops</th>
                  <th className="py-3 px-4">Demo Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {schedules.map((sch) => (
                  <tr key={sch._id}>
                    <td className="py-3 px-4">
                      <span className="font-bold text-navy-900">#{sch.trainNumber}</span>
                      <span className="block text-xs text-slate-500">{sch.train?.trainName}</span>
                    </td>
                    <td className="py-3 px-4 text-xs">{sch.runningDays?.join(', ')}</td>
                    <td className="py-3 px-4 text-xs">{sch.stops?.length || 0} stations</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          sch.liveStatus?.statusLabel === 'On Time'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {sch.liveStatus?.statusLabel}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggleScheduleStatus(sch)}
                        className="px-3 py-1.5 rounded-xl bg-railway-50 hover:bg-railway-100 text-railway-700 text-xs font-bold"
                      >
                        Toggle On Time / Delayed
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: USER MANAGEMENT */}
      {tab === 'users' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden card-shadow">
          <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-extrabold text-navy-900 text-lg">Registered Users</h2>
            <div className="relative w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => {
                  setUserSearch(e.target.value);
                  loadUsers(e.target.value);
                }}
                placeholder="Search name, email, mobile..."
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Mobile</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="py-3 px-4">
                      <span className="font-bold text-slate-900">{u.name}</span>
                      <span className="block text-xs text-slate-500">{u.email}</span>
                    </td>
                    <td className="py-3 px-4 text-xs">+91 {u.mobile}</td>
                    <td className="py-3 px-4 text-xs font-bold uppercase">{u.role}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          u.status === 'active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {u.role !== 'admin' && (
                        <button
                          type="button"
                          onClick={() => handleToggleUserStatus(u)}
                          className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold"
                        >
                          {u.status === 'active' ? 'Suspend' : 'Activate'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: BOOKING MANAGEMENT */}
      {tab === 'bookings' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden card-shadow">
          <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-extrabold text-navy-900 text-lg">All Reservations</h2>
            <div className="relative w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={pnrSearch}
                onChange={(e) => {
                  setPnrSearch(e.target.value);
                  loadBookings(e.target.value);
                }}
                placeholder="Search PNR or Booking ID..."
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">PNR / Booking ID</th>
                  <th className="py-3 px-4">Passenger / Customer</th>
                  <th className="py-3 px-4">Train &amp; Route</th>
                  <th className="py-3 px-4">Date &amp; Class</th>
                  <th className="py-3 px-4">Fare</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => (
                  <tr key={b._id}>
                    <td className="py-3 px-4">
                      <span className="font-extrabold text-navy-900">{b.pnr}</span>
                      <span className="block text-[11px] text-slate-400">{b.bookingId}</span>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <span className="font-bold text-slate-800">{b.userId?.name || 'User'}</span>
                      <span className="block text-slate-500">{b.passengers?.length} pax</span>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <span className="font-bold">#{b.trainSnapshot?.trainNumber}</span>
                      <span className="block text-slate-500">
                        {b.fromStation?.stationCode} → {b.toStation?.stationCode}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {formatDate(b.journeyDate)} • {b.coachClass}
                    </td>
                    <td className="py-3 px-4 font-bold">{formatCurrency(b.totalFare)}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          b.bookingStatus === 'CONFIRMED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {b.bookingStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: REPORTS */}
      {tab === 'reports' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 card-shadow">
              <h3 className="font-bold text-navy-900 text-sm mb-3">Popular Routes</h3>
              <div className="space-y-2.5">
                {reports?.popularRoutes?.map((r, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 text-xs"
                  >
                    <span className="font-bold text-navy-900">
                      {r._id.from} → {r._id.to}
                    </span>
                    <span className="text-slate-600">
                      {r.count} bookings • <strong>{formatCurrency(r.revenue)}</strong>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 card-shadow">
              <h3 className="font-bold text-navy-900 text-sm mb-3">Monthly Booking Summary</h3>
              <div className="space-y-2.5">
                {reports?.monthlyBookings?.map((m) => (
                  <div
                    key={m._id}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 text-xs"
                  >
                    <span className="font-bold text-navy-900">{m._id}</span>
                    <span>
                      Total: {m.bookings} (CNF {m.confirmed} / CAN {m.cancelled}) •{' '}
                      <strong className="text-emerald-700">{formatCurrency(m.revenue)}</strong>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 card-shadow">
            <h3 className="font-bold text-navy-900 text-sm mb-4">Train Capacity &amp; Utilization</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-slate-400 uppercase border-b border-slate-200">
                  <tr>
                    <th className="py-2 pr-3">Train</th>
                    <th className="py-2 pr-3">Category</th>
                    <th className="py-2 pr-3">Booked / Total</th>
                    <th className="py-2">Occupancy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reports?.trainUtilization?.map((u) => (
                    <tr key={u.trainNumber}>
                      <td className="py-2.5 pr-3 font-bold text-slate-900">
                        #{u.trainNumber} {u.trainName}
                      </td>
                      <td className="py-2.5 pr-3">{u.trainType}</td>
                      <td className="py-2.5 pr-3">
                        {u.bookedSeats} / {u.totalSeats}
                      </td>
                      <td className="py-2.5 w-40">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-railway-600"
                              style={{ width: `${Math.min(100, u.occupancyRate)}%` }}
                            />
                          </div>
                          <span className="font-bold">{u.occupancyRate}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardPage;
