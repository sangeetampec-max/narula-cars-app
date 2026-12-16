import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import User from '../models/User.js';
import Session from '../models/Session.js';
import { COOKIE_NAME, extractToken, getJwtSecret } from '../middleware/authMiddleware.js';

export const MAX_OWNER_LOGINS = 5;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const googleClient = new OAuth2Client();

function signToken(userId, tokenId) {
  return jwt.sign({ id: userId, jti: tokenId }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function getCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    sameSite: isProd ? 'none' : 'lax',
    secure: isProd,
    maxAge: SESSION_TTL_MS,
    path: '/',
  };
}

async function issueUserSessionResponse(user, req, res) {
  await Session.deleteMany({ expiresAt: { $lte: new Date() } });
  const existingToken = extractToken(req);
  if (existingToken) {
    try {
      const decoded = jwt.verify(existingToken, getJwtSecret());
      if (decoded?.jti && String(decoded.id) === String(user._id)) {
        await Session.deleteOne({ tokenId: decoded.jti });
      }
    } catch {
      // Ignore stale existing token
    }
  }

  // Enforce max 5 concurrent active owner logins (for 5 business partners)
  if (user.role === 'owner') {
    const activeOwnerSessions = await Session.countDocuments({
      role: 'owner',
      expiresAt: { $gt: new Date() },
    });
    if (activeOwnerSessions >= MAX_OWNER_LOGINS) {
      return res.status(403).json({
        success: false,
        message: `Maximum limit of ${MAX_OWNER_LOGINS} active owner logins reached. Please sign out from an active partner session first.`,
      });
    }
  }

  const tokenId = crypto.randomUUID();
  const token = signToken(user._id, tokenId);

  await Session.create({
    userId: user._id,
    role: user.role,
    tokenId,
    userAgent: String(req.headers['user-agent'] || '').slice(0, 200),
    ip: req.ip || '',
    expiresAt: new Date(Date.now() + SESSION_TTL_MS),
  });

  res.cookie(COOKIE_NAME, token, getCookieOptions());

  return res.status(200).json({
    success: true,
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      avatar: user.avatar || '',
      authProvider: user.authProvider || 'local',
      isActive: user.isActive,
    },
  });
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: 'Valid email and password strings are required.',
      });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select(
      '+password'
    );

    if (!user || !(await user.comparePassword(String(password)))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'This employee account has been deactivated. Contact the owner.',
      });
    }

    return issueUserSessionResponse(user, req, res);
  } catch (error) {
    next(error);
  }
}

export function getGoogleConfig(_req, res) {
  const clientId = String(process.env.GOOGLE_CLIENT_ID || '').trim();
  res.status(200).json({
    success: true,
    googleEnabled: Boolean(clientId),
    clientId,
  });
}

export async function googleLogin(req, res, next) {
  try {
    const clientId = String(process.env.GOOGLE_CLIENT_ID || '').trim();
    if (!clientId) {
      return res.status(503).json({
        success: false,
        message: 'Google Sign-In is not configured yet. Add GOOGLE_CLIENT_ID to backend/.env.',
      });
    }

    const { credential } = req.body;
    if (typeof credential !== 'string' || !credential.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Google credential token is required.',
      });
    }

    let payload;
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: credential.trim(),
        audience: clientId,
      });
      payload = ticket.getPayload();
    } catch {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired Google sign-in token.',
      });
    }

    if (!payload?.email || !payload.email_verified) {
      return res.status(401).json({
        success: false,
        message: 'Your Google account email is not verified.',
      });
    }

    const normalizedEmail = String(payload.email).toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user) {
      return res.status(403).json({
        success: false,
        message:
          'This Google account is not authorized as one of the 5 showroom owners or staff. Ask the primary owner to add your Gmail in Team Management.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'This partner or employee account is deactivated.',
      });
    }

    // Link Google identity & profile photo while preserving existing password auth if set
    user.googleId = payload.sub;
    if (payload.picture && !user.avatar) {
      user.avatar = payload.picture;
    }
    user.authProvider = user.password ? 'both' : 'google';
    await user.save();

    return issueUserSessionResponse(user, req, res);
  } catch (error) {
    next(error);
  }
}

export async function getMe(req, res) {
  res.status(200).json({
    success: true,
    user: req.user,
  });
}

export async function logout(req, res, next) {
  try {
    if (req.tokenId) {
      await Session.deleteOne({ tokenId: req.tokenId });
    }
    const isProd = process.env.NODE_ENV === 'production';
    res.clearCookie(COOKIE_NAME, {
      httpOnly: true,
      sameSite: isProd ? 'none' : 'lax',
      secure: isProd,
      path: '/',
    });
    res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (error) {
    next(error);
  }
}

export async function getActiveOwnerSessions(req, res, next) {
  try {
    await Session.deleteMany({ expiresAt: { $lte: new Date() } });
    const sessions = await Session.find({
      role: 'owner',
      expiresAt: { $gt: new Date() },
    })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      maxOwnerLogins: MAX_OWNER_LOGINS,
      activeCount: sessions.length,
      sessions: sessions.map((s) => ({
        _id: s._id,
        user: s.userId,
        userAgent: s.userAgent,
        createdAt: s.createdAt,
        expiresAt: s.expiresAt,
        isCurrent: s.tokenId === req.tokenId,
      })),
    });
  } catch (error) {
    next(error);
  }
}

export async function revokeOwnerSession(req, res, next) {
  try {
    const session = await Session.findByIdAndDelete(req.params.id);
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found.' });
    }
    res.status(200).json({ success: true, message: 'Partner session signed out.' });
  } catch (error) {
    next(error);
  }
}
