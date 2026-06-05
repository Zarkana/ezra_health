import { Locator, Page } from '@playwright/test'
import { BasePage } from './base-page'
import { URLs } from '../constants/urls'
import DateInfo from '../models/date-info'
import DateTimePicker from './components/date-time-picker'

export default class paymentPage extends BasePage {
    
    // Card payment

    readonly cardNumberField: Locator
    readonly expirationDateField: Locator
    readonly securityCodeField: Locator
    readonly countryDropdown: Locator
    readonly zipCodeField: Locator

    //  Bank

    // TODO: Add fields

    // Affirm

    // TODO: Add fields

    // Klarna

    // TODO: Add fields

    readonly continueButton: Locator

    constructor(page: Page) {
        super(page)
        this.cardNumberField = page.frameLocator('iframe[src*="elements-inner-accessory-target"]').getByRole('textbox', { name: 'Card number' })
        this.expirationDateField = page.frameLocator('iframe[src*="elements-inner-accessory-target"]').getByRole('textbox', { name: 'Expiration date MM / YY' })
        this.securityCodeField = page.frameLocator('iframe[src*="elements-inner-accessory-target"]').getByRole('textbox', { name: 'Security code' })
        this.countryDropdown = page.frameLocator('iframe[src*="elements-inner-accessory-target"]').getByLabel('Country')
        this.zipCodeField = page.frameLocator('iframe[src*="elements-inner-accessory-target"]').getByRole('textbox', { name: 'ZIP code' })

        this.continueButton = page.getByRole('button', { name: 'Continue'})
    }

    async fillCardPaymentMethod(cardNumber: number, expiration: string, securityCode: number, country: string, zipCode: number): Promise<void> {
        await this.expandPaymentMethod('Card')
        await this.cardNumberField.fill(cardNumber.toString())
        await this.expirationDateField.fill(expiration)
        await this.securityCodeField.fill(securityCode.toString())
        await this.countryDropdown.selectOption(country)
        await this.zipCodeField.fill(zipCode.toString())
    }

    async expandPaymentMethod(
        paymentMethod: 'Card' | 'Bank' | 'Affirm' | 'Klarna'
    ): Promise<void> {
        const frame = this.page.frameLocator('iframe[src*="elements-inner-accessory-target"]')
        const button = frame.locator('.p-AccordionButton').filter({ hasText: paymentMethod })

        // Already expanded — nothing to do (and avoid toggling it shut).
        if ((await button.getAttribute('aria-expanded')) === 'true') return

        await button.focus()
        await this.page.keyboard.press('Enter')

        // Confirm the section actually expanded.
        await frame.locator('.p-AccordionButton[aria-expanded="true"]')
            .filter({ hasText: paymentMethod })
            .waitFor({ timeout: 10000 })
    }

    async goto(): Promise<void> {
        await this.page.goto(URLs.payment)
    }
}
