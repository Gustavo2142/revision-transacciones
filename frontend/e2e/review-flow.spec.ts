import { test, expect } from '@playwright/test';

test.describe('Flujo principal de Revisión de Transacciones', () => {
  test('iniciar sesión, filtrar alertas, abrir ficha, guardar revisión y verificar historial', async ({
    page,
  }) => {
    // 1. Iniciar sesión con el usuario de demostración
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Revisión de Transacciones' })).toBeVisible();

    await page.getByLabel('Correo electrónico').fill('analista@revision.cl');
    await page.getByLabel('Contraseña').fill('Demo2026!');
    await page.getByRole('button', { name: 'Ingresar a la bandeja' }).click();

    await expect(page.getByRole('heading', { name: 'Bandeja de transacciones' })).toBeVisible();
    await expect(page.getByTestId('summary-card-PENDIENTE')).toBeVisible();

    // 2. Filtrar alertas pendientes de tipo "Monto sobre umbral"
    await page.getByLabel('Estado de revisión').selectOption('PENDIENTE');
    await page.getByLabel('Tipo de alerta').selectOption('MONTO_SOBRE_UMBRAL');

    const firstRow = page.locator('tbody tr').first();
    await expect(firstRow).toBeVisible();
    const txRef = (await firstRow.locator('td').first().innerText()).split('\n')[0].trim();

    // 3. Abrir ficha de la transacción y revisar la explicación de la alerta
    await firstRow.click();
    const dialog = page.getByRole('dialog', { name: 'Ficha de transacción' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(`Ficha ${txRef}`)).toBeVisible();
    await expect(dialog.getByTestId('alert-explanation')).toContainText('umbral configurado');

    // 4. Guardar una revisión cambiando estado a "En revisión" con nota del analista
    const notaAnalista = `Verificación E2E: respaldo de factura solicitado para ${txRef}.`;
    await dialog.getByLabel('Estado de la alerta').selectOption('EN_REVISION');
    await dialog.getByLabel(/Nota del analista/).fill(notaAnalista);
    await dialog.getByRole('button', { name: 'Guardar revisión' }).click();

    await expect(
      dialog.getByText('Revisión guardada y registrada en el historial.')
    ).toBeVisible();

    // 5. Confirmar que el cambio aparece en el historial de la ficha
    const historySection = dialog.getByTestId('alert-history-section');
    await expect(historySection).toContainText('Pendiente');
    await expect(historySection).toContainText('En revisión');
    await expect(historySection).toContainText(notaAnalista);

    // 6. Recargar y confirmar persistencia real en PostgreSQL
    await page.reload();
    await page.getByLabel('Buscar').fill(txRef);
    const reloadedRow = page.getByTestId(`tx-row-${txRef}`);
    await expect(reloadedRow).toBeVisible();
    await expect(reloadedRow).toContainText('En revisión');

    await reloadedRow.click();
    await expect(page.getByTestId('alert-history-section')).toContainText(notaAnalista);
  });
});
