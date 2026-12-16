import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Session from '../models/Session.js';

export const COOKIE_NAME = 'narulacars_token';

export function getJwtSecret() {
  return process.env.JWT_SECRET || 'narulacars_dev_secret_change_in_production';
}

export function extractToken(req) {
  if (req.cookies && req.cookies[COOKIE_NAME]) {
    return req.cookies[COOKIE_NAME];
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export async function protect(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required. Please log in.' });
    }

    // CSRF protection for cookie-authenticated state-changing requests
    const isUsingCookieOnly = Boolean(req.cookies?.[COOKIE_NAME]) && !req.headers.authorization;
    const isMutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);
    if (isUsingCookieOnly && isMutating && req.headers['x-requested-with'] !== 'XMLHttpRequest') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: missing X-Requested-With CSRF protection header.',
      });
    }

    const decoded = jwt.verify(token, getJwtSecret());

    if (!decoded.jti) {
      return res.status(401).json({
        success: false,
        message: 'Session outdated. Please sign in again.',
      });
    }

    const sessionActive = await Session.exists({
      tokenId: decoded.jti,
      expiresAt: { $gt: new Date() },
    });
    if (!sessionActive) {
      return res.status(401).json({
        success: false,
        message: 'Session has ended or been revoked. Please sign in again.',
      });
    }

    const user = await User.findById(decoded.id).select('-password');
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Your account is inactive or no longer exists.',
      });
    }

    req.user = user;
    req.tokenId = decoded.jti || null;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session. Please log in again.',
    });
  }
}

export async function optionalAuth(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) return next();
    const decoded = jwt.verify(token, getJwtSecret());
    if (!decoded.jti) return next();
    const sessionActive = await Session.exists({
      tokenId: decoded.jti,
      expiresAt: { $gt: new Date() },
    });
    if (!sessionActive) return next();
    const user = await User.findById(decoded.id).select('-password');
    if (user && user.isActive) {
      req.user = user;
    }
  } catch {
    // Ignore invalid tokens on optional public routes
  }
  next();
}

export function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(' or ')}.`,
      });
    }
    next();
  };
}
