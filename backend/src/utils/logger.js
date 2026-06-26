/* Minimal, dependency-free structured logger.
 * Production deployments can swap this for winston/pino without
 * touching call sites, since every module only imports this file. */

const LEVELS = { error: 0, warn: 1, info: 2, debug: 3 };
const currentLevel = LEVELS[process.env.LOG_LEVEL] ?? LEVELS.info;

function timestamp() {
  return new Date().toISOString();
}

function format(level, message) {
  return `[${timestamp()}] [${level.toUpperCase()}] ${message}`;
}

function log(level, message) {
  if (LEVELS[level] > currentLevel) return;
  const line = format(level, message);
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.log(line);
}

module.exports = {
  error: (msg) => log('error', msg),
  warn: (msg) => log('warn', msg),
  info: (msg) => log('info', msg),
  debug: (msg) => log('debug', msg),
};
