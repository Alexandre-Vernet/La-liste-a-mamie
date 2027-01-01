// Capture les captures d'écran « téléphone » de la fiche Google Play (1080x1920, ratio
// 9:16 : Google refuse un côté plus de deux fois plus long que l'autre) dans
// android/store/screenshots/. Script ponctuel, à relancer quand l'interface change.
//
// Prérequis : l'app doit tourner en local (`npm start`, ou BASE_URL=... pour une autre
// adresse), puis : node scripts/capture-store-screenshots.mjs

import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = join(ROOT, 'android', 'store', 'screenshots');
const BASE_URL = process.env.BASE_URL ?? 'http://localhost:4200';

// 360x640 CSS px à une densité de 3 = 1080x1920 px, en mode tactile (mise en page
// `@media (hover: none)` de l'app, comme sur un vrai téléphone).
const PHONE = {
  viewport: { width: 360, height: 640 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
  locale: 'fr-FR',
  reducedMotion: 'reduce',
};

const SAMPLE_LIST = [
  ['pomme', 6, false],
  ['banane', 1, false],
  ['tomate', 4, false],
  ['baguette', 2, false],
  ['lait', 2, false],
  ['beurre', 1, false],
  ['yaourt nature', 1, false],
  ['café', 1, true],
  ['pâtes', 2, true],
].map(([name, quantity, done], index) => ({ id: `demo-${index}`, name, quantity, done }));

const SAMPLE_FREQUENCIES = Object.fromEntries(
  ['œuf', 'fromage râpé', 'jambon'].map((name) => [name, { name, count: 5 }]),
);

async function newPage(browser, theme) {
  const context = await browser.newContext({ ...PHONE, colorScheme: theme });
  await context.addInitScript(
    ({ list, frequencies, theme }) => {
      if (!sessionStorage.getItem('seeded')) {
        localStorage.setItem('groceries', JSON.stringify(list));
        localStorage.setItem('groceryFrequency', JSON.stringify(frequencies));
        localStorage.setItem('theme-preference', theme);
        sessionStorage.setItem('seeded', '1');
      }
    },
    { list: SAMPLE_LIST, frequencies: SAMPLE_FREQUENCIES, theme },
  );

  return context.newPage();
}

async function capture(page, path, fileName) {
  await page.goto(`${BASE_URL}${path}`);
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(OUT_DIR, fileName) });
  console.log(`✔ ${fileName}`);
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const browser = await chromium.launch();

  const light = await newPage(browser, 'light');
  await capture(light, '/', '1-liste.png');

  await light.goto(`${BASE_URL}/`);
  await light.getByPlaceholder('Ajouter un article').fill('fra');
  await light.waitForTimeout(300);
  await light.screenshot({ path: join(OUT_DIR, '2-suggestions.png') });
  console.log('✔ 2-suggestions.png');

  await capture(light, '/produits', '3-produits.png');
  await capture(light, '/saison', '4-saison.png');

  const dark = await newPage(browser, 'dark');
  await capture(dark, '/', '5-liste-sombre.png');

  await browser.close();
}

main();
