type Level = 'INFO' | 'WARN' | 'ERROR'

function log(level: Level, event: string, meta?: Record<string, unknown>) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    event,
    ...meta,
  }
  // En producción aquí iría Sentry / Datadog / Logtail
  // Por ahora escribe a stdout estructurado (visible en Vercel Logs)
  if (level === 'ERROR') console.error(JSON.stringify(entry))
  else console.log(JSON.stringify(entry))
}

export const logger = {
  info:  (event: string, meta?: Record<string, unknown>) => log('INFO',  event, meta),
  warn:  (event: string, meta?: Record<string, unknown>) => log('WARN',  event, meta),
  error: (event: string, meta?: Record<string, unknown>) => log('ERROR', event, meta),
}
