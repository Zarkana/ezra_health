import { Page, Locator } from '@playwright/test'
import { BasePage } from './base-page'
import { URLs } from '../constants/urls';
import HomePage from './home-page';


export default class LoginPage extends BasePage {
    readonly signInMessage: Locator
    readonly usernameField: Locator
    readonly passwordField: Locator
    readonly submitButton: Locator
    readonly acceptCookiesButton: Locator

    constructor(page: Page) {
        super(page)
        this.signInMessage = page.getByText('Please sign in to your account')
        this.usernameField = page.getByRole('textbox', { name: 'Email' })
        this.passwordField = page.getByRole('textbox', { name: 'Password' })
        this.submitButton = page.getByRole('button', { name: 'Submit' })
        this.acceptCookiesButton = page.getByRole('button', { name: 'Accept' })
    }

    async login(username: string, password: string): Promise<HomePage> {
        await this.acceptCookiesButton.waitFor()
        await this.acceptCookiesButton.click()
        await this.usernameField.fill(username)
        await this.passwordField.fill(password)
        await this.submitButton.click()
        await this.page.waitForURL(URLs.home)
        return new HomePage(this.page)
    }

    async goto(): Promise<void> {
        await this.page.goto(URLs.login)
    }
}
