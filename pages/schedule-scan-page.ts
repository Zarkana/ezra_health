import { Page, Locator } from '@playwright/test'
import { BasePage } from './base-page'
import { URLs } from '../constants/urls';
import DateTimePicker from './components/date-time-picker';
import DateInfo from '../models/date-info';
import { PaymentPage } from '.';


export default class ScheduleScanPage extends BasePage {
    readonly continueButton: Locator
    readonly stateDropdown: Locator
    readonly findClosestLink: Locator
    readonly locations: Locator
    selectedDateTime: string = ''

    constructor(page: Page) {
        super(page)
        this.continueButton = page.getByRole('button', { name: 'Continue' })
        this.stateDropdown = page.locator('.city__selection .multiselect')
        this.findClosestLink = page.getByRole('button', { name: 'Find closest centers to me' })
        this.locations = page.locator('.location-cards')
    }

    async selectLocation(text: string): Promise<void> {
        await this.locations.first().waitFor()
        await this.locations.getByText(text, { exact: true }).click()
    }

    // Reads the street address shown on the location card whose name matches.
    async getLocationAddress(name: string): Promise<string> {
        const card = this.page.locator('.location-card').filter({
            has: this.page.locator('.location-card__name', { hasText: name }),
        })
        const raw = (await card.locator('.location-card__street').textContent()) ?? ''
        // Collapse runs of whitespace — the payment-page version of the
        // same address sometimes contains an extra space after the comma.
        return raw.trim().replace(/\s+/g, ' ')
    }

    // Reads the currently picked date+time from the "You have selected" pane.
    // Format example: "Jun 10, 2026 • 1:00 PM" (no timezone — that's only on the payment page).
    async getSelectedDateTime(): Promise<string> {
        const selected = this.page.locator('.bookings__individual-booking button.--selected').first()
        return ((await selected.textContent()) ?? '').trim()
    }

    async findLocationOnMap(location: Locator): Promise<void> {
        await this.locations.getByText('View on map').click()
    }

    async scheduleNextAvailableDate(): Promise<void> {
        const dateTimePicker = new DateTimePicker(this)
        await dateTimePicker.pickNextAvailableDate()
    }

    async scheduleNextAvailableDateTime(): Promise<PaymentPage> {
        const dateTimePicker = new DateTimePicker(this)
        await dateTimePicker.enabledDates.first().waitFor({ state: 'visible', timeout: 15000 })

        const maxPasses = 5

        // Each pass tries every enabled date once
        for (let pass = 0; pass < maxPasses; pass++) {
            const enabledCount = await dateTimePicker.enabledDates.count()
            let anyDateHadTimes = false

            for (let i = 0; i < enabledCount; i++) {
                await dateTimePicker.pickNextAvailableDate(i)

                const hasTimes = await dateTimePicker.pickNextAvailableTime()
                if (!hasTimes) continue
                anyDateHadTimes = true

                // Capture the picked slot before we navigate away from the schedule page
                this.selectedDateTime = await this.getSelectedDateTime()

                // Click near the top of the button to avoid the "slot unavailable" banner
                await this.continueButton.click({ position: { x: 65, y: 10 } })

                // Navigation to the payment page means the booking was accepted
                const booked = await this.page
                    .waitForURL('**/reserve-appointment**', { timeout: 3000 })
                    .then(() => true)
                    .catch(() => false)
                if (booked) return new PaymentPage(this.page)

                // Wait for the calendar to finish re-rendering before retrying
                await dateTimePicker.enabledDates.first().waitFor({ state: 'visible', timeout: 15000 })
            }

            // No date had any times, the calendar is empty
            if (!anyDateHadTimes) {
                break
            }

            // Wait before the next pass
            await this.page.waitForTimeout(3000)
        }

        throw new Error('Could not book an appointment: no available date/time slot found')
    }

    async scheduleDates(dates: DateInfo[]): Promise<void> {
        for(const dateInfo of dates) {
            const dateTimePicker = new DateTimePicker(this)
            await dateTimePicker.pickDateTime(dateInfo)
        }
    }

    async goto(): Promise<void> {
        await this.page.goto(URLs.scheduleScan)
    }
}
