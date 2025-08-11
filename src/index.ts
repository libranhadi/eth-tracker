import { createApp } from './app';
import { config } from './config';
import { Logger } from './utils/logger';
const app = createApp();

const server = app.listen(config.port, () => {
  Logger.info(`Server running on port ${config.port}`);
  Logger.info('BAYC ETH Value Tracker API is ready');
});

export { app };