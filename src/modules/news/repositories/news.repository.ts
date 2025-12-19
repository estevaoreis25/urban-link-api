import { Injectable } from '@nestjs/common';
import { DataSource, Repository, Like } from 'typeorm';
import { News } from '../entities/news.entity';
import { INewsRepository } from './news.repository.interface';

@Injectable()
export class NewsRepository extends Repository<News> implements INewsRepository {
  constructor(private dataSource: DataSource) {
    super(News, dataSource.createEntityManager());
  }

  async findAllActive(): Promise<News[]> {
    return this.find({
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findByTitle(title: string): Promise<News[]> {
    return this.find({
      where: {
        title: Like(`%${title}%`),
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }
}
