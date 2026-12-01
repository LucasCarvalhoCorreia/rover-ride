import { Locator, Page } from '@playwright/test'

export class ReceiptTicket {
  readonly page: Page
  readonly container: Locator
  readonly article: Locator

  constructor(page: Page) {
    this.page = page
    this.container = page.getByText('ROVER RIDE')
    this.article = page.getByRole('article', { name: 'Recibo da reserva' })
  }
}
