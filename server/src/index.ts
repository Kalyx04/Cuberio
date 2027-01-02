import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import { env } from './config.js';
import { layoutsRouter } from './routes/layouts.js';
import { polyhavenRouter } from './routes/polyhaven.js';
import { authRouter } from './modules/auth/routes.js';
import { requireAuth } from './modules/auth/requireAuth.js';

const app = express();
app.set('trust proxy', 1);
app.use(cors({ origin: env.CLIENT_ORIGIN }));
app.use(express.json({ limit: '2mb' }));
app.get('/api/health', (_req, res) =>
  res.json({
    status: 'ok',
    service: 'cuberio-api',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  }),
);
app.use('/api/auth', authRouter);
app.use('/api/layouts', requireAuth, layoutsRouter);
app.use('/api/polyhaven', polyhavenRouter);
app.use(
  (
    error: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  },
);

async function start() {
  try {
    await mongoose.connect(env.MONGODB_URI);
    console.info('MongoDB connected');
  } catch (error) {
    console.error(
      'MongoDB connection failed; API will still start for health checks.',
      error,
    );
  }
  app.listen(env.PORT, () =>
    console.info(`API listening on http://localhost:${env.PORT}`),
  );
}
void start();
