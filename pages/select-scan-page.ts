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
        this.continueButton = page.getByRole('button', { name: 'Continue'})
    }

    async fillSexAtBirth(sex: 'Male' | 'Female'): Promise<void> {
        await this.sexAtBirthDropdown.click()
        // this.scans.getByText(sex, { exact: true }).click()
        await this.page.locator('.multiselect__content-wrapper .multiselect__element').getByText(sex, { exact: true }).click();
        // await this.page.getByRole('combobox').getByRole('img').click();
        // await this.page.getByText('Male', { exact: true }).click();
    }

    async selectScan(scan: string): Promise<void> {
        await (await this.getScan(scan)).click()
        // await this.page.locator('.encounter-list-item').getByText(scan, { exact: true }).click();
        // await this.page.locator('.encounter-list-item').filter({ has: this.page.locator('.encounter-title', { hasText: scan }) }).click()

        // this.scans.getByText(scan, { exact: true }).hover()
        // this.scans.getByText(scan, { exact: true }).click()
    }



    async getScan(scan: string): Promise<Locator> {
        await this.scans.first().waitFor()
        const allScans = await this.scans.all()
        for (const scanLocator of allScans) {
            const title = scanLocator.locator('.encounter-title')
            if ((await title.textContent())?.trim() == scan) {
                return scanLocator
            }
        }
        throw(`Could not find scan "${scan}".`)
    }

    async continue(): Promise<ScheduleScanPage> {
        await this.continueButton.click()

        return new ScheduleScanPage(this.page)
    }


    async goto(): Promise<void> {
        await this.page.goto(URLs.selectScan)
    }
}
