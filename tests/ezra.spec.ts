import { LoginPage, HomePage, SelectScanPage, ScheduleScanPage, PaymentPage } from '../pages/index'
import { test, expect } from '@playwright/test'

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
    // TODO: Choose first available date, not hardcoded
    // await scheduleScanPage.scheduleDates([
    //     new DateInfo('11:30 AM', 2, 'June', 2026)
    // ])
    // Based on number of dates required do this multiple times
    const paymentPage = await scheduleScanPage.scheduleNextAvailableDateTime()
    await paymentPage.fillCardPaymentMethod(4242424242424242, '7/26', 111, 'United States', 96700)
    await paymentPage.continueButton.click()

    await paymentPage.page.getByText(`You're almost done`).waitFor()
    await expect(paymentPage.page.getByText(`You're almost done`)).toBeVisible()
})

// test('a', ({page}) => {
    
// })

// test('b', ({page}) => {
    
// })