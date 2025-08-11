import { createClient, RedisClientType } from 'redis';
import { config } from '../config';
import { CacheData } from '../types';
import { Logger } from '../utils/logger';

export class CacheService {
  private client: RedisClientType;
  private connected: boolean = false;

  constructor() {
    this.client = createClient({ url: config.redisUrl });
    this.initializeConnection();
  }

  private async initializeConnection(): Promise<void> {
    try {
      await this.client.connect();
      this.connected = true;
      Logger.info('Redis connection established');
    } catch (error) {
      Logger.warn('Redis connection failed, using memory cache', error);
      this.connected = false;
    }
  }

  async get(key: string): Promise<CacheData | null> {
    if (!this.connected) return null;

    try {
      const data = await this.client.get(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      Logger.error('Cache get error', error);
      return null;
    }
  }

  async set(key: string, data: CacheData, ttlSeconds: number = 3600): Promise<void> {
    if (!this.connected) return;

    try {
      await this.client.setEx(key, ttlSeconds, JSON.stringify(data));
    } catch (error) {
      Logger.error('Cache set error', error);
    }
  }

  async disconnect(): Promise<void> {
    if (this.connected) {
      await this.client.disconnect();
      this.connected = false;
    }
  }
}