import { Page, Locator } from '@playwright/test'
import { URLs } from '../../constants/urls';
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
        this.calendarTitle = this.scheduleScanPage.page.locator('.calendar-title')
        this.prevMonthButton = this.calendarTitle.locator('.arrows').getByRole('button').nth(0)
        this.nextMonthButton = this.calendarTitle.locator('.arrows').getByRole('button').nth(1)
        this.dates = scheduleScanPage.page.locator('//*[contains(@class, "vc-day-content")]/div[2]')
        this.enabledDates = scheduleScanPage.page.locator('.vuecal__cell:not(.vuecal__cell--disabled):not(.vuecal__cell--out-of-scope) .vc-day-content')
        this.times = scheduleScanPage.page.locator('.appointments__individual-appointment')
    }

    async pickDateTime(dateInfo: DateInfo): Promise<void> {
        await this.pickDate(dateInfo)
        await this.pickTime(dateInfo.time)
    }

    async pickNextAvailableDate(index: number = 0): Promise<void> {
        const maxMonths = 12
        for (let i = 0; i < maxMonths; i++) {
            const firstEnabled = this.enabledDates.nth(index)
            try {
                // Waits through the availability-loading state. Only times out when
                // the month genuinely has no bookable days
                await firstEnabled.waitFor({ state: 'visible', timeout: 3000 })
                await firstEnabled.click()
                return
            } catch {
                // If no availability this month, advance to the next one
                if (await this.nextMonthButton.isDisabled()) break
                await this.nextMonthButton.click()
                await this.waitForDates()
            }
        }
        throw new Error('No available date found within the next 12 months')
    }

    async pickNextAvailableTime(index: number = 0): Promise<boolean> {
        try {
            await this.times.first().waitFor({ state: 'visible', timeout: 6000 })
        } catch {
            // No time slots loaded for the selected date
            return false
        }
        await this.times.filter({ visible: true }).nth(index).click()
        return true
    }

    async pickDate(date: DateInfo): Promise<void> {
        await this.pickMonth(date)
        const matchingDates = this.dates.getByText(`${date.day}`, { exact: true })
        const matchingDateCount = await matchingDates.count()
        if (matchingDateCount == 0) {
            throw(`No dates in calendar matched: ${date.day}`)
        } else if (matchingDateCount == 1) {
            await matchingDates.first().click();
        } else if (matchingDateCount == 2 || matchingDateCount == 3) {
            await matchingDates.nth(1).click();
        } else {
            throw(`Calendar had more matching dates than anticipated: ${matchingDateCount}`)
        }
    }

    async pickTime(time: string): Promise<void> {
        await this.waitForTimes()
        await this.times.getByText(time, { exact:true }).filter({ visible: true }).click()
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

    async pickMonth(dateInfo: DateInfo): Promise<void> {
        let currentDateTime = await this.getCurrentMonthYear()
        let i = 0
        const maxMonths = 12
        while( (currentDateTime.year != dateInfo.year || currentDateTime.month != dateInfo.month) && i < maxMonths ) {
            await this.nextMonthButton.click()
            await this.waitForDates()
            currentDateTime = await this.getCurrentMonthYear()
            i++
        }
    }

    async getCurrentMonthYear(): Promise<DateInfo> {
        const currentMonthYear = (await this.calendarTitle.textContent() ?? '').trim()
        const monthYearStrings = currentMonthYear.split(' ')
        return new DateInfo('', 0, monthYearStrings[0], parseInt(monthYearStrings[1]))
    }
}

