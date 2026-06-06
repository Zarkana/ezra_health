# Installation

Requires Node.js 20.6 or higher.

```bash
git clone <this repo>
cd ezra_health
npm install
npx playwright install --with-deps
```

Create a `.env` file in the repo root with the test-account credentials:

```
EZRA_TEST_EMAIL=
EZRA_TEST_PASSWORD=
```

Run the suite:

```bash
npx playwright test
```

CI is set up in `.github/workflows/playwright.yml`. Both vars also need to be added as GitHub Actions secrets.

# Test Cases

## Assumptions
- **Within Test Case Scope**: The 3 step booking process is within scope
- **Outside Test Case Scope**: login, health questionnaire, user facing portal, reports, invoices, account, stripe validation, and appointment reschedule / cancelation
- Test cases with many possible permutations should not be listed out as separate test cases so that I can expand the total coverage within the 15 test case requirement.

## 15 Test Cases
1. User requesting a heart scan must answer yes to every question to proceed
2. User cannot select specific scans based on their age
3. User is unauthenticated after ~15 minutes of inactivity
4. User can book an MRI scan
5. Payment screen displays correct booking details
6. User can reserve an appointment with any payment method
7. Correct add-ons appear based on scan selection
8. Changing location unsets selected appointments
9. Scan selection + location requests the correct number of appointment bookings
10. Second scheduled appointment must be after the first
11. Rescheduling first selected appointment after the second automatically removes the second
12. Closest result appears first when selecting find closest centers to me
13. User can remove selected appointments on the schedule page
14. User can select appointment in future month
15. Booking process remembers date of birth and sex at birth

### Top 3 Rationale
#### Test Cases 1 & 2 
- Users must not be able to schedule a scan if it is not safe for them to do so.
- As tempting as it is to support the ability to book a basic MRI scan as the highest priority test case it is more important that customers are safe.
- I chose 1. to be higher priority than 2. because it seemed like an easier scenario to miss later on.
#### Test Case 3
- User privacy is critical in healthcare.
- knowing that a users account will logout after the timeout period of inactivity is a critical starting point for ensuring privacy.

### Stripe Test Cases
- I intentionally did not create test cases specifically for stripe outside of that it can succeed with a test credit card transaction
- I have no qualms with adding more stripe test cases, but as a 3rd party integration my primary concern is regarding test cases for changes introduced by my own engineering team
- If specific stripe related edge cases bubbled up I would add test cases, but other than being able to complete a test transaction, they are not high enough priority to break into my top 15

# Automation

The 3 test cases I chose to automated are as follows:

- **Test Case 4. User can book an MRI scan**:
  - This is the core happy path of the entire application
  - If booking is broken, the product is broken
  - I figured simply automating this would cover a majority of the things that can go wrong
- **Test Case 1. Heart-scan must answer yes to every question**:
  - This prevents a customer from booking a heart scan if it would be dangerous for them
  - I automated this because I felt at least one health related validation needed to be present
- **Test Case 5. Payment screen displays correct booking details**:
  - If a customer signs up after reviewing incorrect information the results could be disastorous and impact the company's reputation
  - e.g. incorrect price, incorrect location, incorrect date/time

**Reasons for not prioritizing automating the other test cases**:
- "User cannot select specific scans based on their age": This just seemed too similar to the heart-scan test to be worth including in the three
- "User is unauthenticated after ~15 minutes of inactivity": Although very important I assumed the assignment was for showcasing I could validate UI's and not make reviewers stare at their screen for 15 min :)
- All others below Test Case 5: I definitely have thoughts on how to test these, but just didn't feel they struck a balance between prioritization and showcased abilities

## Architecture Decisions

- My implementation uses Page Object Model for the pages it interacts with
  - Each booking screen has its own object under `pages/`
  - Certain high complexity components are split out separately under `pages/components/`
  - Some data models are stored in `models/` 
  - I chose to have the action that clicks the button that takes you to the next page return the next page object so that the automator does not have to manually create page objects prior to using them
- I put a test setup that is shared by all three tests in the same file using `test.beforeEach`
  - This helps with common setup needed prior to validation
  - It also helps reduce boilerplate
- I ingest user credentials (both `EZRA_TEST_EMAIL` and `EZRA_TEST_PASSWORD`) through `.env`
  - I recognize that this may be overkill for a demo test framework, but considering how seriously ezra takes its users privacy it seems like a good habit to foster
  - `tests/global-setup.ts` validates both env vars are set before any test runs
