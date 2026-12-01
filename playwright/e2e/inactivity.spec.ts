import { faker } from '@faker-js/faker'
import { test, expect } from '../support'
import { cancelConfirmedOrdersForRover } from '../support/db'
import { birthDateForAge, generateUniquePassport } from '../support/helpers'

test.describe('Inatividade', () => {
  test('Depois de 75 s sem toque aparece "Ainda está aí?" e, sem resposta em 15 s, o Kiosk volta ao início @B1', async ({ app, page }) => {
    // Arrange
    const model = 'Orion'
    await cancelConfirmedOrdersForRover(model)
    await page.clock.install()

    await app.catalogPage.goto()
    await app.catalogPage.selectRover(model)
    await app.daysPage.continue()
    await app.customerDataPage.fillForm({
      fullName: faker.person.fullName(),
      email: faker.internet.email(),
      passport: generateUniquePassport(),
      birthDate: birthDateForAge(25),
    })

    // Act (75 s sem interação)
    for (let i = 0; i < 75; i++) {
      await page.clock.runFor(1000)
    }

    // Assert (aviso "Ainda está aí?" visível)
    await expect(app.inactivityModal.heading).toBeVisible()

    // Act (15 s sem resposta)
    for (let i = 0; i < 16; i++) {
      await page.clock.runFor(1000)
    }

    // Assert (retorna ao início)
    await expect(app.homePage.slogan).toBeVisible()
  })
})
