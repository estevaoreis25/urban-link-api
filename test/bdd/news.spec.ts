import {
  setupApp,
  teardownApp,
  givenThereAreNewsArticlesInTheSystem,
  givenThereIsANewsArticleWithValidId,
  givenThereIsNoNewsArticleWithId,
  givenIHaveValidNewsData,
  givenIHaveNewDataToUpdate,
  whenIMakeGetRequestToNews,
  whenIMakeGetRequestToNewsById,
  whenIMakePostRequestWithData,
  whenIMakePutRequestWithData,
  whenIMakeDeleteRequest,
  thenIShouldReceiveListOfNews,
  thenIShouldReceiveNewsDetails,
  thenNewsArticleShouldBeCreatedSuccessfully,
  thenNewsArticleShouldBeUpdatedSuccessfully,
  thenNewsArticleShouldBeRemoved,
  thenStatusCodeShouldBe,
  thenIShouldReceive404Error,
  thenMessageShouldIndicateNewsNotFound,
} from './steps/news.steps';

describe('BDD: News Management', () => {
  beforeAll(async () => {
    await setupApp();
  });

  afterAll(async () => {
    await teardownApp();
  });

  describe('Scenario: List all news', () => {
    it('should return list of news articles with status 200', async () => {
      await givenThereAreNewsArticlesInTheSystem();
      await whenIMakeGetRequestToNews();
      thenIShouldReceiveListOfNews();
      thenStatusCodeShouldBe(200);
    });
  });

  describe('Scenario: Find a news article by ID', () => {
    it('should return news article details with status 200', async () => {
      await givenThereIsANewsArticleWithValidId();
      await whenIMakeGetRequestToNewsById();
      thenIShouldReceiveNewsDetails();
      thenStatusCodeShouldBe(200);
    });
  });

  describe('Scenario: Create a new news article', () => {
    it('should create news article successfully and return status 201', async () => {
      const data = givenIHaveValidNewsData();
      await whenIMakePostRequestWithData(data);
      thenNewsArticleShouldBeCreatedSuccessfully();
      thenStatusCodeShouldBe(201);
    });

    it('should return 400 Bad Request when title is too short', async () => {
      const invalidData = { title: 'AB', description: 'Valid description here' };
      await whenIMakePostRequestWithData(invalidData);
      thenStatusCodeShouldBe(400);
    });

    it('should return 400 Bad Request when description is missing', async () => {
      const invalidData = { title: 'Valid Title' };
      await whenIMakePostRequestWithData(invalidData);
      thenStatusCodeShouldBe(400);
    });

    it('should return 400 Bad Request when title is empty', async () => {
      const invalidData = { title: '', description: 'Valid description here' };
      await whenIMakePostRequestWithData(invalidData);
      thenStatusCodeShouldBe(400);
    });

    it('should return 400 Bad Request when description is too short', async () => {
      const invalidData = { title: 'Valid Title', description: 'Short' };
      await whenIMakePostRequestWithData(invalidData);
      thenStatusCodeShouldBe(400);
    });
  });

  describe('Scenario: Update an existing news article', () => {
    it('should update news article successfully and return status 200', async () => {
      await givenThereIsANewsArticleWithValidId();
      const data = givenIHaveNewDataToUpdate();
      await whenIMakePutRequestWithData(data);
      thenNewsArticleShouldBeUpdatedSuccessfully();
      thenStatusCodeShouldBe(200);
    });
  });

  describe('Scenario: Delete a news article', () => {
    it('should remove news article successfully and return status 204', async () => {
      await givenThereIsANewsArticleWithValidId();
      await whenIMakeDeleteRequest();
      thenNewsArticleShouldBeRemoved();
    });
  });

  describe('Scenario: Find non-existent news article', () => {
    it('should return 404 error with appropriate message', async () => {
      givenThereIsNoNewsArticleWithId();
      await whenIMakeGetRequestToNewsById();
      thenIShouldReceive404Error();
      thenMessageShouldIndicateNewsNotFound();
    });
  });
});
