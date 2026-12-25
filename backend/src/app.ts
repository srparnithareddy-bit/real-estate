import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import authRoutes from './routes/authRoutes';
import propertyRoutes from './routes/propertyRoutes';
import bookingRoutes from './routes/bookingRoutes';
import aiRoutes from './routes/aiRoutes';
import { errorHandler } from './middleware/errorHandler';
import { isMongoConnected } from './config/db';

const app: Application = express();

// Trust reverse proxy headers (Render, Railway, Cloudflare, etc.)
app.set('trust proxy', 1);

// Middlewares
app.use(cors({
  origin: '*',
  credentials: true,
}));
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Static files for uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// API Index
app.get('/api', (_req: Request, res: Response) => {
  res.json({
    name: 'EstateLuxe Real Estate API',
    status: 'ok',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      properties: '/api/properties',
      bookings: '/api/bookings',
      ai: '/api/ai',
    },
  });
});

// Health Check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    mongoConnected: isMongoConnected,
    mode: isMongoConnected ? 'MongoDB Live' : 'JSON Persistent Store (store.json)',
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/ai', aiRoutes);

// Serve built React frontend in production (single-URL full-stack deployment)
const frontendDistPath = path.resolve(__dirname, '../../frontend/dist');
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));

  app.get('*', (req: Request, res: Response) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
      res.status(404).json({ success: false, message: 'Endpoint not found' });
      return;
    }
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
}

// Error Handler Middleware
app.use(errorHandler);

export default app;
