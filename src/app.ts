import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from './config';
import { baycRoutes } from './routes/baycRoute';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { Logger } from './utils/logger';

export const createApp = (): express.Application => {
  const app = express();

  app.use(helmet());
  app.use(cors());

  const limiter = rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.maxRequests,
    message: {
      success: false,
      error: 'Too many requests, please try again later.',
    },
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.use('/api/', limiter);

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.use((req, res, next) => {
    Logger.info(`${req.method} ${req.path}`, { query: req.query });
    next();
  });

  app.use('/api/bayc', baycRoutes);

  app.get('/', (req, res) => {
    res.json({
      name: 'BAYC ETH Value Tracker API',
      version: '1.0.0',
      description: 'Track total ETH value of BAYC holders at any point in time',
      endpoints: {
        'GET /api/bayc/eth-value': 'Get total ETH value (requires epochTime query parameter)',
      },
    });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};