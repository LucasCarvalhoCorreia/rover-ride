import { Locator, Page } from '@playwright/test'
import type { DaysCount } from '../types'

export class DaysPage {
  readonly page: Page
  readonly backButton: Locator
  readonly continueButton: Locator
  readonly summaryFooter: Locator

  constructor(page: Page) {
    this.page = page
    this.backButton = page.getByRole('link', { name: /Voltar/i })
    this.continueButton = page.getByRole('link', { name: /Continuar/i })
    this.summaryFooter = page.getByRole('contentinfo')
  }

  getDaysRadio(days: DaysCount): Locator {
    const label = days === 1 ? /1 diária/i : new RegExp(`${days} diárias`, 'i')
    return this.page.getByRole('radio', { name: label })
  }

  async selectDays(days: DaysCount): Promise<void> {
    await this.page.locator('label', { has: this.getDaysRadio(days) }).click()
  }

  async continue(): Promise<void> {
    await this.continueButton.click()
  }

  async back(): Promise<void> {
    await this.backButton.click()
  }
}
