import { NavLink } from 'react-router-dom';
import { Home, Search, Train, FileSearch, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const MobileBottomNav = () => {
  const { isAuthenticated } = useAuth();

  const items = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/search', label: 'Book', icon: Search },
    { to: '/local-trains', label: 'Local', icon: Train },
    { to: '/pnr-status', label: 'PNR', icon: FileSearch },
    { to: isAuthenticated ? '/dashboard' : '/login', label: isAuthenticated ? 'Bookings' : 'Login', icon: User },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 px-2 py-1.5 shadow-[0_-4px_20px_rgba(11,29,58,0.08)]">
      <div className="grid grid-cols-5 gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1 rounded-xl text-[11px] font-medium transition ${
                  isActive ? 'text-railway-600 font-semibold bg-railway-50' : 'text-slate-500'
                }`
              }
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileBottomNav;
