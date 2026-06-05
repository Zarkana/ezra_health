import { LoginPage, HomePage, SelectScanPage, ScheduleScanPage, PaymentPage } from '../pages/index'
import { test, expect } from '@playwright/test'

// Presence validated by tests/global-setup.ts before any test runs.
const PASSWORD = process.env.EZRA_TEST_PASSWORD!

/*
Known product bugs:

"No available slots": around every other run a calendar slot will show as available but then turn
into "No available slots" after clicking Continue, because the slot is no longer bookable by the 
time it's confirmed. This is probably a race condition due to the automation's speed.

 "We could not process your request": After so many times searching for new available times due to the above 
issue, an error screen appears stating that "We could not process your request".
*/

test('user can book an MRI scan', async ({page}) => {
    const loginPage = new LoginPage(page)
    await loginPage.goto()
    const homePage = await loginPage.login('jsc942@gmail.com', PASSWORD)
    // Confirm your time zone
    await homePage.confirmTimezoneIfExists()
    await homePage.cancelBookingIfExists()
    const selectScanPage = await homePage.bookAScan()

    await selectScanPage.fillDemographicFields('Male', '04/05/1990')
    await selectScanPage.selectScan('MRI Scan')
    const scheduleScanPage = await selectScanPage.continue()

    await scheduleScanPage.selectLocation('Park Ave')
    const paymentPage = await scheduleScanPage.scheduleNextAvailableDateTime()

    await paymentPage.fillCardPaymentMethod(4242424242424242, '7/26', 111, 'United States', 96700)
    await paymentPage.continueButton.click({ position: { x: 65, y: 10 } })

    const youreAlmostDoneMessage = page.getByText(`You're almost done`)
    await youreAlmostDoneMessage.waitFor()
    await expect(youreAlmostDoneMessage).toBeVisible()
})

test('User requesting a heart scan must answer yes to every question to proceed', async ({ page }) => {
    const loginPage = new LoginPage(page)
    await loginPage.goto()
    const homePage = await loginPage.login('jsc942@gmail.com', PASSWORD)
    await homePage.confirmTimezoneIfExists()
    await homePage.cancelBookingIfExists()
    const selectScanPage = await homePage.bookAScan()

    await selectScanPage.fillDemographicFields('Male', '04/05/1990')
    await selectScanPage.selectScan('Heart CT Scan')
    await selectScanPage.continue()
    await selectScanPage.heartMriQuestionnaire.answerYesToAllQuestions()
    await selectScanPage.heartMriQuestionnaire.answerNoToFirstQuestion()
    const scheduleScanPage =  await selectScanPage.heartMriQuestionnaire.submit()

    await expect(selectScanPage.heartMriQuestionnaire.productNotForYouMessage).toBeVisible()
    scheduleScanPage.goto()


    await scheduleScanPage.selectLocation('Park Ave')
    const paymentPage = await scheduleScanPage.scheduleNextAvailableDateTime()

    await paymentPage.fillCardPaymentMethod(4242424242424242, '7/26', 111, 'United States', 96700)
    await paymentPage.continueButton.click()

    await expect(page.getByText(`You're almost done`)).toBeVisible()
})

test.skip('Payment screen displays correct booking details', async ({ page }) => {
    // TODO: implement test body and rename
})