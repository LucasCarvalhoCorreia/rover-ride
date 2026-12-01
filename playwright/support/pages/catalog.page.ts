import { Locator, Page } from '@playwright/test'

export class CatalogPage {
  readonly page: Page
  readonly heading: Locator
  readonly roverItems: Locator

  constructor(page: Page) {
    this.page = page
    this.heading = page.getByRole('heading', { name: 'Conheça nossa frota' })
    this.roverItems = page.getByRole('main').getByRole('listitem')
  }

  async goto(): Promise<void> {
    await this.page.goto('/rovers')
  }

  getRoverCard(model: string): Locator {
    return this.roverItems.filter({
      has: this.page.getByRole('heading', { name: model, exact: true }),
    })
  }

  getRoverLink(model: string): Locator {
    return this.page.getByRole('link', { name: new RegExp(model, 'i') })
  }

  async getRoverModelsInOrder(): Promise<string[]> {
    return this.roverItems.getByRole('heading', { level: 2 }).allTextContents()
  }

  async selectRover(model: string): Promise<void> {
    await this.getRoverLink(model).click()
  }
}
