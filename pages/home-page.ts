import { Page, Locator } from '@playwright/test'
import { BasePage } from './base-page'
import { URLs } from '../constants/urls';


export default class LoginPage extends BasePage {
    readonly bookAScanButton: Locator
    // readonly cancelRescheduleBookingButton: Locator
    readonly homeLink: Locator
    readonly reportsLink: Locator
    readonly invoicesLink: Locator
    readonly accountLink: Locator
    readonly signOut: Locator

    constructor(page: Page) {
        super(page)
        this.bookAScanButton = page.getByRole('button', { name: 'Book a Scan'})
        this.homeLink = page.getByRole('link', { name: 'Home'})
        this.reportsLink = page.getByRole('link', { name: 'Reports'})
        this.invoicesLink = page.getByRole('link', { name: 'invoices'})
        this.accountLink = page.getByRole('link', { name: 'Account'})
        this.signOut = page.getByRole('button', { name: 'Sign Out'})
    }

    async goto(): Promise<void> {
        await this.page.goto(URLs.home)
    }
}
