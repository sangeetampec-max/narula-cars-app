import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';

import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import carRoutes from './routes/carRoutes.js';
import enquiryRoutes from './routes/enquiryRoutes.js';
import userRoutes from './routes/userRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import seoRoutes from './routes/seoRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';
import { privateNoCache, sanitizeMongoInput } from './middleware/securityMiddleware.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Trust Render / Cloudflare / Nginx reverse proxy for HTTPS & rate-limit IP
app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(compression());
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

const DEFAULT_PRODUCTION_ORIGINS = ['https://narula-cars-app.vercel.app'];
const VERCEL_PREVIEW_PATTERN = /^https:\/\/narula-cars-app(?:-[a-z0-9-]+)?\.vercel\.app$/;

const allowedOrigins = Array.from(
  new Set([
    ...(process.env.CLIENT_URL || 'http://localhost:5173')
      .split(',')
      .map((o) => o.trim().replace(/\/+$/, ''))
      .filter(Boolean),
    ...(process.env.NODE_ENV === 'production' ? DEFAULT_PRODUCTION_ORIGINS : []),
  ])
);

app.use(
  cors({
    origin(origin, callback) {
      const normalized = origin ? origin.replace(/\/+$/, '') : '';
      if (
        !origin ||
        allowedOrigins.includes(normalized) ||
        (process.env.NODE_ENV === 'production' && VERCEL_PREVIEW_PATTERN.test(normalized))
      ) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(sanitizeMongoInput);

// Serve locally stored fallback images with browser caching when Cloudinary is not configured
app.use(
  '/uploads',
  express.static(path.join(__dirname, 'uploads'), {
    maxAge: '7d',
    etag: true,
  })
);

// Dynamic sitemap.xml and robots.txt
app.use('/', seoRoutes);

app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'NARULA CARS API Server',
    health: '/api/health',
  });
});

app.get('/api/health', (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    success: dbReady,
    message: dbReady ? 'NARULA CARS API is running' : 'Database disconnected',
    database: dbReady ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', privateNoCache, authRoutes);
app.use('/api/cars', carRoutes);
app.use('/api/enquiries', privateNoCache, enquiryRoutes);
app.use('/api/users', privateNoCache, userRoutes);
app.use('/api/dashboard', privateNoCache, dashboardRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/uploads', uploadRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

export async function startServer() {
  await connectDB();
  return app.listen(PORT, () => {
    console.log(`NARULACARS backend listening on port ${PORT}`);
  });
}

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

export default app;
