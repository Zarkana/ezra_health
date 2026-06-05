import { LoginPage, HomePage, SelectScanPage, ScheduleScanPage, PaymentPage } from '../pages/index'
import { test, expect } from '@playwright/test'

// Known issues:
// "No available slots": around every other run a calendar slot will show as available but then turn 
// into "No available slots" after clicking Continue, because the slot is no 
// longer bookable by the time it's confirmed. This is probably a race condition due to the automation's speed.
// "Failed": 
test('user can book an MRI scan', async ({page}) => {
    const loginPage = new LoginPage(page)
    await loginPage.goto()
    const homePage = await loginPage.login('jsc941@gmail.com', 'hihTtXbf8JCKXxX')
    await homePage.cancelBookingIfExists()
    const selectScanPage = await homePage.bookAScan()

    await selectScanPage.dateOfBirthField.fill('04/05/1990')
    await selectScanPage.fillSexAtBirth('Male')
    await selectScanPage.selectScan('MRI Scan')
    const scheduleScanPage = await selectScanPage.continue()

    await scheduleScanPage.selectLocation('Park Ave')
    const paymentPage = await scheduleScanPage.scheduleNextAvailableDateTime()

    await paymentPage.fillCardPaymentMethod(4242424242424242, '7/26', 111, 'United States', 96700)
    await paymentPage.continueButton.click()

    await expect(page.getByText(`You're almost done`)).toBeVisible()
})

test.skip('User requesting a heart scan must answer yes to every question to proceed', async ({ page }) => {
    // TODO: implement test body
})

test.skip('Payment screen displays correct booking details', async ({ page }) => {
    // TODO: implement test body and rename
})