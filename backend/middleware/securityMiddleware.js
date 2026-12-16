function sanitizeObject(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    return obj.map(sanitizeObject);
  }
  const clean = {};
  for (const [key, value] of Object.entries(obj)) {
    // Strip MongoDB operator keys ($) and dotted keys (.) to prevent NoSQL injection
    if (key.startsWith('$') || key.includes('.')) continue;
    clean[key] = sanitizeObject(value);
  }
  return clean;
}

export function sanitizeMongoInput(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeObject(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeObject(req.params);
  }
  next();
}

export function privateNoCache(_req, res, next) {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  next();
}

export function publicCacheIfUnauthenticated(maxAgeSeconds = 30) {
  return (req, res, next) => {
    if (req.method === 'GET' && !req.cookies?.narulacars_token && !req.headers.authorization) {
      res.set(
        'Cache-Control',
        `public, max-age=${maxAgeSeconds}, stale-while-revalidate=${maxAgeSeconds * 2}`
      );
    } else {
      res.set('Cache-Control', 'no-store, private');
    }
    next();
  };
}
