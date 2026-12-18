import { Link } from 'react-router-dom';
import { TrainFront, ShieldAlert } from 'lucide-react';

const Footer = () => (
  <footer className="bg-navy-950 text-slate-300 mt-16 pb-20 lg:pb-8">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-9 h-9 rounded-xl bg-railway-600 flex items-center justify-center text-white">
              <TrainFront className="w-5 h-5" />
            </div>
            <span className="font-display font-extrabold text-xl text-white">
              Rail<span className="text-accent-400">Reserve</span>
            </span>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Connecting Journeys, Simplifying Travel. A full-stack MERN academic railway reservation,
            local timetable, and operations management portal.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-3">
            Passenger Services
          </h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/search" className="hover:text-white transition">Book Train Tickets</Link></li>
            <li><Link to="/local-trains" className="hover:text-white transition">Local &amp; Suburban Trains</Link></li>
            <li><Link to="/schedules" className="hover:text-white transition">Train Schedules</Link></li>
            <li><Link to="/pnr-status" className="hover:text-white transition">PNR Status Check</Link></li>
            <li><Link to="/live-status" className="hover:text-white transition">Live Train Status (Demo)</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-3">
            Train Categories
          </h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li>Vande Bharat Express</li>
            <li>Superfast &amp; Rajdhani</li>
            <li>Mail &amp; Express Trains</li>
            <li>MEMU, DEMU &amp; Passenger</li>
            <li>Mumbai &amp; Chennai Suburban Locals</li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-3">
            Academic Disclaimer
          </h4>
          <div className="bg-navy-900 border border-navy-700 rounded-xl p-3.5 text-xs text-slate-300 space-y-2">
            <div className="flex items-center gap-1.5 text-amber-300 font-semibold">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>Independent Academic Project</span>
            </div>
            <p className="leading-relaxed text-slate-400">
              RailReserve is not affiliated with Indian Railways or IRCTC. All train schedules,
              fares, live running telemetry, and PNR records are sample demonstration data.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-navy-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
        <p>&copy; {new Date().getFullYear()} RailReserve Academic MERN Project. Built for educational demonstration.</p>
        <div className="flex items-center gap-4">
          <Link to="/login" className="hover:text-white">Portal Login</Link>
          <Link to="/register" className="hover:text-white">Create Account</Link>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
