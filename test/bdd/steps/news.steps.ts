import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../../src/app.module';
import { Response } from 'supertest';
import { DataSource } from 'typeorm';

interface NewsItem {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

interface NewsData {
  title: string;
  description: string;
}

interface AuthResponse {
  access_token: string;
}

let app: INestApplication;
let createdNewsId: string;
let response: Response;
let authToken: string;
let dataSource: DataSource;

export const setupApp = async () => {
  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  app = moduleFixture.createNestApplication();
  await app.init();

  dataSource = moduleFixture.get<DataSource>(DataSource);

  // Limpar banco e criar usuário de teste
  await cleanDatabase();
  await createTestUser();
};

export const teardownApp = async () => {
  await cleanDatabase();

  // Fechar conexões do Redis e Database
  if (dataSource && dataSource.isInitialized) {
    await dataSource.destroy();
  }

  if (app) {
    await app.close();
  }
};

const cleanDatabase = async () => {
  if (!dataSource) return;

  await dataSource.query('DELETE FROM news');
  await dataSource.query('DELETE FROM users');
};

const createTestUser = async () => {
  // Registrar usuário de teste
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  await request(app.getHttpServer()).post('/auth/register').send({
    name: 'Test User',
    email: 'test@test.com',
    password: 'Test@123',
  });

  // Fazer login e obter token
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  const loginResponse = await request(app.getHttpServer()).post('/auth/login').send({
    email: 'test@test.com',
    password: 'Test@123',
  });

  authToken = (loginResponse.body as AuthResponse).access_token;
};

export const givenThereAreNewsArticlesInTheSystem = async () => {
  // Criar notícia com autenticação
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  await request(app.getHttpServer())
    .post('/news')
    .set('Authorization', `Bearer ${authToken}`)
    .send({
      title: 'Test News Article 1',
      description: 'This is a test news article for the BDD scenario',
    });
};

export const givenThereIsANewsArticleWithValidId = async () => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  const res = await request(app.getHttpServer())
    .post('/news')
    .set('Authorization', `Bearer ${authToken}`)
    .send({
      title: 'News for Search',
      description: 'This news article will be used for ID search tests',
    });
  createdNewsId = (res.body as NewsItem).id;
};

export const givenThereIsNoNewsArticleWithId = () => {
  createdNewsId = '00000000-0000-0000-0000-000000000000';
};

export const givenIHaveValidNewsData = () => {
  return {
    title: 'New BDD News Article',
    description: 'Complete description of the news article created via BDD',
  };
};

export const givenIHaveNewDataToUpdate = () => {
  return {
    title: 'Updated News Article',
    description: 'Description updated via BDD test',
  };
};

export const whenIMakeGetRequestToNews = async () => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  response = await request(app.getHttpServer()).get('/news');
};

export const whenIMakeGetRequestToNewsById = async () => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  response = await request(app.getHttpServer()).get(`/news/${createdNewsId}`);
};

export const whenIMakePostRequestWithData = async (data: Partial<NewsData>) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  response = await request(app.getHttpServer())
    .post('/news')
    .set('Authorization', `Bearer ${authToken}`)
    .send(data);
  const body = response.body as NewsItem;
  if (body.id) {
    createdNewsId = body.id;
  }
};

export const whenIMakePutRequestWithData = async (data: Partial<NewsData>) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  response = await request(app.getHttpServer())
    .put(`/news/${createdNewsId}`)
    .set('Authorization', `Bearer ${authToken}`)
    .send(data);
};

export const whenIMakeDeleteRequest = async () => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  response = await request(app.getHttpServer())
    .delete(`/news/${createdNewsId}`)
    .set('Authorization', `Bearer ${authToken}`);
};

// Steps for "When" - Pagination
export const whenIMakeGetRequestWithPagination = async (page: number, limit: number) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  response = await request(app.getHttpServer()).get(`/news?page=${page}&limit=${limit}`);
};

export const whenIMakeGetRequestWithTitleFilter = async (title: string) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  response = await request(app.getHttpServer()).get(`/news?title=${title}`);
};

export const whenIMakeGetRequestWithDescriptionFilter = async (description: string) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  response = await request(app.getHttpServer()).get(`/news?description=${description}`);
};

export const whenIMakeGetRequestWithAllFilters = async (
  page: number,
  limit: number,
  title: string,
  description: string,
) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  response = await request(app.getHttpServer()).get(
    `/news?page=${page}&limit=${limit}&title=${title}&description=${description}`,
  );
};

export const thenIShouldReceiveListOfNews = () => {
  expect(response.body).toBeInstanceOf(Array);
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  expect(response.body.length).toBeGreaterThan(0);
};

export const thenIShouldReceivePaginatedResponse = () => {
  expect(response.body).toHaveProperty('data');
  expect(response.body).toHaveProperty('meta');
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  expect(response.body.data).toBeInstanceOf(Array);
};

export const thenMetadataShouldBeCorrect = (
  expectedPage: number,
  expectedLimit: number,
  expectedTotal?: number,
) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  expect(response.body.meta).toHaveProperty('currentPage', expectedPage);
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  expect(response.body.meta).toHaveProperty('itemsPerPage', expectedLimit);
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  expect(response.body.meta).toHaveProperty('totalItems');
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  expect(response.body.meta).toHaveProperty('itemCount');
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  expect(response.body.meta).toHaveProperty('totalPages');

  if (expectedTotal !== undefined) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    expect(response.body.meta.totalItems).toBe(expectedTotal);
  }
};

export const thenDataArrayShouldHaveLength = (expectedLength: number) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  expect(response.body.data).toHaveLength(expectedLength);
};

export const cleanNewsDatabase = async () => {
  if (!dataSource) return;
  await dataSource.query('DELETE FROM news');
};

export const thenAllItemsShouldMatchTitleFilter = (titleFilter: string) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
  response.body.data.forEach((item: NewsItem) => {
    expect(item.title.toLowerCase()).toContain(titleFilter.toLowerCase());
  });
};

export const thenAllItemsShouldMatchDescriptionFilter = (descriptionFilter: string) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
  response.body.data.forEach((item: NewsItem) => {
    expect(item.description.toLowerCase()).toContain(descriptionFilter.toLowerCase());
  });
};

export const thenIShouldReceiveNewsDetails = () => {
  expect(response.body).toHaveProperty('id');
  expect(response.body).toHaveProperty('title');
  expect(response.body).toHaveProperty('description');
};

export const thenNewsArticleShouldBeCreatedSuccessfully = () => {
  expect(response.body).toHaveProperty('id');
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  expect(response.body.title).toBeDefined();
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  expect(response.body.description).toBeDefined();
};

export const thenNewsArticleShouldBeUpdatedSuccessfully = () => {
  expect(response.body).toHaveProperty('id');
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  expect(response.body.title).toBe('Updated News Article');
};

export const thenNewsArticleShouldBeRemoved = () => {
  expect(response.status).toBe(204);
};

export const thenStatusCodeShouldBe = (statusCode: number) => {
  expect(response.status).toBe(statusCode);
};

export const thenIShouldReceive404Error = () => {
  expect(response.status).toBe(404);
};

export const thenMessageShouldIndicateNewsNotFound = () => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  expect(response.body.message).toContain('not found');
};

export const getApp = () => app;
export const getCreatedNewsId = () => createdNewsId;
