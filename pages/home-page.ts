import { Page, Locator } from '@playwright/test'
import { BasePage } from './base-page'
import { URLs } from '../constants/urls';
import SelectScanPage from './select-scan-page';


export default class HomePage extends BasePage {
    readonly confirmYourTimeZoneMessage: Locator
    readonly bookAScanButton: Locator
    readonly rescheduleOrCancelButton: Locator
    readonly noAppointmentsMessage: Locator
    readonly homeLink: Locator
    readonly reportsLink: Locator
    readonly invoicesLink: Locator
    readonly accountLink: Locator
    readonly signOut: Locator

    constructor(page: Page) {
        super(page)
        this.confirmYourTimeZoneMessage = page.getByText('Confirm your time zone')
        this.bookAScanButton = page.getByRole('button', { name: 'Book a Scan' })
        this.rescheduleOrCancelButton = page.getByRole('button', { name: 'Reschedule or Cancel' })
        this.noAppointmentsMessage = page.getByText('We have no appointments', { exact: false })
        this.homeLink = page.getByRole('link', { name: 'Home' })
        this.reportsLink = page.getByRole('link', { name: 'Reports' })
        this.invoicesLink = page.getByRole('link', { name: 'invoices' })
        this.accountLink = page.getByRole('link', { name: 'Account' })
        this.signOut = page.getByRole('button', { name: 'Sign Out' })
    }

    async confirmTimezoneIfExists(): Promise<void> {
        if (await this.confirmYourTimeZoneMessage.count()) {
            await this.page.getByRole('button', {name: 'Confirm'}).click()
        }
    }

    async cancelBookingIfExists(): Promise<void> {
        // Wait for the home page to settle on either the existing-booking or no-booking state.
        await Promise.race([
            this.rescheduleOrCancelButton.waitFor({ state: 'visible', timeout: 30000 }),
            this.noAppointmentsMessage.waitFor({ state: 'visible', timeout: 30000 }),
        ])

        const hasBooking = await this.rescheduleOrCancelButton.count() > 0
        if (!hasBooking) return

        await this.rescheduleOrCancelButton.click()
        await this.page.getByRole('button', { name: 'Cancel', exact: true }).click()
        await this.page.getByText('Another reason', { exact: true }).click()
        await this.page.getByRole('textbox', { name: 'Please enter your answer here' }).fill('N/A')
        await this.page.getByRole('button', { name: 'Cancel Scan' }).click()
        await this.page.getByRole('button', { name: 'Back to Dashboard' }).click()
        await this.page.waitForURL(URLs.home)
    }

    async bookAScan(): Promise<SelectScanPage> {
        await this.bookAScanButton.click()
        return new SelectScanPage(this.page)
    }

    async goto(): Promise<void> {
        await this.page.goto(URLs.home)
    }
}
