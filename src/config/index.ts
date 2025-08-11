import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 3000,
  alchemyUrl: process.env.ALCHEMY_URL || '',
  alchemyKey: process.env.ALCHEMY_KEY || '',
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  },
  bayc: {
    contractAddress: '0xbc4ca0eda7647a8ab7c2061c2e118a18a936f13d',
    totalSupply: 10,
  },
};