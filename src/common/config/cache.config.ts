import { CacheModuleOptions, CacheOptionsFactory } from '@nestjs/cache-manager';
import { Injectable, Logger } from '@nestjs/common';
import { redisStore } from 'cache-manager-redis-yet';
import { RedisClientOptions } from 'redis';

@Injectable()
export class CacheConfigService implements CacheOptionsFactory {
  private readonly logger = new Logger(CacheConfigService.name);

  async createCacheOptions(): Promise<CacheModuleOptions> {
    const redisHost = process.env.REDIS_HOST || 'localhost';
    const redisPort = parseInt(process.env.REDIS_PORT || '6379', 10);

    try {
      const store = await redisStore({
        socket: {
          host: redisHost,
          port: redisPort,
        },
        ttl: 300000,
      } as RedisClientOptions);

      this.logger.log(`✅ Redis cache configured at ${redisHost}:${redisPort}`);

      return {
        store: store as any,
        ttl: 300000,
        max: 100,
      };
    } catch (error) {
      this.logger.error(`❌ Failed to connect to Redis: ${error.message}`);
      this.logger.warn('⚠️  Falling back to in-memory cache');

      // Fallback to in-memory cache if Redis is unavailable
      return {
        ttl: 300000,
        max: 100,
      };
    }
  }
}
