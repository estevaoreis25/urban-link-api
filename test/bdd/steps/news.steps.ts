import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../../src/app.module';
import { Response } from 'supertest';

let app: INestApplication;
let createdNewsId: string;
let response: Response;

// Hooks
export const setupApp = async () => {
  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  app = moduleFixture.createNestApplication();
  await app.init();
};

export const teardownApp = async () => {
  await app.close();
};

// Steps for "Given"
export const givenThereAreNewsArticlesInTheSystem = async () => {
  // Create some test news articles
  await request(app.getHttpServer()).post('/news').send({
    title: 'Test News Article 1',
    description: 'This is a test news article for the BDD scenario',
  });
};

export const givenThereIsANewsArticleWithValidId = async () => {
  const res = await request(app.getHttpServer()).post('/news').send({
    title: 'News for Search',
    description: 'This news article will be used for ID search tests',
  });
  createdNewsId = res.body.id;
};

export const givenThereIsNoNewsArticleWithId = () => {
  createdNewsId = '00000000-0000-0000-0000-000000000000';
};

export const givenIHaveValidNewsData = () => {
  // Data prepared for creation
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

// Steps for "When"
export const whenIMakeGetRequestToNews = async () => {
  response = await request(app.getHttpServer()).get('/news');
};

export const whenIMakeGetRequestToNewsById = async () => {
  response = await request(app.getHttpServer()).get(`/news/${createdNewsId}`);
};

export const whenIMakePostRequestWithData = async (data: any) => {
  response = await request(app.getHttpServer()).post('/news').send(data);
  if (response.body.id) {
    createdNewsId = response.body.id;
  }
};

export const whenIMakePutRequestWithData = async (data: any) => {
  response = await request(app.getHttpServer()).put(`/news/${createdNewsId}`).send(data);
};

export const whenIMakeDeleteRequest = async () => {
  response = await request(app.getHttpServer()).delete(`/news/${createdNewsId}`);
};

// Steps for "Then"
export const thenIShouldReceiveListOfNews = () => {
  expect(response.body).toBeInstanceOf(Array);
  expect(response.body.length).toBeGreaterThan(0);
};

export const thenIShouldReceiveNewsDetails = () => {
  expect(response.body).toHaveProperty('id');
  expect(response.body).toHaveProperty('title');
  expect(response.body).toHaveProperty('description');
};

export const thenNewsArticleShouldBeCreatedSuccessfully = () => {
  expect(response.body).toHaveProperty('id');
  expect(response.body.title).toBeDefined();
  expect(response.body.description).toBeDefined();
};

export const thenNewsArticleShouldBeUpdatedSuccessfully = () => {
  expect(response.body).toHaveProperty('id');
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
  expect(response.body.message).toContain('not found');
};

// Export the app for use in tests
export const getApp = () => app;
export const getCreatedNewsId = () => createdNewsId;
