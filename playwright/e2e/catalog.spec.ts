import { faker } from '@faker-js/faker'
import { test, expect } from '../support'
import {
  createConfirmedOrderForRover,
  deleteOrderByReservationCode,
  getAllRoversOrdered,
} from '../support/db'
import { generateUniquePassport } from '../support/helpers'

test.describe('Catálogo da Frota', () => {
  test('O catálogo mostra os 10 rovers em ordem crescente de diária @N01', async ({ app }) => {
    // Arrange
    const expectedRovers = await getAllRoversOrdered()
    const expectedModels = expectedRovers.map((rover) => rover.model)

    // Act
    await app.homePage.go()
    await app.homePage.startRental()

    // Assert
    await expect(app.catalogPage.heading).toBeVisible()
    await expect(app.catalogPage.roverItems).toHaveCount(10)
    const displayedModels = await app.catalogPage.getRoverModelsInOrder()
    expect(displayedModels).toEqual(expectedModels)
  })

  test('Um rover com reserva confirmada aparece como "Indisponível", sem preço e sem poder ser escolhido @N02', async ({ app }) => {
    // Arrange
    const reservationCode = `LR-${faker.string.alphanumeric({ length: 6, casing: 'upper' })}`
    await createConfirmedOrderForRover({
      model: 'Orion',
      reservationCode,
      customerName: faker.person.fullName(),
      customerEmail: faker.internet.email(),
      customerPassport: generateUniquePassport(),
      customerBirthDate: '1990-03-14',
      daysCount: 1,
    })

    try {
      // Act
      await app.homePage.go()
      await app.homePage.startRental()

      // Assert
      const orionCard = app.catalogPage.getRoverCard('Orion')
      await expect(orionCard).toBeVisible()
      await expect(orionCard).toContainText('Indisponível')
      await expect(orionCard).not.toContainText('USD')
      await expect(orionCard).not.toContainText('por diária')
      await expect(app.catalogPage.getRoverLink('Orion')).toHaveCount(0)
    } finally {
      await deleteOrderByReservationCode(reservationCode)
    }
  })
})
