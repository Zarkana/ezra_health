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

    constructor(page: Page) {
        super(page)
        this.continueButton = page.getByRole('button', { name: 'Continue'})
        this.stateDropdown = page.locator('.city__selection .multiselect')
        this.findClosestLink = page.getByRole('button', { name: 'Find closest centers to me' })
        this.locations = page.locator('.location-cards')
    }

    // TODO: Base page iterate over collection of locators and click first with included text
    async selectLocation(text: string): Promise<void> {
        await this.locations.first().waitFor()
        await this.locations.getByText(text, { exact: true }).click()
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

        const maxAttempts = 20

        for (let attempts = 0; attempts < maxAttempts; attempts++) {
            const availableCount = await dateTimePicker.enabledDates.count()
            if (attempts >= availableCount) break

            await dateTimePicker.pickNextAvailableDate(attempts)
            await dateTimePicker.pickNextAvailableTime()
            await this.continueButton.click()

            // Use navigation to the payment page as the success signal.
            const booked = await this.page
                .waitForURL('**/reserve-appointment**', { timeout: 3000 })
                .then(() => true)
                .catch(() => false)

            if (booked) return new PaymentPage(this.page)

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
