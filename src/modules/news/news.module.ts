import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { News } from './entities/news.entity';
import { NewsRepository } from './repositories/news.repository';
import { NewsService } from './services/news.service';
import { NewsController } from './controllers/news.controller';
import { CacheService } from '../../common/services/cache.service';

@Module({
  imports: [TypeOrmModule.forFeature([News])],
  controllers: [NewsController],
  providers: [NewsService, NewsRepository, CacheService],
  exports: [NewsService],
})
export class NewsModule {}
