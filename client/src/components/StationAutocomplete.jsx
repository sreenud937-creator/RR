import { useEffect, useRef, useState } from 'react';
import { MapPin } from 'lucide-react';
import api from '../services/api';

const StationAutocomplete = ({
  label,
  value,
  onChange,
  placeholder = 'City or station code (e.g. NDLS)',
  suburbanOnly = false,
}) => {
  const [stations, setStations] = useState([]);
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams();
        if (value && value.trim()) params.append('q', value.trim());
        if (suburbanOnly) params.append('suburban', 'true');
        const { data } = await api.get(`/stations?${params.toString()}`);
        if (active && data?.stations) {
          setStations(data.stations.slice(0, 8));
        }
      } catch {
        if (active) setStations([]);
      }
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [value, suburbanOnly]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      {label && (
        <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        <MapPin className="w-4 h-4 text-railway-600 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={value}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          placeholder={placeholder}
          className="w-full pl-10 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-railway-500 focus:border-railway-500 transition"
        />
      </div>

      {open && stations.length > 0 && (
        <ul className="absolute z-40 mt-1.5 w-full bg-white border border-slate-200 rounded-xl shadow-xl max-h-60 overflow-y-auto divide-y divide-slate-100">
          {stations.map((st) => (
            <li key={st._id}>
              <button
                type="button"
                onClick={() => {
                  onChange(`${st.stationName} (${st.stationCode})`);
                  setOpen(false);
                }}
                className="w-full text-left px-3.5 py-2.5 hover:bg-railway-50 flex items-center justify-between gap-2 transition"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{st.stationName}</p>
                  <p className="text-xs text-slate-500">
                    {st.city}, {st.state}
                  </p>
                </div>
                <span className="px-2 py-0.5 text-xs font-bold bg-navy-900 text-white rounded-md shrink-0">
                  {st.stationCode}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default StationAutocomplete;
