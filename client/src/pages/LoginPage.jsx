import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, LogIn, TrainFront } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = await login(email, password);
      toast.success(`Welcome back, ${data.user.name}!`);
      if (data.user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate(redirectTo, { replace: true });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to sign in. Check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-7 sm:p-8 card-shadow">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-10 h-10 rounded-xl rail-gradient text-white flex items-center justify-center">
            <TrainFront className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900">Sign In to RailReserve</h1>
            <p className="text-xs text-slate-500">Access bookings, e-tickets, and railway operations</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-railway-500"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Password
              </label>
              <Link to="/forgot-password" className="text-xs font-semibold text-railway-600 hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-railway-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-railway-600 hover:bg-railway-700 disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition"
          >
            <LogIn className="w-4 h-4" />
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {/* Academic Demo Credentials Helper */}
        <div className="mt-6 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Academic Demo Accounts (Click to Autofill)
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('aarav@railreserve.in', 'Customer@123')}
              className="px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-railway-400 text-left text-xs transition"
            >
              <span className="font-bold text-navy-900 block">Customer Demo</span>
              <span className="text-slate-500">aarav@railreserve.in</span>
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@railreserve.in', 'Admin@123')}
              className="px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-accent-400 text-left text-xs transition"
            >
              <span className="font-bold text-accent-600 block">Admin Demo</span>
              <span className="text-slate-500">admin@railreserve.in</span>
            </button>
          </div>
        </div>

        <p className="text-center text-sm text-slate-600 mt-6">
          New to RailReserve?{' '}
          <Link to="/register" className="font-bold text-railway-600 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
