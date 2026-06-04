export default class DateInfo {
    readonly time: string
    readonly day: number
    readonly month: string
    readonly year: number

    constructor(time: string, day: number, month: string, year: number) {
        this.time = time
        this.day = day
        this.month = month
        this.year = year
    }
}