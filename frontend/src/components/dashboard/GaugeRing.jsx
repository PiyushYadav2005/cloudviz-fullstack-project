import { SEVERITY_COLORS, severityFromValue } from '../../utils/severity.js';

/**
 * The dashboard's signature element: a radial gauge ring rather than a
 * flat progress bar. Reads like an instrument dial - appropriate for an
 * ops "command center" rather than a generic admin panel - and the
 * color sweep makes severity legible at a glance across a whole grid
 * of servers.
 */
export default function GaugeRing({ label, value = 0, threshold = 80, size = 92, strokeWidth = 8 }) {
  const severity = severityFromValue(value, threshold);
  const color = SEVERITY_COLORS[severity];

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(value, 100) / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-1.5" role="img" aria-label={`${label}: ${value}%`}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#1B2330"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.6s ease, stroke 0.6s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="metric-num text-lg font-semibold" style={{ color }}>
            {Math.round(value)}
            <span className="text-xs text-text-muted">%</span>
          </span>
        </div>
      </div>
      <span className="text-xs text-text-secondary uppercase tracking-wide">{label}</span>
    </div>
  );
}
