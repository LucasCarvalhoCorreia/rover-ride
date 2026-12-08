import { faker } from '@faker-js/faker'
import { test, expect } from '../support'
import { cancelConfirmedOrdersForRover, deleteOrdersByPassport } from '../support/db'
import { birthDateForAge, calculateTotal, formatUsd, generateUniquePassport } from '../support/helpers'
import type { DaysCount } from '../support/types'

test.describe('Recibo da Reserva', () => {
  test('A reserva confirmada mostra o recibo completo, com o passaporte em maiúsculas e sem e-mail nem data de nascimento @N04', async ({ app }) => {
    test.setTimeout(60_000)

    const cases: Array<{ model: string; code: string; days: DaysCount }> = [
      { model: 'Orion', code: 'RVR-005', days: 1 },
      { model: 'Umbra', code: 'RVR-013', days: 2 },
      { model: 'Atlas XL', code: 'RVR-014', days: 3 },
    ]

    for (const { model, code, days } of cases) {
      // Arrange
      await cancelConfirmedOrdersForRover(model)
      const fullName = faker.person.fullName()
      const email = faker.internet.email().toLowerCase()
      const passportUpper = generateUniquePassport()
      const passportLower = passportUpper.toLowerCase()
      const birthDate = birthDateForAge(28)

      try {
        // Act
        await app.catalogPage.goto()
        await app.catalogPage.selectRover(model)
        await app.daysPage.selectDays(days)
        await app.daysPage.continue()
        await app.customerDataPage.submit({
          fullName,
          email,
          passport: passportLower,
          birthDate,
        })

        // Assert
        await expect(app.receiptPage.heading).toBeVisible()
        const ticket = app.receiptTicket.article
        await expect(ticket).toContainText('ROVER RIDE')
        await expect(ticket).toContainText(/Data/i)
        await expect(ticket).toContainText(/LR-[A-Z0-9]{6}/)
        await expect(ticket).toContainText(model)
        await expect(ticket).toContainText(code)
        await expect(ticket).toContainText(days === 1 ? '1 diária' : `${days} diárias`)
        await expect(ticket).toContainText('Pagamento na retirada')
        await expect(ticket).toContainText('Piloto')
        await expect(ticket).toContainText(fullName)
        await expect(ticket).toContainText(passportUpper)
        await expect(ticket).toContainText('Apresente este código na retirada.')
        await expect(ticket).not.toContainText(email)
        await expect(ticket).not.toContainText(birthDate)

        if (model === 'Orion') {
          await expect(ticket).toContainText(formatUsd(calculateTotal(60, days)))
        }
      } finally {
        await deleteOrdersByPassport(passportUpper)
      }
    }
  })

  test('O recibo volta sozinho ao início depois de 60s @B2', async ({ app, page }) => {
    // Arrange
    const model = 'Tycho XR'
    const passport = generateUniquePassport()
    await cancelConfirmedOrdersForRover(model)
    await page.clock.install()

    try {
      await app.catalogPage.goto()
      await app.catalogPage.selectRover(model)
      await app.daysPage.continue()
      await app.customerDataPage.submit({
        fullName: faker.person.fullName(),
        email: faker.internet.email(),
        passport,
        birthDate: birthDateForAge(25),
      })

      await expect(app.receiptPage.heading).toBeVisible()

      // Act
      for (let i = 0; i < 61; i++) {
        await page.clock.runFor(1000)
      }

      // Assert
      await expect(app.inactivityModal.heading).toHaveCount(0)
      await expect(app.homePage.slogan).toBeVisible()
    } finally {
      await deleteOrdersByPassport(passport)
    }
  })
})
