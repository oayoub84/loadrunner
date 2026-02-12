Feature: Example Feature
  Scenario: Validate Google Page Title
    Given I open the browser
    When I navigate to "https://www.google.com"
    Then the page title should verify "Google"
