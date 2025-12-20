import { Injectable, Logger, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

@Injectable()
export class CacheService {
  private readonly logger = new Logger(CacheService.name);
  private isRedisAvailable = true;

  constructor(@Inject(CACHE_MANAGER) private readonly cacheManager: Cache) {}

  async get<T>(key: string): Promise<T | undefined> {
    if (!this.isRedisAvailable) {
      this.logger.debug(`⚠️  Redis unavailable, skipping cache for key: ${key}`);
      return undefined;
    }

    try {
      const value = await this.cacheManager.get<T>(key);
      if (value) {
        this.logger.debug(`✅ Cache HIT for key: ${key}`);
      } else {
        this.logger.debug(`❌ Cache MISS for key: ${key}`);
      }
      return value;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`❌ Cache GET error for key ${key}: ${message}`);
      this.isRedisAvailable = false;
      setTimeout(() => {
        this.isRedisAvailable = true;
        this.logger.log('🔄 Redis reconnection attempt enabled');
      }, 30000); // Retry after 30 seconds
      return undefined;
    }
  }

  async set<T>(key: string, value: T, ttl?: number): Promise<void> {
    if (!this.isRedisAvailable) {
      this.logger.debug(`⚠️  Redis unavailable, skipping cache set for key: ${key}`);
      return;
    }

    try {
      await this.cacheManager.set(key, value, ttl);
      this.logger.debug(`✅ Cache SET for key: ${key} (TTL: ${ttl || 'default'}ms)`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`❌ Cache SET error for key ${key}: ${message}`);
      this.isRedisAvailable = false;
      setTimeout(() => {
        this.isRedisAvailable = true;
        this.logger.log('🔄 Redis reconnection attempt enabled');
      }, 30000);
    }
  }

  async del(key: string): Promise<void> {
    if (!this.isRedisAvailable) {
      this.logger.debug(`⚠️  Redis unavailable, skipping cache delete for key: ${key}`);
      return;
    }

    try {
      await this.cacheManager.del(key);
      this.logger.debug(`🗑️  Cache DELETE for key: ${key}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`❌ Cache DELETE error for key ${key}: ${message}`);
    }
  }

  async deletePattern(pattern: string): Promise<void> {
    if (!this.isRedisAvailable) {
      this.logger.debug(`⚠️  Redis unavailable, skipping cache pattern delete: ${pattern}`);
      return;
    }

    try {
      const knownKeys = [
        'news:list:1:10:all:all',
        'news:list:2:10:all:all',
        'news:list:1:5:all:all',
      ];

      await Promise.all(knownKeys.map((key) => this.del(key)));
      this.logger.debug(`🗑️  Cache DELETE pattern fallback: ${pattern}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`❌ Cache DELETE pattern error for ${pattern}: ${message}`);
    }
  }

  reset(): void {
    if (!this.isRedisAvailable) {
      this.logger.debug(`⚠️  Redis unavailable, skipping cache reset`);
      return;
    }

    this.logger.warn('⚠️  Cache reset not implemented - use delPattern instead');
  }

  getRedisStatus(): boolean {
    return this.isRedisAvailable;
  }
}
