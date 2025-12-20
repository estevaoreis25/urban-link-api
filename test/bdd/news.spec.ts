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
  whenIMakeGetRequestWithPagination,
  whenIMakeGetRequestWithTitleFilter,
  whenIMakeGetRequestWithDescriptionFilter,
  whenIMakeGetRequestWithAllFilters,
  thenIShouldReceivePaginatedResponse,
  thenMetadataShouldBeCorrect,
  thenDataArrayShouldHaveLength,
  thenAllItemsShouldMatchTitleFilter,
  thenAllItemsShouldMatchDescriptionFilter,
  thenIShouldReceiveNewsDetails,
  thenNewsArticleShouldBeCreatedSuccessfully,
  thenNewsArticleShouldBeUpdatedSuccessfully,
  thenNewsArticleShouldBeRemoved,
  thenStatusCodeShouldBe,
  thenIShouldReceive404Error,
  thenMessageShouldIndicateNewsNotFound,
  cleanNewsDatabase,
} from './steps/news.steps';

describe('BDD: News Management', () => {
  beforeAll(async () => {
    await setupApp();
  });

  afterAll(async () => {
    await teardownApp();
  });

  describe('Scenario: List all news', () => {
    beforeEach(async () => {
      await cleanNewsDatabase();
    });

    it('should return list of news articles with status 200', async () => {
      await givenThereAreNewsArticlesInTheSystem();
      await whenIMakeGetRequestToNews();
      thenIShouldReceivePaginatedResponse();
      thenStatusCodeShouldBe(200);
    });
  });

  describe('Scenario: List news with pagination', () => {
    beforeEach(async () => {
      await cleanNewsDatabase();
    });

    it('should return paginated results with correct metadata', async () => {
      // Criar exatamente 15 notícias para o teste
      for (let i = 1; i <= 15; i++) {
        await whenIMakePostRequestWithData({
          title: `Pagination Test Article ${i}`,
          description: `Description for pagination test article number ${i} with enough content`,
        });
      }

      await whenIMakeGetRequestWithPagination(1, 5);
      thenIShouldReceivePaginatedResponse();
      thenMetadataShouldBeCorrect(1, 5);
      thenDataArrayShouldHaveLength(5);
      thenStatusCodeShouldBe(200);
    });

    it('should return second page with correct pagination', async () => {
      await whenIMakeGetRequestWithPagination(2, 5);
      thenIShouldReceivePaginatedResponse();
      thenMetadataShouldBeCorrect(2, 5);
      thenStatusCodeShouldBe(200);
    });

    it('should use default pagination when no params provided', async () => {
      await whenIMakeGetRequestToNews();
      thenIShouldReceivePaginatedResponse();
      thenMetadataShouldBeCorrect(1, 10);
      thenStatusCodeShouldBe(200);
    });
  });

  describe('Scenario: Filter news by title', () => {
    beforeEach(async () => {
      await cleanNewsDatabase();
    });

    it('should return only news matching title filter', async () => {
      await whenIMakePostRequestWithData({
        title: 'Breaking News Today',
        description: 'Important breaking news about current events',
      });
      await whenIMakePostRequestWithData({
        title: 'Sports Update',
        description: 'Latest sports scores and news from around the world',
      });

      await whenIMakeGetRequestWithTitleFilter('Breaking');
      thenIShouldReceivePaginatedResponse();
      thenAllItemsShouldMatchTitleFilter('Breaking');
      thenStatusCodeShouldBe(200);
    });

    it('should perform case-insensitive title search', async () => {
      await whenIMakeGetRequestWithTitleFilter('breaking');
      thenIShouldReceivePaginatedResponse();
      thenAllItemsShouldMatchTitleFilter('breaking');
      thenStatusCodeShouldBe(200);
    });
  });

  describe('Scenario: Filter news by description', () => {
    beforeEach(async () => {
      await cleanNewsDatabase();
    });

    it('should return only news matching description filter', async () => {
      await whenIMakePostRequestWithData({
        title: 'Sports News',
        description: 'Latest sports scores and updates',
      });

      await whenIMakeGetRequestWithDescriptionFilter('sports');
      thenIShouldReceivePaginatedResponse();
      thenAllItemsShouldMatchDescriptionFilter('sports');
      thenStatusCodeShouldBe(200);
    });
  });

  describe('Scenario: Combine filters with pagination', () => {
    beforeEach(async () => {
      await cleanNewsDatabase();
    });

    it('should apply both filters and pagination correctly', async () => {
      // Criar notícias que correspondem aos filtros
      for (let i = 1; i <= 5; i++) {
        await whenIMakePostRequestWithData({
          title: `Test Article ${i}`,
          description: `This is article number ${i} with test content`,
        });
      }

      await whenIMakeGetRequestWithAllFilters(1, 3, 'Test', 'article');
      thenIShouldReceivePaginatedResponse();
      thenMetadataShouldBeCorrect(1, 3);
      thenAllItemsShouldMatchTitleFilter('Test');
      thenAllItemsShouldMatchDescriptionFilter('article');
      thenStatusCodeShouldBe(200);
    });
  });

  describe('Scenario: Validate pagination parameters', () => {
    it('should return 400 when page is less than 1', async () => {
      await whenIMakeGetRequestWithPagination(0, 10);
      thenStatusCodeShouldBe(400);
    });

    it('should return 400 when limit is less than 1', async () => {
      await whenIMakeGetRequestWithPagination(1, 0);
      thenStatusCodeShouldBe(400);
    });

    it('should return 400 when limit is negative', async () => {
      await whenIMakeGetRequestWithPagination(1, -5);
      thenStatusCodeShouldBe(400);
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
