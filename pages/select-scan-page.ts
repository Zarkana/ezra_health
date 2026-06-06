import { Page, Locator } from '@playwright/test'
import { BasePage } from './base-page'
import { URLs } from '../constants/urls';
import HeartMriQuestionnaire from './components/heart-mri-questionnaire';
import ScheduleScanPage from './schedule-scan-page';


export default class SelectScanPage extends BasePage {
    readonly dateOfBirthField: Locator
    readonly sexAtBirthDropdown: Locator
    readonly scans: Locator
    readonly heartMriQuestionnaire: HeartMriQuestionnaire
    readonly continueButton: Locator

    // TODO: Make receive a class that defines the restrictions of the type of service e.g. which limitations there are

    constructor(page: Page) {
        super(page)
        this.dateOfBirthField = page.getByRole('textbox', { name: 'Date of birth (MM-DD-YYYY)' })
        this.sexAtBirthDropdown = page.locator('.multiselect__select')
        this.scans = page.locator('.encounter-card')
        this.heartMriQuestionnaire = new HeartMriQuestionnaire(this)
        this.continueButton = page.getByRole('button', { name: 'Continue' })
    }

    async fillDemographicFields(sex: 'Male' | 'Female', dob: string): Promise<void> {
        await this.scans.first().waitFor()

        if (await this.dateOfBirthField.isVisible()) {
            await this.dateOfBirthField.fill(dob)
        }
        if (await this.sexAtBirthDropdown.isVisible()) {
            await this.fillSexAtBirth(sex)
        }
    }

    async fillSexAtBirth(sex: 'Male' | 'Female'): Promise<void> {
        await this.sexAtBirthDropdown.click()
        await this.page.locator('.multiselect__content-wrapper .multiselect__element').getByText(sex, { exact: true }).click()
    }

    async selectScan(scan: string): Promise<void> {
        const scanCard = await this.getScan(scan)
        await scanCard.click()
    }

    async getScanPrice(scan: string): Promise<number> {
        const scanCard = await this.getScan(scan)
        const priceText = ((await scanCard.locator('.encounter-card-price').textContent()) ?? '').trim()
        // Handles both decimal and not decimal
        const match = priceText.match(/\$([\d,]+(?:\.\d+)?)/)
        return match ? parseFloat(match[1].replace(/,/g, '')) : 0
    }

    // Finds the scan card whose title equals `scan`. Throws if none match.
    async getScan(scan: string): Promise<Locator> {
        await this.scans.first().waitFor()
        for (const scanCard of await this.scans.all()) {
            const title = (await scanCard.locator('.encounter-title').textContent())?.trim()
            if (title === scan) return scanCard
        }
        throw new Error(`Could not find scan "${scan}"`)
    }

    async continue(): Promise<ScheduleScanPage> {
        await this.continueButton.click()
        return new ScheduleScanPage(this.page)
    }

    async goto(): Promise<void> {
        await this.page.goto(URLs.selectScan)
    }
}
