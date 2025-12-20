Feature: News Management
  As an API user
  I want to manage news articles
  So that I can create, view, update and delete news

  Scenario: List all news
    Given there are news articles registered in the system
    When I make a GET request to "/news"
    Then I should receive a paginated list of news articles
    And the status code should be 200

  Scenario: List news with pagination
    Given there are multiple news articles in the system
    When I make a GET request to "/news?page=1&limit=5"
    Then I should receive exactly 5 news articles
    And the metadata should indicate page 1 with limit 5
    And the status code should be 200

  Scenario: Navigate to second page
    Given there are multiple news articles in the system
    When I make a GET request to "/news?page=2&limit=5"
    Then I should receive paginated results for page 2
    And the metadata should indicate page 2 with limit 5
    And the status code should be 200

  Scenario: Filter news by title
    Given there are news articles with different titles
    When I make a GET request to "/news?title=Breaking"
    Then I should only receive news articles with "Breaking" in the title
    And the status code should be 200

  Scenario: Filter news by description
    Given there are news articles with different descriptions
    When I make a GET request to "/news?description=sports"
    Then I should only receive news articles with "sports" in the description
    And the status code should be 200

  Scenario: Combine filters with pagination
    Given there are multiple news articles in the system
    When I make a GET request to "/news?page=1&limit=3&title=Test&description=article"
    Then I should receive filtered and paginated results
    And all results should match both title and description filters
    And the status code should be 200

  Scenario: Validate page parameter
    When I make a GET request to "/news?page=0"
    Then I should receive a 400 error
    And the message should indicate validation failure

  Scenario: Validate limit parameter
    When I make a GET request to "/news?limit=-5"
    Then I should receive a 400 error
    And the message should indicate validation failure

  Scenario: Find a news article by ID
    Given there is a news article with a valid ID
    When I make a GET request to "/news/{id}"
    Then I should receive the news article details
    And the status code should be 200

  Scenario: Create a new news article
    Given I have valid data for a news article
    When I make a POST request to "/news" with the data
    Then the news article should be created successfully
    And the status code should be 201

  Scenario: Fail to create news with invalid title
    Given I have data with a title that is too short
    When I make a POST request to "/news" with the data
    Then I should receive a 400 error
    And the message should indicate validation failure

  Scenario: Fail to create news with missing description
    Given I have data without a description
    When I make a POST request to "/news" with the data
    Then I should receive a 400 error
    And the message should indicate validation failure

  Scenario: Fail to create news with empty title
    Given I have data with an empty title
    When I make a POST request to "/news" with the data
    Then I should receive a 400 error
    And the message should indicate validation failure

  Scenario: Update an existing news article
    Given there is a news article with a valid ID
    And I have new data to update
    When I make a PUT request to "/news/{id}" with the data
    Then the news article should be updated successfully
    And the status code should be 200

  Scenario: Delete a news article
    Given there is a news article with a valid ID
    When I make a DELETE request to "/news/{id}"
    Then the news article should be removed from the system
    And the status code should be 204

  Scenario: Find non-existent news article
    Given there is no news article with the provided ID
    When I make a GET request to "/news/{id}"
    Then I should receive a 404 error
    And the message should indicate that the news article was not found