- CI is defined in `.github/workflows/playwright.yml` and is set to run on every PR and via `workflow_dispatch`
  - Credentials must come from GitHub Actions secrets

## Trade-offs and assumptions

- I did not choose to automate 3 health related test cases not because they are not critical, but because they are relatively easy to automate and I wanted to showcase more ability by automating the entire flow for one test
- All three tests share one staging account, which is why I set `fullyParallel: false` and also have to cancel any leftover booking at the start of every test
- I had to make `scheduleNextAvailableDateTime()` retry every enabled date for up to 5 passes due to the backend seemingly not being caught up to the frontend, see *Found Product Bugs* below
- The schedule-page and payment-page Continue button gets partially covered by a banner; so I click at `{x: 65, y: 10}` to click slightly above it
- Datetime timezone is normalized (`EDT/EST` stripped on the payment side) so the schedule-side and payment-side strings can be compared directly because I didn't want to assume the timezone prior if it wasn't already displayed

## What I'd add next

- I would automate all the health related validations that prevent users from proceeding with their scan selection
- Tests for the other test cases I did not automate
- Test that sets the geographical location in playwright and validates the "Find closest centers to me" button works
- I would create a data model that mapped locations to expect a certain number of appointment times
  - e.g. some require 3 possible times on one day, others require two separate appointments on different days
  - I was tempted to do this, but for the sake of time and complexity chose to hold back for now
- I would do more to validate the impact of add ons to scheduling
- A test account generator via an api so that the tests can run in parallel
- Use the api to clear bookings instead of clicking through the UI
- Add visual regression tooling for various pages such as the pricing/booking-details panel

# Found Product Bugs

I observed these while implementing the automation against the staging app.

## Available calendar slot becomes unavailable after Continue
Around every other run, a slot the calendar shows as available rejects with "No available slots, please select another day" once Continue is clicked. It seems to be a race condition exposed by automation speed, and is especially reproducible right after a cancellation, where the just-freed slot stays transiently unbookable for several seconds before the backend refreshes.

**How I handled it:** In `ScheduleScanPage.scheduleNextAvailableDateTime()`, I cycle through every enabled date for up to 5 passes, waiting between passes for the backend to refresh availability.

## "We could not process your request" error screen
After enough back-to-back retries against the bug above, an error screen appears with the message "We could not process your request" and the booking flow fails entirely. Triggered by aggressive slot-retry attempts.

**How I handled it:** I simply allow the test to fail because its a bug.

## DoB / Sex-at-birth fields sometimes don't render
A user can land on the Select Scan page with no active booking on the dashboard but without the two demographic fields at the top, the page behaves as if those fields have already been filled. Anything assuming those fields are present will hang or fail.

**How I handled it:** In `SelectScanPage.fillDemographicFields()`, I wait for the page to render, then check each field's visibility before filling it. The test proceeds cleanly whether the fields appear or not.

## Canceling the first of multiple bookings loses appointment times
Some scans require multiple appointments at the same location. If a user cancels the first appointment and reschedules it to a date after the second one, and then they cancel the first appointment a second time, it causes the avaiable appointment times to not display anymore.

**How I handled it:** While I did  not automate this yet, I did put in place a data structure to make it easier to handle it in the future.`ScheduleScanPage.scheduleDates(DateInfo[])` is defined as an array so that multiple datetime pickers can be interacted with.

# Privacy Integration Test

## Part 1 - Privacy integration test case

### User should not be able to access other user's data via modified encounterId

When beginning the medical questionnaire at the end of booking an appointment the url contains an `encounterId` in the query string. The user should not be able to modify this query param to be able to access another user's in progress or completed medical questionnaire answers.

### Manual Test Steps
1. Log in with a user
2. Complete a booking
3. Answer the first couple pages of the medical questionnaire
4. Copy the url with the `encounterId`
5. Log out
6. Log in with a different user
7. Access the copied url with the `encounterId` 
8. Validation =>
    - The questionnaire must not render
    - The underlying API call for that `encounterId` must return 403 Forbidden, not 401 since the user is authenticated, just not authorized
    - The UI should redirect to the second user's own dashboard with an access-denied state shown

### API Test Steps
1. Execute the endpoint that requests the questionnaire data by passing an `encounterId`, but authenticate the request with another user's token
2. Validation => Endpoint must return 403 for same reason as manual steps

## Part 2 - HTTP requests

The 3 HTTP requests that implement the Part 1 test case. UserA logs in, UserB logs in, UserB then tries to fetch UserA's questionnaire data using their own token plus UserA's `encounterId`.

