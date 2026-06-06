import { test, expect } from '@playwright/test'
import { LoginPage, HomePage, SelectScanPage, ScheduleScanPage, PaymentPage } from '../pages/index'
import BookingDetails from '../models/booking-details'

// Presence of both validated by tests/global-setup.ts before any test runs.
const EMAIL = process.env.EZRA_TEST_EMAIL!
const PASSWORD = process.env.EZRA_TEST_PASSWORD!

// Shared setup: log in, clear any prior state, and land on the scan-selection
// page with demographic fields filled. Assigned in beforeEach so each test
// gets a fresh instance bound to its own page fixture.
let selectScanPage: SelectScanPage

test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page)
    await loginPage.goto()
    const homePage = await loginPage.login(EMAIL, PASSWORD)
    await homePage.confirmTimezoneIfExists()
    await homePage.cancelBookingIfExists()
    selectScanPage = await homePage.bookAScan()
    await selectScanPage.fillDemographicFields('Male', '04/05/1990')
})

test('user can book an MRI scan', async () => {
    await selectScanPage.selectScan('MRI Scan')
    const scheduleScanPage = await selectScanPage.continue()

    await scheduleScanPage.selectLocation('Park Ave')
    const paymentPage = await scheduleScanPage.scheduleNextAvailableDateTime()

    await paymentPage.fillCardPaymentMethod('4242424242424242', '7/26', '111', 'United States', '96700')
    await paymentPage.confirmPayment()

    await paymentPage.youreAlmostDoneMessage.waitFor()
    await expect(paymentPage.youreAlmostDoneMessage).toBeVisible()
})

test('User requesting a heart scan must answer yes to every question to proceed', async () => {
    await selectScanPage.selectScan('Heart CT Scan')
    await selectScanPage.continue()
    await selectScanPage.heartMriQuestionnaire.answerNoToAllQuestions()
    await selectScanPage.heartMriQuestionnaire.answerYesToFirstQuestion()
    await selectScanPage.heartMriQuestionnaire.submit()

    await expect(selectScanPage.heartMriQuestionnaire.productNotForYouMessage).toBeVisible()
})

test('Payment screen displays correct booking details', async () => {
    const bookingDetails: BookingDetails = {
        scanName: 'MRI Scan',
        locationName: 'Park Ave',
        address: '',
        dateTime: '',
        total: 0,
    }
    bookingDetails.total = await selectScanPage.getScanPrice(bookingDetails.scanName)
    await selectScanPage.selectScan(bookingDetails.scanName)
    const scheduleScanPage = await selectScanPage.continue()

    await scheduleScanPage.selectLocation(bookingDetails.locationName)
    bookingDetails.address = await scheduleScanPage.getLocationAddress(bookingDetails.locationName)
    const paymentPage = await scheduleScanPage.scheduleNextAvailableDateTime()
    bookingDetails.dateTime = scheduleScanPage.selectedDateTime

    const finalBookingDetails = await paymentPage.collectBookingDetails()
    expect(bookingDetails).toEqual(finalBookingDetails)
})