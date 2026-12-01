import { faker } from '@faker-js/faker'
import { test, expect } from '../support'
import {
  createConfirmedOrderForRover,
  deleteOrderByReservationCode,
} from '../support/db'
import { generateUniquePassport } from '../support/helpers'

test.describe('Consulta de Reserva', () => {
  test('A consulta encontra a reserva pelo código e pelo passaporte, ignorando maiúsculas e espaços nas pontas @N10', async ({ app }) => {
    // Arrange
    const reservationCode = `LR-${faker.string.alphanumeric({ length: 6, casing: 'upper' })}`
    const customerName = faker.person.fullName()
    const customerEmail = faker.internet.email().toLowerCase()
    const customerPassport = generateUniquePassport()

    await createConfirmedOrderForRover({
      model: 'Tycho XR',
      reservationCode,
      customerName,
      customerEmail,
      customerPassport,
      customerBirthDate: '1990-03-14',
      daysCount: 1,
    })

    const searchTerms = [
      reservationCode,
      reservationCode.toLowerCase(),
      `  ${reservationCode}  `,
      customerPassport,
      customerPassport.toLowerCase(),
      `  ${customerPassport.toLowerCase()}  `,
    ]

    try {
      await app.homePage.go()
      await app.homePage.goToLookup()

      for (const [index, term] of searchTerms.entries()) {
        if (index > 0) {
          await app.lookupPage.newSearchButton.click()
        }

        // Act
        await app.lookupPage.search(term)

        // Assert
        await expect(app.lookupPage.resultHeading).toBeVisible()
        await expect(app.receiptTicket.article).toContainText(reservationCode)
        await expect(app.receiptTicket.article).toContainText(customerName)
        await expect(app.receiptTicket.article).toContainText(customerPassport)
        await expect(app.receiptTicket.article).not.toContainText(customerEmail)
        await expect(app.receiptTicket.article).not.toContainText('14/03/1990')
      }
    } finally {
      await deleteOrderByReservationCode(reservationCode)
    }
  })

  test('A consulta não encontra reserva cancelada nem valor parcial: "Nenhuma reserva encontrada" @N11', async ({ app }) => {
    // Arrange
    const confirmedCode = `LR-${faker.string.alphanumeric({ length: 6, casing: 'upper' })}`
    const cancelledCode = `LR-${faker.string.alphanumeric({ length: 6, casing: 'upper' })}`
    const cancelledPassport = generateUniquePassport()

    await createConfirmedOrderForRover({
      model: 'Vega S',
      reservationCode: confirmedCode,
      customerName: faker.person.fullName(),
      customerEmail: faker.internet.email(),
      customerPassport: generateUniquePassport(),
      customerBirthDate: '1990-03-14',
      daysCount: 1,
      status: 'confirmed',
    })

    await createConfirmedOrderForRover({
      model: 'Pulsar RS',
      reservationCode: cancelledCode,
      customerName: faker.person.fullName(),
      customerEmail: faker.internet.email(),
      customerPassport: cancelledPassport,
      customerBirthDate: '1990-03-14',
      daysCount: 1,
      status: 'cancelled',
    })

    const notFoundTerms = [confirmedCode.slice(3), cancelledCode, cancelledPassport]

    try {
      await app.homePage.go()
      await app.homePage.goToLookup()

      for (const term of notFoundTerms) {
        // Act
        await app.lookupPage.search(term)

        // Assert
        await expect(app.lookupPage.page.getByText('Nenhuma reserva encontrada')).toBeVisible()
        await expect(app.lookupPage.resultHeading).toHaveCount(0)
      }
    } finally {
      await deleteOrderByReservationCode(confirmedCode)
      await deleteOrderByReservationCode(cancelledCode)
    }
  })

  test('A consulta exige o campo preenchido @N12', async ({ app }) => {
    // Act
    await app.homePage.go()
    await app.homePage.goToLookup()
    await app.lookupPage.searchButton.click()

    // Assert
    await expect(app.lookupPage.heading).toBeVisible()
    await expect(app.lookupPage.resultHeading).toHaveCount(0)
  })

  test('Quando o termo da consulta corresponde a um código de reserva e a um passaporte, o código tem prioridade @B3', async ({ app }) => {
    // Arrange
    const sharedTerm = `LR-${faker.string.alphanumeric({ length: 6, casing: 'upper' })}`
    const secondCode = `LR-${faker.string.alphanumeric({ length: 6, casing: 'upper' })}`
    const firstCustomer = faker.person.fullName()
    const secondCustomer = faker.person.fullName()

    await createConfirmedOrderForRover({
      model: 'Artemis One',
      reservationCode: sharedTerm,
      customerName: firstCustomer,
      customerEmail: faker.internet.email(),
      customerPassport: generateUniquePassport(),
      customerBirthDate: '1990-03-14',
      daysCount: 1,
    })

    await createConfirmedOrderForRover({
      model: 'Halo',
      reservationCode: secondCode,
      customerName: secondCustomer,
      customerEmail: faker.internet.email(),
      customerPassport: sharedTerm,
      customerBirthDate: '1990-03-14',
      daysCount: 1,
    })

    try {
      // Act
      await app.homePage.go()
      await app.homePage.goToLookup()
      await app.lookupPage.search(sharedTerm)

      // Assert
      await expect(app.lookupPage.resultHeading).toBeVisible()
      await expect(app.receiptTicket.article).toContainText(sharedTerm)
      await expect(app.receiptTicket.article).toContainText(firstCustomer)
      await expect(app.receiptTicket.article).not.toContainText(secondCustomer)
    } finally {
      await deleteOrderByReservationCode(sharedTerm)
      await deleteOrderByReservationCode(secondCode)
    }
  })
})
