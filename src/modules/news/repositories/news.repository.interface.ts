import { Repository } from 'typeorm';
import { News } from '../entities/news.entity';

export interface INewsRepository extends Repository<News> {
  findAllActive(): Promise<News[]>;
  findByTitle(title: string): Promise<News[]>;
}
