import { NewsResponseDto } from './news-response.dto';

export class PaginatedNewsResponseDto {
  data: NewsResponseDto[];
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
