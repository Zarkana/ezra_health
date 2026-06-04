## Installation

- Install visual studio code
- Open a new terminal
- Excute `npm init playwright@latest`
    1. `y` for installing playwright packages
    2. `Enter` to choose `TypeScript` over `JavaScript`
    3. `Enter` default directory `tests`
    4. `n` for making a github actions workflow
    5. `y` for installing playwright browsers

## Test Cases

### Assumptions
- The 3 step booking process is in scope, and login, health questionnaire, user facing portal, reports, invoices, account, and appointment reschedule / cancelation are out of scope for the test cases.
- Test cases with many possible permutations should not be listed out as separate test cases so that we can expand the total coverage within the 15 test case requirement.

### Cases
1. User can book a scan
2. Correct add-ons appear based on scan selection.
2. User must answer questionnaire to proceed with heart scan
3. User cannot proceed with heart scan when answering no to any question
4. Scan selection + location requests the correct number of appointment bookings
5. User cannot select specific scans based on their age 38-85
6. User can reserve an appointment with any payment method
7. Payment screen displays correct booking details
8. User must enter a valid date
9. Second scheduled appointment must be after the first
10. User with two selected appointments can cancel first appointment
11. User that resets first selected appointment for after second must reset second
12. Changing location unsets selected appointments
13. Closest result appears first when selecting find closest centers to me
14. User is unauthenticated after ~15 minutes of inactivity
15. Booking process remembers date of birth and sex at birth.

User can save their information for faster checkout
Switching payment options preserves date entered into other paymment options
USer can select appointment in future month

## Privacy Integration Test


### Part 1 - Privacy integration test case

User cannot access another user's data by changing their encounterId in the query params.

### Part 2

{
    "EncryptionType": "KMS",
    "SequenceNumber": "49667503097834621706758065180821454327683047055878528690",
    "ShardId": "shardId-000000000491"
}

{
    "id": "0219fd26-a57d-45ca-a0c6-0c999e7286c2",
    "firstName": "Mikey",
    "lastName": "Lane",
    "email": "jsc941@gmail.com",
    "phoneNumber": "+18881111111",
    "createdOn": "2026-06-02T21:30:41.983Z",
    "birthday": "1950-04-05",
    "gender": "Female",
    "address": "4305 N. Cool River",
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

### Part 3

My initial thought process is to hit every endpoint unauthenticated and ensure I receive a 401 response. Then after being authenticated I would hit these endpoints with different levels of user authorization to trigger 200s and 403s for the respective cases.