import DateInfo from '../models/date-info'
import { LoginPage, HomePage, SelectScanPage, ScheduleScanPage, PaymentPage } from '../pages/index'
import { test, expect } from '@playwright/test'

test('user can book an MRI scan', async ({page}) => {
    const login = new LoginPage(page)
    await login.goto()
    await login.login('jsc941@gmail.com', 'hihTtXbf8JCKXxX')

    // TODO: Have functions return next page objects

    const home = new HomePage(page)
    await home.cancelBookingIfExists()
    await home.bookAScanButton.click()

    const selectScanPage = new SelectScanPage(page)
    await selectScanPage.dateOfBirthField.fill('04/05/1990')
    await selectScanPage.fillSexAtBirth('Male')
    await selectScanPage.selectScan('MRI Scan')
    await selectScanPage.continueButton.click()

    const scheduleScanPage = new ScheduleScanPage(page)
    // await scheduleScanPage.stateDropdown
    await scheduleScanPage.selectLocation('Park Ave')
    // TODO: Choose first available date, not hardcoded
    await scheduleScanPage.scheduleDates([
        new DateInfo('11:30 AM', 2, 'June', 2026)
    ])
    await scheduleScanPage.continueButton.click()

    const paymentPage = new PaymentPage(page)
    await paymentPage.fillCardPaymentMethod(4242424242424242, '7/26', 111, 'United States', 96700)
    await paymentPage.continueButton.click()
})

// test('a', ({page}) => {
    
// })

// test('b', ({page}) => {
    
// })