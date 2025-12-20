import { CacheModuleOptions, CacheOptionsFactory } from '@nestjs/cache-manager';
import { Injectable, Logger } from '@nestjs/common';
import { redisStore } from 'cache-manager-redis-yet';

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
      });

      this.logger.log(`✅ Redis cache configured at ${redisHost}:${redisPort}`);

      return {
        store: () => store,
        ttl: 300000,
        max: 100,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`❌ Failed to connect to Redis: ${errorMessage}`);
      this.logger.warn('⚠️  Falling back to in-memory cache');

      return {
        ttl: 300000,
        max: 100,
      };
    }
  }
}
