import { useState } from 'react';
import { CATEGORY_STYLES } from '../utils/trainHelpers';

/**
 * Renders train photograph with an automatic SVG railway illustration fallback
 * if offline or if an external image fails to load.
 */
const TrainImage = ({ src, alt, trainType = 'Express', className = 'w-full h-44 object-cover' }) => {
  const [failed, setFailed] = useState(!src);
  const style = CATEGORY_STYLES[trainType] || CATEGORY_STYLES.Express;

  if (failed) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br ${style.bgGrad} flex items-center justify-center ${className}`}
        role="img"
        aria-label={alt || `${trainType} train illustration`}
      >
        <svg viewBox="0 0 360 140" className="w-full h-full opacity-90" fill="none">
          <path d="M0 118 H360" stroke="#94A3B8" strokeWidth="3" strokeDasharray="8 6" />
          <path d="M0 124 H360" stroke="#475569" strokeWidth="2" />
          <g transform="translate(36, 32)">
            <rect x="0" y="14" width="230" height="62" rx="12" fill="#F8FAFC" />
            <path d="M210 14 H255 C274 14 288 30 292 52 L295 76 H210 V14 Z" fill="#F8FAFC" />
            <rect x="0" y="48" width="293" height="10" fill={style.accent} />
            <rect x="16" y="24" width="32" height="18" rx="4" fill="#1E293B" />
            <rect x="58" y="24" width="32" height="18" rx="4" fill="#1E293B" />
            <rect x="100" y="24" width="32" height="18" rx="4" fill="#1E293B" />
            <rect x="142" y="24" width="32" height="18" rx="4" fill="#1E293B" />
            <rect x="184" y="24" width="32" height="18" rx="4" fill="#1E293B" />
            <path d="M226 24 H260 C270 24 277 32 280 42 H226 V24 Z" fill="#0F172A" />
            <circle cx="38" cy="80" r="8" fill="#334155" stroke="#CBD5E1" strokeWidth="2" />
            <circle cx="88" cy="80" r="8" fill="#334155" stroke="#CBD5E1" strokeWidth="2" />
            <circle cx="195" cy="80" r="8" fill="#334155" stroke="#CBD5E1" strokeWidth="2" />
            <circle cx="245" cy="80" r="8" fill="#334155" stroke="#CBD5E1" strokeWidth="2" />
          </g>
        </svg>
        <span className="absolute bottom-2 right-3 text-[11px] font-semibold tracking-wider uppercase text-white/80 bg-black/30 px-2 py-0.5 rounded">
          {trainType}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || `${trainType} Train`}
      className={className}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
};

export default TrainImage;
