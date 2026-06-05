import { Locator } from '@playwright/test'
import ScheduleScanPage from '../schedule-scan-page';
import DateInfo from '../../models/date-info';


export default class DateTimePicker {
    readonly scheduleScanPage: ScheduleScanPage
    readonly dates: Locator
    readonly enabledDates: Locator
    readonly times: Locator
    readonly calendarTitle: Locator
    readonly prevMonthButton: Locator
    readonly nextMonthButton: Locator

    constructor(scheduleScanPage: ScheduleScanPage) {
        this.scheduleScanPage = scheduleScanPage
        const page = scheduleScanPage.page
        this.calendarTitle = page.locator('.calendar-title')
        this.prevMonthButton = this.calendarTitle.locator('.arrows').getByRole('button').nth(0)
        this.nextMonthButton = this.calendarTitle.locator('.arrows').getByRole('button').nth(1)
        this.dates = page.locator('//*[contains(@class, "vc-day-content")]/div[2]')
        this.enabledDates = page.locator('.vuecal__cell:not(.vuecal__cell--disabled):not(.vuecal__cell--out-of-scope) .vc-day-content')
        this.times = page.locator('.appointments__individual-appointment')
    }

    async pickDateTime(dateInfo: DateInfo): Promise<void> {
        await this.pickDate(dateInfo)
        await this.pickTime(dateInfo.time)
    }

    // Walks forward through months until an enabled date exists at `index`.
    async pickNextAvailableDate(index: number = 0): Promise<void> {
        const maxMonths = 12
        for (let i = 0; i < maxMonths; i++) {
            const target = this.enabledDates.nth(index)
            try {
                await target.waitFor({ state: 'visible', timeout: 3000 })
                await target.click()
                return
            } catch {
                if (await this.nextMonthButton.isDisabled()) break
                await this.nextMonthButton.click()
                await this.waitForDates()
            }
        }
        throw new Error('No available date found within the next 12 months')
    }

    // Returns false when no time slots load so the caller can move on without catching.
    async pickNextAvailableTime(index: number = 0): Promise<boolean> {
        try {
            await this.times.first().waitFor({ state: 'visible', timeout: 6000 })
        } catch {
            return false
        }
        await this.times.filter({ visible: true }).nth(index).click()
        return true
    }

    async pickDate(date: DateInfo): Promise<void> {
        await this.pickMonth(date)
        const matchingDates = this.dates.getByText(`${date.day}`, { exact: true })
        const count = await matchingDates.count()
        if (count === 0) {
            throw new Error(`No dates in calendar matched: ${date.day}`)
        } else if (count === 1) {
            await matchingDates.first().click()
        } else if (count === 2 || count === 3) {
            // The first match is from the prior month spilling over so pick the second
            await matchingDates.nth(1).click()
        } else {
            throw new Error(`Calendar had ${count} matching dates, expected at most 3`)
        }
    }

    async pickTime(time: string): Promise<void> {
        await this.waitForTimes()
        await this.times.getByText(time, { exact: true }).filter({ visible: true }).click()
    }

    async pickNthTime(index: number): Promise<void> {
        await this.waitForTimes()
        await this.times.nth(index).click()
    }

    async waitForDates(): Promise<void> {
        await this.dates.first().waitFor()
    }

    async waitForTimes(): Promise<void> {
        await this.times.first().waitFor()
    }

    async pickMonth(target: DateInfo): Promise<void> {
        const maxMonths = 12
        let current = await this.getCurrentMonthYear()
        for (let i = 0; i < maxMonths; i++) {
            if (current.year === target.year && current.month === target.month) return
            await this.nextMonthButton.click()
            await this.waitForDates()
            current = await this.getCurrentMonthYear()
        }
    }

    // Parses the calendar header e.g. "June 2026" into a DateInfo
    async getCurrentMonthYear(): Promise<DateInfo> {
        const currentMonthYear = (await this.calendarTitle.textContent() ?? '').trim()
        const monthYearStrings = currentMonthYear.split(' ')
        return new DateInfo('', 0, monthYearStrings[0], parseInt(monthYearStrings[1]))
    }
}

