import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';

// Route imports
import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import customerRoutes from './routes/customerRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import productRoutes from './routes/productRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import newsletterRoutes from './routes/newsletterRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import orderRoutes from './routes/orderRoutes.js';

// Middleware imports
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { getJwtSecret } from './config/jwt.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from backend/.env (supports both root and backend directory execution)
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config();

// Fail fast on missing JWT_SECRET outside test runs
if (process.env.NODE_ENV !== 'test') {
  try {
    getJwtSecret();
  } catch (err) {
    console.error(`❌ FATAL: ${err.message}`);
    process.exit(1);
  }
}

// Initialize MongoDB connection
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

const DEV_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:4173',
  'http://127.0.0.1:4173'
];

const normalizeOrigin = (origin) => String(origin).trim().replace(/\/+$/, '');

const getAllowedOrigins = () => {
  const configured = [process.env.CLIENT_URL, process.env.CORS_ORIGINS]
    .filter(Boolean)
    .flatMap((entry) => entry.split(','))
    .map(normalizeOrigin)
    .filter((origin) => origin && origin !== '*');

  const origins = process.env.NODE_ENV === 'production'
    ? configured
    : [...DEV_ORIGINS, ...configured];

  return new Set(origins);
};

// Middleware
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no Origin header (same-origin, server-to-server, curl)
      if (!origin) {
        return callback(null, true);
      }

      const normalizedOrigin = normalizeOrigin(origin);
      const allowedOrigins = getAllowedOrigins();

      if (allowedOrigins.has(normalizedOrigin)) {
        return callback(null, true);
      }

      const corsError = new Error(`CORS policy blocked request from origin: ${origin}`);
      corsError.statusCode = 403;
      return callback(corsError);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
    optionsSuccessStatus: 204,
    maxAge: 86400
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Root welcome route
app.get('/', (req, res) => {
  res.json({
    name: 'JEA – Haute Joaillerie API',
    version: '1.0.0',
    description: 'Place Vendôme luxury high-jewellery backend service',
    endpoints: {
      health: '/api/health',
      adminAuth: '/api/admin/login',
      adminStats: '/api/admin/stats',
      customerRegister: '/api/customers/register',
      customerLogin: '/api/customers/login',
      customerProfile: '/api/customers/profile',
      products: '/api/products',
      categories: '/api/categories',
      reviews: '/api/reviews',
      contact: '/api/contact',
      newsletter: '/api/newsletter',
      orders: '/api/orders'
    }
  });
});

// API Routes
app.use('/api/health', healthRoutes);
app.use('/api/admin', authRoutes);
app.use('/api/admin', dashboardRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/orders', orderRoutes);

// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

// Start Server
let server;
if (process.env.NODE_ENV !== 'test') {
  server = app.listen(PORT, () => {
    console.log(`✨ JEA Backend Server running on http://localhost:${PORT}`);
    console.log(`🩺 Health check available at: http://localhost:${PORT}/api/health`);
    console.log(`🔒 Admin Auth endpoint at: http://localhost:${PORT}/api/admin/login`);
  });
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error(`Unhandled Rejection Error: ${err.message}`);
});

export default app;
