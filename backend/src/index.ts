import dotenv from 'dotenv';
dotenv.config();

// ---------------------------------------------------------------------------
// Startup environment guard (Requirements 11.1, 11.2, 11.4)
// Validate all required env vars before touching anything else.
// ---------------------------------------------------------------------------
const REQUIRED_ENV_VARS = ['MONGO_URI', 'PORT', 'JWT_SECRET'] as const;

const missingVars = REQUIRED_ENV_VARS.filter((key) => !process.env[key]);

if (missingVars.length > 0) {
  console.error(
    `[startup] Missing required environment variable(s): ${missingVars.join(', ')}. ` +
      'Please set them in your .env file (see .env.example) and restart the server.'
  );
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Application bootstrap — only reached when all env vars are present
// ---------------------------------------------------------------------------
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

const app = express();

// CORS — restricted to the configured origin (Requirement 10.1)
const corsOrigin = process.env.CORS_ORIGIN ?? 'http://localhost:3000';
app.use(
  cors({
    origin: corsOrigin,
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health-check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// ---------------------------------------------------------------------------
// Route registration (populated in later tasks)
// ---------------------------------------------------------------------------
// import authRoutes from './routes/auth';
// import houseRoutes from './routes/houses';
// import contactRoutes from './routes/contact';
// app.use('/api/auth', authRoutes);
// app.use('/api/houses', houseRoutes);
// app.use('/api/contact', contactRoutes);

// ---------------------------------------------------------------------------
// Database connection + server start
// ---------------------------------------------------------------------------
const PORT = Number(process.env.PORT);
const MONGO_URI = process.env.MONGO_URI as string;

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('[database] Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`[server] Listening on port ${PORT}`);
    });
  })
  .catch((err: unknown) => {
    console.error('[database] Failed to connect to MongoDB:', err);
    process.exit(1);
  });

export default app;
