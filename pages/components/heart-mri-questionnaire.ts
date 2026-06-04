import { Page, Locator } from '@playwright/test'
import { URLs } from '../../constants/urls';
import SelectScanPage from '../select-scan-page';


export default class HeartMriQuestionnaire {
    readonly selectScanPage: SelectScanPage
    readonly questions: Locator
    readonly submitButton: Locator

    constructor(scanPage: SelectScanPage) {
        this.selectScanPage = scanPage
        this.questions = scanPage.page.locator('options-container')
        this.submitButton = scanPage.page.getByTestId('cac-prescreen-modal-submit-btn')
    }

    async answerNoToAllQuestions(): Promise<void> {
        await this.questions.first().waitFor()
        const allQuestions = await this.questions.all()
        for (const question of allQuestions) {
            await this.clickNo(question)
        }
    }

    async answerYesToAllQuestions(): Promise<void> {
        await this.questions.first().waitFor()
        const allQuestions = await this.questions.all()
        for (const question of allQuestions) {
            await this.clickYes(question)
        }
    }

    async answerYesToQuestion(text: string): Promise<void> {
        await this.questions.first().waitFor()
        const allQuestions = await this.questions.all()
        for (const question of allQuestions) {
            const label = await question.textContent()
            if (label?.toLowerCase().includes(text.toLowerCase())) {
                await this.clickYes(question)
                return
            }
        }
    }

    async answerNoToQuestion(text: string): Promise<void> {
        await this.questions.first().waitFor()
        const allQuestions = await this.questions.all()
        for (const question of allQuestions) {
            const label = await question.textContent()
            if (label?.toLowerCase().includes(text.toLowerCase())) {
                await this.clickNo(question)
                return
            }
        }
    }

    async clickYes(question: Locator): Promise<void> {
        await question.getByRole('button', { name: 'Yes' }).click()
    }

    async clickNo(question: Locator): Promise<void> {
        await question.getByRole('button', { name: 'No' }).click()
    }
}
