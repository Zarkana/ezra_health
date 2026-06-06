# Installation

- Install visual studio code
- Open a new terminal
- Excute `npm init playwright@latest`
    1. `y` for installing playwright packages
    2. `Enter` to choose `TypeScript` over `JavaScript`
    3. `Enter` default directory `tests`
    4. `n` for making a github actions workflow
    5. `y` for installing playwright browsers
- Create .env and add `EZRA_TEST_PASSWORD=` to it
- Run tests with `npx playwright test`

# Test Cases

## Assumptions
- The 3 step booking process is in scope, and login, health questionnaire, user facing portal, reports, invoices, account, and appointment reschedule / cancelation are out of scope for the test cases.
- Test cases with many possible permutations should not be listed out as separate test cases so that we can expand the total coverage within the 15 test case requirement.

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

# Found Product Bugs

These were observed while implementing the automation against the staging app.

## Available calendar slot becomes unavailable after Continue
Around every other run, a slot the calendar shows as available rejects with *"No available slots, please select another day"* once Continue is clicked. It seems to be a race condition exposed by automation speed, and is especially reproducible right after a cancellation, where the just-freed slot stays transiently unbookable for several seconds before the backend refreshes.

**Test handles it:** `ScheduleScanPage.scheduleNextAvailableDateTime()` cycles through every enabled date for up to 5 passes, waiting between passes for the backend to refresh availability.

## "We could not process your request" error screen
After enough back-to-back retries against the bug above, an error screen appears with the message *"We could not process your request"* and the booking flow fails entirely. Triggered by aggressive slot-retry attempts.

## DoB / Sex-at-birth fields sometimes don't render
A user can land on the Select Scan page with no active booking on the dashboard but *without* the two demographic fields at the top, the page behaves as if those fields have already been filled. Anything assuming those fields are present will hang or fail.

**Test handles it:** `SelectScanPage.fillDemographicFields()` waits for the page to render, then checks each field's visibility before filling it. Tests proceed cleanly whether the fields appear or not.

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
8. Validation => User should get logged out or have no access to medical questionnaire data

### API Test Steps
1. Execute the endpoint that requests the questionnaire data by passing an `encounterId`, but authenticate the request with another user's token
2. Validation => User should receive either a 401 or 403

## Part 2

HTTP requests from Part 1 for test case implementation.

## Part 3

The following endpoints should not be retrievable without the proper auth token.

GET https://stage-api.ezra.com/individuals/api/members
{
    "id": "0219fd26-a57d-45ca-a0c6-0c999e7286c2",
    "firstName": "Mikey",
    "lastName": "Lane",
    "email": "jsc941@gmail.com",
    "phoneNumber": "+18881111111",
    "createdOn": "2026-06-02T21:30:41.983Z",
    "birthday": "1950-04-05",
    "gender": "Male",
    "address": "5306 S. Warm River",
    "address2": "",
    "city": "Eagle",
    "state": "AK",
    "zip": "83666",
    "fullName": "Mikey Lane",
    "age": "76",
    "mnemonicId": 17785,
    "memberId": "#17785",
    "memberType": "(elided)",
    "termsOfService": true,
    "pronouns": null,
    "preferredName": null,
    "isTest": false,
    "externalPartnerId": null,
    "partnerUserId": null,
    "memberOfferType": null,
    "memberOfferPackage": null,
    "preferredTimeZoneConfirmed": true,
    "preferredTimeZone": "Mountain Standard Time",
    "preferredIANATimeZone": "America/Denver",
    "isVerified": false,
    "optInEmailNotifications": false,
    "optInPhoneNotifications": false,
    "functionId": null
}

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

## Part 3

- Hit every endpoint without authenticated and ensure I receive a 401 response
- Hit every endpoint authenticated with non-owner access and confirm 403
- Hit every endpoint authenticated with low access level and confirm 403
- Hit every endpoint authenticated with owning user and confirm 200
