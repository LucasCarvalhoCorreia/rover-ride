import { faker } from '@faker-js/faker'
import { test, expect } from '../support'
import {
  cancelConfirmedOrdersForRover,
  createConfirmedOrderForRover,
  deleteOrderByReservationCode,
  deleteOrdersByPassport,
} from '../support/db'
import { birthDateForAge, generateUniquePassport } from '../support/helpers'
import type { DaysCount } from '../support/types'

test.describe('Dados do Cliente e Confirmação', () => {
  test('Depois da reserva, o rover fica indisponível no catálogo @N05', async ({ app }) => {
    test.setTimeout(60_000)
    // Arrange
    const daysCases: Array<{ model: string; days: DaysCount }> = [
      { model: 'Tycho XR', days: 1 },
      { model: 'Vega S', days: 2 },
      { model: 'Pulsar RS', days: 3 },
    ]

    for (const { model, days } of daysCases) {
      await cancelConfirmedOrdersForRover(model)
      const passport = generateUniquePassport()

      try {
        // Act
        await app.homePage.go()
        await app.homePage.startRental()
        await app.catalogPage.selectRover(model)
        await app.daysPage.selectDays(days)
        await app.daysPage.continue()
        await app.customerDataPage.submit({
          fullName: faker.person.fullName(),
          email: faker.internet.email(),
          passport,
          birthDate: birthDateForAge(25),
        })

        // Assert
        await expect(app.receiptPage.heading).toBeVisible()
        await expect(app.receiptTicket.article).toContainText('Pagamento na retirada')

        await app.catalogPage.goto()
        const roverCard = app.catalogPage.getRoverCard(model)
        await expect(roverCard).toContainText('Indisponível')
        await expect(app.catalogPage.getRoverLink(model)).toHaveCount(0)
      } finally {
        await deleteOrdersByPassport(passport)
      }
    }
  })

  test('Idade mínima no limite: 18 anos completos hoje confirma; um dia a menos recusa @N06', async ({ app }) => {
    // Arrange
    const model = 'Artemis One'
    await cancelConfirmedOrdersForRover(model)

    const fullName = faker.person.fullName()
    const email = faker.internet.email()
    const passport = generateUniquePassport()

    try {
      await app.homePage.go()
      await app.homePage.startRental()
      await app.catalogPage.selectRover(model)
      await app.daysPage.continue()

      // Act (1 dia antes de completar 18 anos)
      await app.customerDataPage.submit({
        fullName,
        email,
        passport,
        birthDate: birthDateForAge(18, 1),
      })

      // Assert (recusado, dados mantidos)
      await expect(app.customerDataPage.page.getByText('O piloto precisa ter 18 anos ou mais.')).toBeVisible()
      await expect(app.customerDataPage.page.getByLabel('Nome completo')).toHaveValue(fullName)
      await expect(app.customerDataPage.page.getByLabel('E-mail')).toHaveValue(email)
      await expect(app.customerDataPage.page.getByLabel('Passaporte')).toHaveValue(passport)

      // Act (exatamente 18 anos hoje)
      await app.customerDataPage.page.getByLabel('Data de nascimento').fill(birthDateForAge(18, 0))
      await app.customerDataPage.confirmButton.click()

      // Assert (confirmado)
      await expect(app.receiptPage.heading).toBeVisible()
    } finally {
      await deleteOrdersByPassport(passport)
    }
  })

  test('Validação dos campos com valores-limite (nome 3 e 120, passaporte 5 e 30, e-mail inválido), sem perder os demais dados @N07', async ({ app }) => {
    test.setTimeout(60_000)
    // Arrange
    const model = 'Halo'
    await cancelConfirmedOrdersForRover(model)

    const validEmail = faker.internet.email()
    const validBirthDate = birthDateForAge(25)

    try {
      // Limites inválidos (recusa e mantém demais dados)
      await app.homePage.go()
      await app.homePage.startRental()
      await app.catalogPage.selectRover(model)
      await app.daysPage.continue()

      const invalidCases = [
        { fullName: 'Ab', email: validEmail, passport: generateUniquePassport() },
        { fullName: 'A'.repeat(121), email: validEmail, passport: generateUniquePassport() },
        { fullName: faker.person.fullName(), email: validEmail, passport: 'AB12' },
        { fullName: faker.person.fullName(), email: validEmail, passport: 'A'.repeat(31) },
        { fullName: faker.person.fullName(), email: 'email-invalido', passport: generateUniquePassport() },
      ]

      for (const data of invalidCases) {
        await app.customerDataPage.submit({ ...data, birthDate: validBirthDate })
        await expect(app.customerDataPage.heading).toBeVisible()
        await expect(app.customerDataPage.page.getByLabel('Data de nascimento')).toHaveValue(validBirthDate)
      }

      // Limites válidos (nome 3, nome 120, passaporte 5, passaporte 30)
      const validCases = [
        { fullName: 'Ana', passport: 'AB123' },
        { fullName: 'A'.repeat(120), passport: 'P'.repeat(30) },
      ]

      for (const data of validCases) {
        await cancelConfirmedOrdersForRover(model)
        await app.catalogPage.goto()
        await app.catalogPage.selectRover(model)
        await app.daysPage.continue()
        await app.customerDataPage.submit({
          fullName: data.fullName,
          email: validEmail,
          passport: data.passport,
          birthDate: validBirthDate,
        })
        await expect(app.receiptPage.heading).toBeVisible()
        await deleteOrdersByPassport(data.passport)
      }
    } finally {
      await cancelConfirmedOrdersForRover(model)
    }
  })

  test('Um passaporte com reserva confirmada é recusado, com mensagem e dados mantidos @N08', async ({ app }) => {
    // Arrange
    const existingCode = `LR-${faker.string.alphanumeric({ length: 6, casing: 'upper' })}`
    const existingPassport = generateUniquePassport()
    const targetModel = 'Meteor GT'
    await cancelConfirmedOrdersForRover(targetModel)

    await createConfirmedOrderForRover({
      model: 'Umbra',
      reservationCode: existingCode,
      customerName: faker.person.fullName(),
      customerEmail: faker.internet.email(),
      customerPassport: existingPassport,
      customerBirthDate: '1990-03-14',
      daysCount: 1,
    })

    const fullName = faker.person.fullName()
    const email = faker.internet.email()

    try {
      // Act
      await app.homePage.go()
      await app.homePage.startRental()
      await app.catalogPage.selectRover(targetModel)
      await app.daysPage.continue()
      await app.customerDataPage.submit({
        fullName,
        email,
        passport: existingPassport,
        birthDate: birthDateForAge(25),
      })

      // Assert
      await expect(app.customerDataPage.page.getByText('Este passaporte já possui uma locação.')).toBeVisible()
      await expect(app.customerDataPage.page.getByLabel('Nome completo')).toHaveValue(fullName)
      await expect(app.customerDataPage.page.getByLabel('E-mail')).toHaveValue(email)
      await expect(app.customerDataPage.page.getByLabel('Passaporte')).toHaveValue(existingPassport)
    } finally {
      await deleteOrderByReservationCode(existingCode)
      await cancelConfirmedOrdersForRover(targetModel)
    }
  })

  test('O rover é reservado por outra pessoa enquanto o cliente preenche os dados: a confirmação é recusada @N09', async ({ app }) => {
    // Arrange
    const model = 'Selene LX'
    await cancelConfirmedOrdersForRover(model)
    const concurrentCode = `LR-${faker.string.alphanumeric({ length: 6, casing: 'upper' })}`
    const fullName = faker.person.fullName()
    const email = faker.internet.email()
    const passport = generateUniquePassport()

    try {
      await app.homePage.go()
      await app.homePage.startRental()
      await app.catalogPage.selectRover(model)
      await app.daysPage.continue()
      await app.customerDataPage.fillForm({
        fullName,
        email,
        passport,
        birthDate: birthDateForAge(25),
      })

      // Outro cliente reserva o mesmo rover antes da confirmação
      await createConfirmedOrderForRover({
        model,
        reservationCode: concurrentCode,
        customerName: faker.person.fullName(),
        customerEmail: faker.internet.email(),
        customerPassport: generateUniquePassport(),
        customerBirthDate: '1990-03-14',
        daysCount: 1,
      })

      // Act
      await app.customerDataPage.confirmButton.click()

      // Assert
      await expect(app.customerDataPage.heading).toBeVisible()
      await expect(app.customerDataPage.page.getByLabel('Nome completo')).toHaveValue(fullName)
      await expect(app.customerDataPage.page.getByLabel('E-mail')).toHaveValue(email)
      await expect(app.customerDataPage.page.getByLabel('Passaporte')).toHaveValue(passport)
      await expect(app.customerDataPage.page.getByText('Este rover está indisponível.')).toBeVisible()
    } finally {
      await deleteOrderByReservationCode(concurrentCode)
      await cancelConfirmedOrdersForRover(model)
    }
  })
})
