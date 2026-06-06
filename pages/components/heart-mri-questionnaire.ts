import { Locator } from '@playwright/test'
import SelectScanPage from '../select-scan-page';
import { ScheduleScanPage } from '..';


export default class HeartMriQuestionnaire {
    readonly selectScanPage: SelectScanPage
    readonly questions: Locator
    readonly submitButton: Locator
    readonly productNotForYouMessage: Locator

    constructor(selectScanPage: SelectScanPage) {
        this.selectScanPage = selectScanPage
        this.questions = selectScanPage.page.locator('.options-container')
        this.submitButton = selectScanPage.page.getByTestId('cac-prescreen-modal-submit-btn')
        this.productNotForYouMessage = selectScanPage.page.getByText("We're sorry, this product isn't right for you.")
    }

    async answerNoToAllQuestions(): Promise<void> {
        for (const question of await this.getAllQuestions()) {
            await this.clickNo(question)
        }
    }

    async answerYesToAllQuestions(): Promise<void> {
        for (const question of await this.getAllQuestions()) {
            await this.clickYes(question)
        }
    }

    async answerYesToQuestion(text: string): Promise<void> {
        await this.clickYes(await this.findQuestion(text))
    }

    async answerNoToQuestion(text: string): Promise<void> {
        await this.clickNo(await this.findQuestion(text))
    }

    async answerYesToFirstQuestion(): Promise<void> {
        await this.clickYes(this.questions.first())
    }

    async clickYes(question: Locator): Promise<void> {
        await question.getByRole('button', { name: 'Yes' }).click()
    }

    async clickNo(question: Locator): Promise<void> {
        await question.getByRole('button', { name: 'No' }).click()
    }

    async submit(): Promise<ScheduleScanPage> {
        await this.submitButton.click()
        return new ScheduleScanPage(this.selectScanPage.page)
    }

    // Waits for the first question to render, then returns all of them
    private async getAllQuestions(): Promise<Locator[]> {
        await this.questions.first().waitFor()
        return await this.questions.all()
    }

    private async findQuestion(text: string): Promise<Locator> {
        const needle = text.toLowerCase()
        for (const question of await this.getAllQuestions()) {
            const label = (await question.textContent())?.toLowerCase() ?? ''
            if (label.includes(needle)) return question
        }
        throw new Error(`No question matched: ${text}`)
    }
}
