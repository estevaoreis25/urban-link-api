import { News } from '../entities/news.entity';

export class NewsResponseDto {
  id: string;
  title: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;

  constructor(news: News) {
    this.id = news.id;
    this.title = news.title;
    this.description = news.description;
    this.createdAt = news.createdAt;
    this.updatedAt = news.updatedAt;
  }
}
