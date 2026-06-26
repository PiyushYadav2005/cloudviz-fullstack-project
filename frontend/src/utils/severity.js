/**
 * Single source of truth for "what color/label does this number get"
 * across gauge rings, charts, badges, and alert rows.
 */
export function severityFromValue(value, threshold = 80) {
  if (value >= threshold + 10) return 'critical';
  if (value >= threshold) return 'warning';
  return 'healthy';
}

export const SEVERITY_COLORS = {
  healthy: '#34D399',
  warning: '#F5A623',
  critical: '#FF5470',
  info: '#5B8DEF',
};

export function formatPercent(value) {
  if (value === null || value === undefined) return '—';
  return `${Math.round(value * 10) / 10}%`;
}

export function formatTime(date) {
  return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
