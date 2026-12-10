@Homeowners @NewSubmission @PolicyIssuance @automated
Feature: Create and Issue Homeowners Dwelling Policy in Guidewire PolicyCenter

  As a PolicyCenter user
  I want to create a new person account and submit a Homeowners policy
  So that the policy can be quoted, bound and issued successfully

  Background:
    Given the user loads policy center data from json
    And the user launches Guidewire PolicyCenter
    And the user logs into PolicyCenter using valid credentials

  Scenario: Create account and issue a Homeowners dwelling policy in a single flow

    When the user navigates to "Actions" from the sidebar

    And the user selects "New Account"
      | First name | FN_Test01     |
      | Last name  | LN_Test01     |
      | Country    | United States |

    And click on the "Search" button

    Then no matching account records should be displayed

    When the user creates a new Person Account

    And enters the account information:
      | Home Phone    | 402-766-4101      |
      | Primary Email | test@hexaware.com |

    And enters the address information:
      | Address Line 1 | 116 May St |
      | City           | Altamont   |
      | Address Type   | Home       |

    And searches and selects organization using "Arm"

    And selects producer code "100-002541 Armstrong (Premier)"

    And updates the account

    Then the page title should contain the created account details

    And Verify the account number is displayed on the page

    When the user navigates to "Actions" from the sidebar

    And the user clicks on "New Submission"

    And selects product type Homeowners

    And user selects Policy Type as "Dwelling"

    And selects Coverage form as "HO3"

    And user selects the dwelling information as "Myself"

    When user selects the answer for Do you occupy this dwelling full time as Yes

    And proceeds to Policy Information screen

    And user enters date quote needed as "31.08.2026"

    And user clicks on next button

    When user enters file protection class dropdown as "Superior"

    And user clicks on next button

    And enters construction details:
      | Year Built        | 2020  |
      | Construction Type | Frame |

    And user clicks on next button

    And enters coverage details:
      | Coinsurance                      | 50%              |
      | Valuation Method                 | Replacement Cost |
      | Loss of Rental Income            | No               |
      | Prohibited Use - Civil Authority | 14 Days          |

    And user clicks on next button

    And user clicks on next button

    And user clicks on next button

    Then the Review screen should display the following policy details:
      | Product          | Homeowners       |
      | Policy Type      | Dwelling         |
      | Coverage Form    | HO3              |
      | Coinsurance      | 50%              |
      | Valuation Method | Replacement Cost |

    When the user clicks "Quote"

    Then the policy quote should be generated successfully

    And the quoted premium should be displayed

    When user clicks on Bind options

    And user selects issue policy

    And confirms policy issuance

    Then the policy should be bound successfully

    And a policy number should be generated