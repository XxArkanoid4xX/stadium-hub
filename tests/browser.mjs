import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium, devices } from 'playwright';
import { stadiums } from '../src/data/stadiums.ts';
import { locations } from '../src/data/catalog.ts';

const target = process.env.HUB_URL || 'http://127.0.0.1:4187/';
const evidence = process.env.HUB_EVIDENCE;
if (evidence) await mkdir(evidence, { recursive: true });

const browser = await chromium.launch({ executablePath: process.env.HUB_CHROMIUM });
const errors = [];
const total = stadiums.length;
const available = stadiums.filter(stadium => stadium.status === 'live' && stadium.productionUrl);

async function ready(context) {
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', response => { if (response.status() >= 400 && response.url().startsWith(target)) errors.push(response.url()); });
  assert.equal((await page.goto(target)).status(), 200);
  await page.getByRole('heading', { name: 'STADIUM HUB', exact: true, level: 1 }).waitFor();
  const subtitle = page.locator('#inicio').getByText('Exploración interactiva de estadios chilenos.', { exact: true });
  await subtitle.waitFor();
  assert.equal(await page.title(), 'STADIUM HUB');
  assert.equal(await page.locator('a[href*="github.com"], .code-link').count(), 0);
  assert.equal(await page.getByRole('button', { name: /GitHub/i }).count(), 0);
  await page.evaluate(() => document.fonts.ready);
  return page;
}

async function evidenceFor(page, file) {
  if (evidence) await page.screenshot({ path: evidence + '/' + file + '.png', fullPage: true });
}

async function noOverflow(page) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
}

try {
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 930 }, reducedMotion: 'reduce' });
  const page = await ready(desktop);
  await noOverflow(page);
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement?.textContent), 'Ir a la colección de estadios');
  await page.keyboard.press('Enter');
  assert.ok(page.url().endsWith('#estadios'));
  assert.equal(await page.locator('.stadium-card').count(), total);
  for (const image of await page.locator('.card-image img, .hero-background img').all()) {
    await image.scrollIntoViewIfNeeded();
    assert.ok(await image.evaluate(async picture => { await picture.decode(); return picture.naturalWidth > 300; }));
  }
  const cards = page.locator('#estadios');
  for (const stadium of stadiums) {
    const card = cards.locator('.stadium-card').filter({ has: page.getByRole('heading', { name: stadium.name, exact: true }) });
    if (available.includes(stadium)) {
      assert.equal(await card.getByRole('link', { name: 'Explorar estadio · ' + stadium.name, exact: true }).getAttribute('href'), stadium.productionUrl);
    }
  }

  const search = page.getByRole('searchbox', { name: 'Buscar' });
  await search.fill('bascunan');
  assert.equal(await page.locator('.stadium-card').count(), 1);
  await cards.getByText('Antofagasta · AFTA', { exact: true }).waitFor();
  await search.fill('colo colo');
  assert.equal(await page.locator('.stadium-card').count(), 1);
  await cards.getByRole('heading', { name: 'Estadio Monumental', exact: true }).waitFor();
  await search.fill('no existe');
  await cards.getByRole('heading', { name: 'No hay estadios que coincidan' }).waitFor();
  await page.getByRole('button', { name: 'Restablecer filtros' }).click();
  assert.equal(await page.locator('.stadium-card').count(), total);
  await page.getByLabel('Ciudad', { exact: true }).selectOption('Santiago');
  assert.equal(await page.locator('.stadium-card').count(), stadiums.filter(stadium => stadium.city === 'Santiago').length);
  await page.getByLabel('Equipo', { exact: true }).selectOption('Selección chilena');
  assert.equal(await page.locator('.stadium-card').count(), 1);
  await page.getByLabel('Estado', { exact: true }).selectOption('planned');
  assert.equal(await page.locator('.stadium-card').count(), 0);
  await page.getByRole('button', { name: 'Mostrar todos' }).click();
  assert.equal(await page.locator('.stadium-card').count(), total);

  const atlas = page.locator('#mapa');
  const marker = name => atlas.getByRole('group', { name: 'Marcadores de ciudades en Chile' }).getByRole('button', { name, exact: true });
  assert.equal(await atlas.locator('.map-pin').count(), new Set(stadiums.map(stadium => stadium.city)).size);
  for (const { name, venues } of locations(stadiums)) {
    const stadium = venues.find(venue => venue.featured) ?? venues[0];
    await marker(name).click();
    assert.equal(await marker(name).getAttribute('aria-pressed'), 'true');
    await atlas.getByRole('heading', { name: stadium.name, exact: true }).waitFor();
    assert.equal(await atlas.getByRole('link', { name: 'Explorar estadio · ' + stadium.name }).getAttribute('href'), stadium.productionUrl);
    await atlas.getByRole('img').evaluate(image => image.decode());
  }
  await atlas.getByRole('button', { name: 'Estadio Monumental', exact: true }).press('Enter');
  await atlas.getByRole('heading', { name: 'Estadio Monumental' }).waitFor();
  await page.evaluate(() => window.scrollTo(0, 0));
  await evidenceFor(page, 'escritorio');

  const tablet = await browser.newContext({ ...devices['iPad (gen 7)'], reducedMotion: 'reduce' });
  await noOverflow(await ready(tablet));

  const phone = await browser.newContext({ ...devices['iPhone 13'], reducedMotion: 'reduce' });
  const mobile = await ready(phone);
  await noOverflow(mobile);
  await mobile.getByRole('button', { name: 'Abrir menú' }).tap();
  await mobile.getByRole('navigation').getByRole('link', { name: 'Mapa' }).tap();
  assert.ok(mobile.url().endsWith('#mapa'));
  assert.equal(await mobile.getByRole('button', { name: 'Abrir menú' }).getAttribute('aria-expanded'), 'false');
  await mobile.locator('#mapa').getByRole('button', { name: 'Arica', exact: true }).tap();
  await mobile.locator('#mapa').getByRole('heading', { name: 'Estadio Carlos Dittborn' }).waitFor();
  const map = mobile.locator('#mapa');
  for (const [city, stadium] of [['Coquimbo', 'Francisco Sánchez Rumoroso'], ['La Serena', 'Estadio La Portada'], ['Coquimbo', 'Francisco Sánchez Rumoroso']]) {
    await map.getByRole('button', { name: city, exact: true }).tap();
    await map.getByRole('heading', { name: stadium, exact: true }).waitFor();
  }
  await mobile.getByLabel('Ciudad', { exact: true }).selectOption('Copiapó');
  assert.equal(await mobile.locator('.stadium-card').count(), 1);
  await mobile.getByRole('button', { name: 'Mostrar todos' }).tap();
  for (const image of await mobile.locator('.card-image img').all()) {
    await image.scrollIntoViewIfNeeded();
    await image.evaluate(picture => picture.decode());
  }
  await mobile.evaluate(() => window.scrollTo(0, 0));
  await evidenceFor(mobile, 'movil');
  assert.deepEqual(errors, []);
  console.log('Escritorio, tablet y teléfono: fotos, búsqueda, filtros, ciudades, enlaces, navegación táctil, teclado y consola.');

  const results = await Promise.all(available.map(async stadium => {
    const response = await desktop.request.get(stadium.productionUrl, { timeout: 20000 });
    assert.equal(response.status(), 200, stadium.fullName);
    const text = await response.text();
    assert.match(text, /<title>[^<]+<\/title>/, stadium.fullName);
    return new URL(response.url()).hostname;
  }));
  console.log('Las experiencias de producción respondieron HTTP 200:\n' + results.join('\n'));
} finally {
  await browser.close();
}
