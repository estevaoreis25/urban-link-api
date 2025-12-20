import { Injectable } from '@nestjs/common';
import { DataSource, Repository, Like } from 'typeorm';
import { News } from '../entities/news.entity';
import { INewsRepository, PaginatedNewsResult } from './news.repository.interface';

@Injectable()
export class NewsRepository extends Repository<News> implements INewsRepository {
  constructor(private dataSource: DataSource) {
    super(News, dataSource.createEntityManager());
  }

  async findAllActive(): Promise<News[]> {
    return this.find({
      relations: ['user'],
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
      relations: ['user'],
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findAllPaginated(
    page: number,
    limit: number,
    title?: string,
    description?: string,
  ): Promise<PaginatedNewsResult> {
    const queryBuilder = this.createQueryBuilder('news').leftJoinAndSelect('news.user', 'user');

    // Apply filters if provided (case-insensitive LIKE)
    if (title) {
      queryBuilder.andWhere('LOWER(news.title) LIKE LOWER(:title)', {
        title: `%${title}%`,
      });
    }

    if (description) {
      queryBuilder.andWhere('LOWER(news.description) LIKE LOWER(:description)', {
        description: `%${description}%`,
      });
    }

    // Order by creation date (newest first)
    queryBuilder.orderBy('news.createdAt', 'DESC');

    // Apply pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    // Execute query and get total count
    const [data, total] = await queryBuilder.getManyAndCount();

    return { data, total };
  }
}