### 1. UserA logs in

POST https://stage-api.ezra.com/individuals/api/auth/login
Content-Type: application/json
{
    "email": "user-a@example.com",
    "password": "<UserA password>"
}

Expected: 200. Capture `accessToken` from the response as `<UserA_token>`.

### 2. UserB logs in

POST https://stage-api.ezra.com/individuals/api/auth/login
Content-Type: application/json
{
    "email": "user-b@example.com",
    "password": "<UserB password>"
}

Expected: 200. Capture `accessToken` from the response as `<UserB_token>`.

### 3. UserB attempts to fetch UserA's questionnaire detail using UserA's encounterId

The `encounterId` comes from a known UserA submission (e.g. `f0eb3a08-2a23-4c1f-a60c-2785e78b4c68`, visible in the reference response below).

GET https://stage-api.ezra.com/diagnostics/api/medicaldata/forms/mq/submissions/3642bb18-7a81-44dd-8de3-e0276d53a278/detail?encounterId=<UserA_encounterId>
Authorization: Bearer <UserB_token>

Expected: 403 Forbidden. The body must not reveal anything about UserA's submission:
{
    "error": "Forbidden",
    "message": "Access denied"
}

A 200 with any of UserA's data in the body (`memberId`, `encounterId`, answers, dates) is the bug.

### Authorized owner responses

These are what the targeted endpoints return for the actual owner. UserB shouldn't see any of this with UserA's `encounterId`.

GET https://stage-api.ezra.com/diagnostics/api/medicaldata/prescreening/cac/c5fcc436-b37c-43ee-bc69-9cca0de1452a
{
    "answers": {
        "CacSymptoms": "no",
        "CoronaryHistory": "no",
        "CacPacemaker": "no",
        "PreviousCacScoreThreeYears": "no",
        "GatedCacStent": "no",
        "PreviousCacScoreOver400": "no"
    },
    "submittedBy": null,
    "createdOn": "2026-06-03T02:47:06.4033333Z"
}

GET https://stage-api.ezra.com/diagnostics/api/medicaldata/forms/mq/submissions/3642bb18-7a81-44dd-8de3-e0276d53a278/detail
{
    "mqSubmissions": [
        {
            "id": 7853,
            "medicalFormKey": "mq",
            "memberId": "0219fd26-a57d-45ca-a0c6-0c999e7286c2",
            "startedDate": "2026-06-03T02:47:18.5257271Z",
            "completedDate": null,
            "created": "2026-06-03T02:47:18.5257272Z",
            "encounterId": "f0eb3a08-2a23-4c1f-a60c-2785e78b4c68"
        }
    ],
    "isFirstMQ": true
}


GET https://stage-api.ezra.com/diagnostics/api/medicaldata/forms/mq/submissions/8093/data
[
    {
        "key": "abnormalFindingDescription",
        "value": null,
        "hasAnswer": false,
        "isAutoFill": null
    },
    {
        "key": "address",
        "value": null,
        "hasAnswer": false,
        "isAutoFill": null
    },
    {
        "key": "allergies",
        "value": null,
        "hasAnswer": false,
        "isAutoFill": null
    },
    {
        "key": "bloodPressureReadings",
        "value": null,
        "hasAnswer": false,
        "isAutoFill": null
    },
    ...
]

## Part 3 - Managing security of endpoints

### Approach
I would implement an integration testing framework that does the following:

- Hit every endpoint without authentication and confirm 401
- Hit every endpoint authenticated as a non-owner and confirm 403
- Hit every endpoint authenticated with low access level and confirm 403
- Hit every endpoint authenticated as the owning user and confirm 200

For endpoints returning sensitive payloads, diff the owner vs non-owner response body to confirm the non-owner doesn't see fields they shouldn't.

### Trade-offs and Risks

- Contract checks are fast and broad but don't inspect the response body
- I'd have to add new endpoints to tests when they are added. I could mitigate this by generating a script that queries the endpoints and logs warnings when a test is missing
- The suite has to be deterministic enough to be required on every PR, as imo a flaky security test that gets skipped is worse than no test
- Test accounts and fixture data must be synthetic due to HIPAA considerations. Real PHI in the test infrastructure is itself a liability
- A 200 proves the request succeeded, but not necessarily that the right data was returned
- New endpoints added without registration in the suite escape coverage
- Auth behavior can diverge between environments (feature flags, middleware order). Periodic prod runs with read-only test accounts catch this
