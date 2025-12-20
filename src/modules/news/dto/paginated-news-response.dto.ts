import { NewsResponseDto } from './news-response.dto';
import { ApiProperty } from '@nestjs/swagger';

class PaginationMetaDto {
  @ApiProperty({
    description: 'Total number of items in the database',
    example: 150,
  })
  totalItems: number;

  @ApiProperty({
    description: 'Number of items in the current page',
    example: 10,
  })
  itemCount: number;

  @ApiProperty({
    description: 'Number of items per page',
    example: 10,
  })
  itemsPerPage: number;

  @ApiProperty({
    description: 'Total number of pages',
    example: 15,
  })
  totalPages: number;

  @ApiProperty({
    description: 'Current page number',
    example: 1,
  })
  currentPage: number;
}

export class PaginatedNewsResponseDto {
  @ApiProperty({
    description: 'Array of news articles',
    type: [NewsResponseDto],
  })
  data: NewsResponseDto[];

  @ApiProperty({
    description: 'Pagination metadata',
    type: PaginationMetaDto,
  })
  meta: {
    totalItems: number;
    itemCount: number;
    itemsPerPage: number;
    totalPages: number;
    currentPage: number;
  };

  constructor(newsItems: NewsResponseDto[], total: number, page: number, limit: number) {
    this.data = newsItems;
    this.meta = {
      totalItems: total,
      itemCount: newsItems.length,
      itemsPerPage: limit,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
    };
  }
}
