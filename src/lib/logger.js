export function logError(scope, error, meta = {}) {
  const payload = {
    level: "error",
    scope,
    message: error?.message || String(error),
    ...meta,
    timestamp: new Date().toISOString(),
  };
  console.error(JSON.stringify(payload));
}

export function logInfo(scope, message, meta = {}) {
  const payload = {
    level: "info",
    scope,
    message,
    ...meta,
    timestamp: new Date().toISOString(),
  };
  console.info(JSON.stringify(payload));
}
