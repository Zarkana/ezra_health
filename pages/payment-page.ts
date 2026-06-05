import { FrameLocator, Locator, Page } from '@playwright/test'
import { BasePage } from './base-page'
import { URLs } from '../constants/urls'
import BookingDetails from '../models/booking-details'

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
        // TODO: Return booking details from the payment page
        return { scanName: '', locationName: '', address: '', dateTime: '', total: 0 }
    }

    async confirmPayment(): Promise<void> {
        // Click near the top of the button to avoid any overlapping banner
        await this.continueButton.click({ position: { x: 65, y: 10 } })
    }

    async fillCardPaymentMethod(cardNumber: number, expiration: string, securityCode: number, country: string, zipCode: number): Promise<void> {
        await this.expandPaymentMethod('Card')
        await this.cardNumberField.fill(cardNumber.toString())
        await this.expirationDateField.fill(expiration)
        await this.securityCodeField.fill(securityCode.toString())
        await this.countryDropdown.selectOption(country)
        await this.zipCodeField.fill(zipCode.toString())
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
