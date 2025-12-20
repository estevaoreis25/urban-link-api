import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  ValidationPipe,
  UsePipes,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { NewsService } from '../services/news.service';
import { Public } from '../../auth/decorators/public.decorator';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { CreateNewsDto } from '../dto/create-news.dto';
import { UpdateNewsDto } from '../dto/update-news.dto';
import { NewsResponseDto } from '../dto/news-response.dto';
import { GetNewsFilterDto } from '../dto/get-news-filter.dto';
import { PaginatedNewsResponseDto } from '../dto/paginated-news-response.dto';
import { ErrorResponseDto } from '../../../common/dto/error-response.dto';

@ApiTags('news')
@Controller({ path: 'news', version: '1' })
export class NewsController {
  constructor(private readonly newsService: NewsService) {}

  @Public()
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'List all news articles',
    description:
      'Retrieve a paginated list of news articles with optional filters. Cached for 5 minutes.',
  })
  @ApiResponse({
    status: 200,
    description: 'News articles retrieved successfully',
    type: PaginatedNewsResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid query parameters',
    type: ErrorResponseDto,
  })
  async findAll(
    @Query(new ValidationPipe({ transform: true })) filterDto: GetNewsFilterDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<PaginatedNewsResponseDto> {
    const { data, fromCache } = await this.newsService.findAllPaginated(filterDto);
    res.setHeader('X-Cache', fromCache ? 'HIT' : 'MISS');
    return data;
  }

  @Public()
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get a news article by ID',
    description: 'Retrieve detailed information about a specific news article',
  })
  @ApiParam({
    name: 'id',
    description: 'UUID of the news article',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'News article found',
    type: NewsResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'News article not found',
    type: ErrorResponseDto,
  })
  async findOne(@Param('id') id: string): Promise<NewsResponseDto> {
    return this.newsService.findOne(id);
  }

  @ApiBearerAuth('JWT-auth')
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  @ApiOperation({
    summary: 'Create a new news article',
    description: 'Create a new news article with title and description. Requires authentication.',
  })
  @ApiBody({
    type: CreateNewsDto,
    description: 'Data for creating a new news article',
  })
  @ApiResponse({
    status: 201,
    description: 'News article created successfully',
    type: NewsResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Validation failed',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - JWT token missing or invalid',
    type: ErrorResponseDto,
  })
  async create(
    @Body() createNewsDto: CreateNewsDto,
    @CurrentUser('sub') userId: string,
  ): Promise<NewsResponseDto> {
    return this.newsService.create(createNewsDto, userId);
  }

  @ApiBearerAuth('JWT-auth')
  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  @ApiOperation({
    summary: 'Update a news article',
    description: 'Update an existing news article by ID. Requires authentication.',
  })
  @ApiParam({
    name: 'id',
    description: 'UUID of the news article to update',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiBody({
    type: UpdateNewsDto,
    description: 'Data for updating the news article',
  })
  @ApiResponse({
    status: 200,
    description: 'News article updated successfully',
    type: NewsResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Validation failed',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'News article not found',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - JWT token missing or invalid',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - You can only update your own news',
    type: ErrorResponseDto,
  })
  async update(
    @Param('id') id: string,
    @Body() updateNewsDto: UpdateNewsDto,
    @CurrentUser('sub') userId: string,
  ): Promise<NewsResponseDto> {
    return this.newsService.update(id, updateNewsDto, userId);
  }

  @ApiBearerAuth('JWT-auth')
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete a news article',
    description: 'Remove a news article from the system. Requires authentication.',
  })
  @ApiParam({
    name: 'id',
    description: 'UUID of the news article to delete',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 204,
    description: 'News article deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'News article not found',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - JWT token missing or invalid',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - You can only delete your own news',
    type: ErrorResponseDto,
  })
  async remove(@Param('id') id: string, @CurrentUser('sub') userId: string): Promise<void> {
    return this.newsService.remove(id, userId);
  }
}
