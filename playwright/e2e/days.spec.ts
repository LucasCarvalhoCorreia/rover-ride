import { test, expect } from '../support'
import { cancelConfirmedOrdersForRover } from '../support/db'

test.describe('Escolha das Diárias', () => {
  test('O total para 1, 2 e 3 diárias, com 1 diária como escolha inicial @N03', async ({ app }) => {
    // Arrange
    const model = 'Orion'
    await cancelConfirmedOrdersForRover(model)

    // Act
    await app.homePage.go()
    await app.homePage.startRental()
    await app.catalogPage.selectRover(model)

    // Assert (1 diária inicial)
    await expect(app.daysPage.getDaysRadio(1)).toBeChecked()
    await expect(app.daysPage.summaryFooter).toContainText('USD 60.00')

    // Act & Assert (2 diárias)
    await app.daysPage.selectDays(2)
    await expect(app.daysPage.summaryFooter).toContainText('USD 120.00')

    // Act & Assert (3 diárias)
    await app.daysPage.selectDays(3)
    await expect(app.daysPage.summaryFooter).toContainText('USD 180.00')
  })
})
