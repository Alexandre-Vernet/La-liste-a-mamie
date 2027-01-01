import { expect, test } from '@playwright/test';

test('ouvrir la politique de confidentialité depuis la liste, puis revenir', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('link', { name: 'Confidentialité', exact: true }).click();
  await expect(page).toHaveURL(/\/confidentialite$/);
  await expect(page.getByRole('heading', { name: 'Confidentialité', level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Aucune donnée collectée' })).toBeVisible();
  await expect(page).toHaveTitle(/Confidentialité/);

  await page.getByRole('link', { name: 'Retour à ma liste' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { name: 'La liste à mamie', level: 1 })).toBeVisible();
});

test('la politique de confidentialité est accessible directement par son URL', async ({ page }) => {
  await page.goto('/confidentialite');
  await expect(page.getByRole('heading', { name: 'Confidentialité', level: 1 })).toBeVisible();
});
