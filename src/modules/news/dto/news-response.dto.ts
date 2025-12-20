import { News } from '../entities/news.entity';
import { ApiProperty } from '@nestjs/swagger';

class UserInfoDto {
  @ApiProperty({
    description: 'Unique identifier of the user who created the news',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  id: string;

  @ApiProperty({
    description: 'Name of the user who created the news',
    example: 'John Doe',
  })
  name: string;
}

export class NewsResponseDto {
  @ApiProperty({
    description: 'Unique identifier of the news article',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Title of the news article',
    example: 'Breaking News: New Technology Announcement',
  })
  title: string;

  @ApiProperty({
    description: 'Detailed description of the news article',
    example: 'This is a comprehensive description of the breaking news with all relevant details',
  })
  description: string;

  @ApiProperty({
    description: 'Information about the user who created this news article',
    type: UserInfoDto,
  })
  user: UserInfoDto;

  @ApiProperty({
    description: 'Date and time when the news article was created',
    example: '2025-12-20T10:30:00Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Date and time when the news article was last updated',
    example: '2025-12-20T15:45:00Z',
  })
  updatedAt: Date;

  constructor(news: News) {
    this.id = news.id;
    this.title = news.title;
    this.description = news.description;
    this.user = {
      id: news.user?.id || news.userId,
      name: news.user?.name || 'Unknown',
    };
    this.createdAt = news.createdAt;
    this.updatedAt = news.updatedAt;
  }
}
