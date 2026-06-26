module.exports = {
  METRIC_TYPES: ['cpu', 'memory', 'storage', 'network'],

  ALERT_SEVERITY: {
    WARNING: 'warning',
    CRITICAL: 'critical',
  },

  ALERT_STATUS: {
    ACTIVE: 'active',
    RESOLVED: 'resolved',
  },

  RECOMMENDATION_TYPES: {
    DOWNSIZE: 'downsize',
    TERMINATE_IDLE: 'terminate_idle',
    SCALE_UP: 'scale_up',
    RIGHT_SIZED: 'right_sized',
  },

  SERVER_STATUS: {
    RUNNING: 'running',
    STOPPED: 'stopped',
    DEGRADED: 'degraded',
  },

  DEFAULT_THRESHOLDS: {
    cpu: Number(process.env.DEFAULT_CPU_THRESHOLD) || 80,
    memory: Number(process.env.DEFAULT_MEMORY_THRESHOLD) || 80,
    storage: Number(process.env.DEFAULT_STORAGE_THRESHOLD) || 85,
    network: Number(process.env.DEFAULT_NETWORK_THRESHOLD) || 80,
  },

  IDLE_USAGE_THRESHOLD: Number(process.env.IDLE_USAGE_THRESHOLD) || 20,
  OVERLOAD_USAGE_THRESHOLD: Number(process.env.OVERLOAD_USAGE_THRESHOLD) || 85,
  RECOMMENDATION_LOOKBACK_MINUTES: Number(process.env.RECOMMENDATION_LOOKBACK_MINUTES) || 60,
};
