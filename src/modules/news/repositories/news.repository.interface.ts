import { Repository } from 'typeorm';
import { News } from '../entities/news.entity';

export interface PaginatedNewsResult {
  data: News[];
  total: number;
}

export interface INewsRepository extends Repository<News> {
  findAllActive(): Promise<News[]>;
  findByTitle(title: string): Promise<News[]>;
  findAllPaginated(
    page: number,
    limit: number,
    title?: string,
    description?: string,
  ): Promise<PaginatedNewsResult>;
}
