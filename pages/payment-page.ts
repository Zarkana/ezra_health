import { FrameLocator, Locator, Page } from '@playwright/test'
import { BasePage } from './base-page'
import { URLs } from '../constants/urls'
import BookingDetails from '../models/booking-details'

export default class PaymentPage extends BasePage {
    // Card payment fields. Bank / Affirm / Klarna locators to be added when those flows are automated.
    readonly cardNumberField: Locator
    readonly expirationDateField: Locator
    readonly securityCodeField: Locator
    readonly countryDropdown: Locator
    readonly zipCodeField: Locator
    readonly continueButton: Locator
    readonly youreAlmostDoneMessage: Locator
    private readonly cardFrame: FrameLocator

    constructor(page: Page) {
        super(page)
        this.cardFrame = page.frameLocator('iframe[src*="elements-inner-accessory-target"]')
        this.cardNumberField = this.cardFrame.getByRole('textbox', { name: 'Card number' })
        this.expirationDateField = this.cardFrame.getByRole('textbox', { name: 'Expiration date MM / YY' })
        this.securityCodeField = this.cardFrame.getByRole('textbox', { name: 'Security code' })
        this.countryDropdown = this.cardFrame.getByLabel('Country')
        this.zipCodeField = this.cardFrame.getByRole('textbox', { name: 'ZIP code' })
        this.continueButton = page.getByRole('button', { name: 'Continue' })
        this.youreAlmostDoneMessage = page.getByText(`You're almost done`)
    }

    async collectBookingDetails(): Promise<BookingDetails> {
        const pricing = this.page.locator('.pricing-descriptions')
        await pricing.waitFor()
        const scanName = ((await pricing.locator('.__plan').textContent()) ?? '').trim()
        const locationName = ((await pricing.locator('.__center').textContent()) ?? '').trim()
        const address = (((await pricing.locator('.__address').textContent()) ?? '').trim()).replace(/\s+/g, ' ')
        const rawDateTime = ((await pricing.locator('.__date').textContent()) ?? '').trim()
        // Strip the trailing timezone (e.g. " EDT" or " EST") so it matches what we expect
        const dateTime = rawDateTime.replace(/\s+E[DS]T$/, '')
        const totalText = ((await pricing.locator('.__total .h4').textContent()) ?? '').trim()
        // Capture optional decimal so "$999" and "$999.00" would both parse correctly
        const totalMatch = totalText.match(/\$([\d,]+(?:\.\d+)?)/)
        const total = totalMatch ? parseFloat(totalMatch[1].replace(/,/g, '')) : 0
        return { scanName, locationName, address, dateTime, total }
    }

    async confirmPayment(): Promise<void> {
        // Click near the top of the button to avoid any overlapping banner
        await this.continueButton.click({ position: { x: 65, y: 10 } })
    }

    async fillCardPaymentMethod(cardNumber: string, expiration: string, securityCode: string, country: string, zipCode: string): Promise<void> {
        await this.expandPaymentMethod('Card')
        await this.cardNumberField.fill(cardNumber)
        await this.expirationDateField.fill(expiration)
        await this.securityCodeField.fill(securityCode)
        await this.countryDropdown.selectOption(country)
        await this.zipCodeField.fill(zipCode)
    }

    async expandPaymentMethod(paymentMethod: 'Card' | 'Bank' | 'Affirm' | 'Klarna'): Promise<void> {
        const button = this.cardFrame.locator('.p-AccordionButton').filter({ hasText: paymentMethod })
        if ((await button.getAttribute('aria-expanded')) === 'true') return

        // The accordion responds to keyboard Enter but ignores a regular click here
        await button.focus()
        await this.page.keyboard.press('Enter')

        // Confirm the section actually expanded
        await this.cardFrame.locator('.p-AccordionButton[aria-expanded="true"]')
            .filter({ hasText: paymentMethod })
            .waitFor({ timeout: 10000 })
    }

    async goto(): Promise<void> {
        await this.page.goto(URLs.payment)
    }
}
