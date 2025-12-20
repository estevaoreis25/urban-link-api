import { Injectable, NotFoundException } from '@nestjs/common';
import { NewsRepository } from '../repositories/news.repository';
import { CreateNewsDto } from '../dto/create-news.dto';
import { UpdateNewsDto } from '../dto/update-news.dto';
import { NewsResponseDto } from '../dto/news-response.dto';
import { GetNewsFilterDto } from '../dto/get-news-filter.dto';
import { PaginatedNewsResponseDto } from '../dto/paginated-news-response.dto';
import { CacheService } from '../../../common/services/cache.service';

@Injectable()
export class NewsService {
  private readonly CACHE_KEY = 'news:list';
  private readonly CACHE_TTL = 300000; // 5 minutes

  constructor(
    private readonly newsRepository: NewsRepository,
    private readonly cacheService: CacheService,
  ) {}

  async findAll(): Promise<NewsResponseDto[]> {
    const news = await this.newsRepository.findAllActive();
    return news.map((item) => new NewsResponseDto(item));
  }

  async findAllPaginated(
    filterDto: GetNewsFilterDto,
  ): Promise<{ data: PaginatedNewsResponseDto; fromCache: boolean }> {
    const { page = 1, limit = 10, title, description } = filterDto;

    const cacheKey = `${this.CACHE_KEY}:${page}:${limit}:${title || 'all'}:${description || 'all'}`;
    const cachedData = await this.cacheService.get<PaginatedNewsResponseDto>(cacheKey);

    if (cachedData) {
      return { data: cachedData, fromCache: true };
    }

    const { data, total } = await this.newsRepository.findAllPaginated(
      page,
      limit,
      title,
      description,
    );

    const newsResponseDtos = data.map((item) => new NewsResponseDto(item));
    const result = new PaginatedNewsResponseDto(newsResponseDtos, total, page, limit);
    await this.cacheService.set(cacheKey, result, this.CACHE_TTL);

    return { data: result, fromCache: false };
  }

  async findOne(id: string): Promise<NewsResponseDto> {
    const news = await this.newsRepository.findOneBy({ id });

    if (!news) {
      throw new NotFoundException(`News with ID ${id} not found`);
    }

    return new NewsResponseDto(news);
  }

  async findByTitle(title: string): Promise<NewsResponseDto[]> {
    const news = await this.newsRepository.findByTitle(title);
    return news.map((item) => new NewsResponseDto(item));
  }

  async create(createNewsDto: CreateNewsDto): Promise<NewsResponseDto> {
    const news = this.newsRepository.create(createNewsDto);
    const savedNews = await this.newsRepository.save(news);
    await this.cacheService.deletePattern(`${this.CACHE_KEY}:*`);

    return new NewsResponseDto(savedNews);
  }

  async update(id: string, updateNewsDto: UpdateNewsDto): Promise<NewsResponseDto> {
    const news = await this.newsRepository.findOneBy({ id });

    if (!news) {
      throw new NotFoundException(`News with ID ${id} not found`);
    }

    Object.assign(news, updateNewsDto);
    const updatedNews = await this.newsRepository.save(news);
    await this.cacheService.deletePattern(`${this.CACHE_KEY}:*`);

    return new NewsResponseDto(updatedNews);
  }

  async remove(id: string): Promise<void> {
    const news = await this.newsRepository.findOneBy({ id });

    if (!news) {
      throw new NotFoundException(`News with ID ${id} not found`);
    }

    await this.newsRepository.remove(news);
    await this.cacheService.deletePattern(`${this.CACHE_KEY}:*`);
  }
}
