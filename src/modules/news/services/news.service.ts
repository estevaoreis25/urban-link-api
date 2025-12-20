import { Injectable, NotFoundException } from '@nestjs/common';
import { NewsRepository } from '../repositories/news.repository';
import { CreateNewsDto } from '../dto/create-news.dto';
import { UpdateNewsDto } from '../dto/update-news.dto';
import { NewsResponseDto } from '../dto/news-response.dto';
import { GetNewsFilterDto } from '../dto/get-news-filter.dto';
import { PaginatedNewsResponseDto } from '../dto/paginated-news-response.dto';

@Injectable()
export class NewsService {
  constructor(private readonly newsRepository: NewsRepository) {}

  async findAll(): Promise<NewsResponseDto[]> {
    const news = await this.newsRepository.findAllActive();
    return news.map((item) => new NewsResponseDto(item));
  }

  async findAllPaginated(filterDto: GetNewsFilterDto): Promise<PaginatedNewsResponseDto> {
    const { page = 1, limit = 10, title, description } = filterDto;

    const { data, total } = await this.newsRepository.findAllPaginated(
      page,
      limit,
      title,
      description,
    );

    const newsResponseDtos = data.map((item) => new NewsResponseDto(item));

    return new PaginatedNewsResponseDto(newsResponseDtos, total, page, limit);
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
    return new NewsResponseDto(savedNews);
  }

  async update(id: string, updateNewsDto: UpdateNewsDto): Promise<NewsResponseDto> {
    const news = await this.newsRepository.findOneBy({ id });

    if (!news) {
      throw new NotFoundException(`News with ID ${id} not found`);
    }

    Object.assign(news, updateNewsDto);
    const updatedNews = await this.newsRepository.save(news);
    return new NewsResponseDto(updatedNews);
  }

  async remove(id: string): Promise<void> {
    const news = await this.newsRepository.findOneBy({ id });

    if (!news) {
      throw new NotFoundException(`News with ID ${id} not found`);
    }

    await this.newsRepository.remove(news);
  }
}
