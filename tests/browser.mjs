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
  assert.doesNotMatch(await page.locator('body').innerText(), /\bAFTA\b/i);
  assert.equal(await page.locator('a[href*="github.com"], .code-link').count(), 0);
  assert.equal(await page.getByRole('button', { name: /GitHub/i }).count(), 0);
  const stats = page.getByRole('region', { name: 'Estadísticas de la colección' });
  for (const [label, count] of [['Estadios en el catálogo', '31'], ['Estadios completados', '12'], ['Estadios pendientes', '19']]) {
    const value = stats.locator('dl > div').filter({ has: page.getByText(label, { exact: true }) }).locator('dd');
    assert.equal(await value.textContent(), count);
  }
  await page.evaluate(() => document.fonts.ready);
  return page;
}

async function evidenceFor(page, file) {
  if (evidence) await page.screenshot({ path: evidence + '/' + file + '.png', fullPage: true });
}

async function noOverflow(page) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
}

async function verifyMapLayout(page) {
  const board = page.locator('.map-canvas');
  await board.locator('.map-pin').first().waitFor();
  await page.waitForFunction(() => {
    const map = document.querySelector('.map-canvas');
    const canvas = map?.querySelector('canvas');
    const firstPin = map?.querySelector('.map-pin');
    const density = Math.min(window.devicePixelRatio || 1, 2);
    return canvas && firstPin
      && canvas.width === Math.round(map.clientWidth * density)
      && canvas.height === Math.round(map.clientHeight * density)
      && Math.abs(firstPin.offsetLeft - parseFloat(firstPin.style.left)) <= .5;
  });
  const { count, issues } = await board.evaluate(element => {
    const bounds = element.getBoundingClientRect();
    const buttons = Array.from(element.querySelectorAll('.map-pin'), node => ({
      name: node.textContent,
      box: node.getBoundingClientRect(),
    }));
    const issues = [];
    for (const [index, { name, box }] of buttons.entries()) {
      if (box.left < bounds.left + 1 || box.right > bounds.right - 1
        || box.top < bounds.top + 1 || box.bottom > bounds.bottom - 1) {
        issues.push('Fuera del mapa · ' + name);
      }
      for (const other of buttons.slice(index + 1)) {
        const horizontal = Math.min(box.right, other.box.right) - Math.max(box.left, other.box.left);
        const vertical = Math.min(box.bottom, other.box.bottom) - Math.max(box.top, other.box.top);
        if (horizontal > .5 && vertical > .5) issues.push(name + ' / ' + other.name);
      }
    }
    return { count: buttons.length, issues };
  });
  assert.equal(count, locations(stadiums).length);
  assert.deepEqual(issues, [], 'Etiquetas en ' + page.viewportSize().width + ' píxeles');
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
    assert.equal(await card.count(), 1);
    assert.ok((await card.locator('.city-label').textContent()).trim().startsWith(stadium.city));
    assert.equal(await card.locator('.status').getAttribute('data-status'), stadium.status);
    if (available.includes(stadium)) {
      assert.equal(await card.getByRole('link', { name: 'Explorar estadio · ' + stadium.name, exact: true }).getAttribute('href'), stadium.productionUrl);
    } else {
      await card.getByText('Pendiente', { exact: true }).waitFor();
      assert.equal(await card.getByRole('link').count(), 0);
      assert.equal(await card.getByRole('button').count(), 0);
    }
  }

  assert.equal(await cards.locator('.card-image img').count(), 30);
  await cards.getByText('Fotografía pendiente', { exact: true }).waitFor();
  const statusFilters = cards.getByRole('group', { name: 'Estado del proyecto' });
  for (const [status, count] of [['Completados 12', 12], ['Pendientes 19', 19], ['Todos 31', 31]]) {
    const filter = statusFilters.getByRole('button', { name: status, exact: true });
    await filter.click();
    assert.equal(await filter.getAttribute('aria-pressed'), 'true');
    assert.equal(await cards.locator('.stadium-card').count(), count);
  }
  const search = page.getByRole('searchbox', { name: 'Buscar' });
  await search.fill('bascunan');
  assert.equal(await page.locator('.stadium-card').count(), 1);
  await cards.locator('.city-label').getByText('Antofagasta', { exact: true }).waitFor();
  await cards.getByRole('heading', { name: 'Estadio Regional Calvo y Bascuñán', exact: true }).waitFor();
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
  await statusFilters.getByRole('button', { name: 'Pendientes 19' }).click();
  assert.equal(await page.locator('.stadium-card').count(), 0);
  await page.getByRole('button', { name: 'Mostrar todos' }).click();
  assert.equal(await page.locator('.stadium-card').count(), total);

  const atlas = page.locator('#mapa');
  await verifyMapLayout(page);
  const marker = name => atlas.getByRole('group', { name: 'Marcadores de ciudades en Chile' }).getByRole('button', { name, exact: true });
  assert.equal(await atlas.locator('.map-pin').count(), new Set(stadiums.map(stadium => stadium.city)).size);
  for (const { name, venues } of locations(stadiums)) {
    const stadium = venues.find(venue => venue.featured) ?? venues[0];
    await marker(name).click();
    assert.equal(await marker(name).getAttribute('aria-pressed'), 'true');
    await atlas.getByRole('heading', { name: stadium.name, exact: true }).waitFor();
    if (stadium.productionUrl) {
      assert.equal(await atlas.getByRole('link', { name: 'Explorar estadio · ' + stadium.name }).getAttribute('href'), stadium.productionUrl);
    } else {
      assert.equal(await atlas.locator('.map-venue').getByRole('link').count(), 0);
    }
    if (stadium.previewImage) {
      await atlas.getByRole('img').evaluate(image => image.decode());
    } else {
      await atlas.getByText('Fotografía pendiente', { exact: true }).waitFor();
    }
  }
  await marker('Santiago').click();
  const venues = atlas.getByRole('group', { name: 'Estadios en Santiago' });
  assert.equal(await venues.getByRole('button').count(), 6);
  await venues.getByRole('button', { name: 'Claro Arena', exact: true }).click();
  await atlas.getByRole('heading', { name: 'Claro Arena', exact: true }).waitFor();
  assert.equal(await atlas.locator('.map-venue').getByRole('link').count(), 0);
  await atlas.getByRole('button', { name: 'Estadio Monumental', exact: true }).press('Enter');
  await atlas.getByRole('heading', { name: 'Estadio Monumental' }).waitFor();
  await page.mouse.move(2, 2);
  await page.evaluate(() => window.scrollTo(0, 0));
  await evidenceFor(page, 'escritorio');
  if (evidence) await atlas.locator('.atlas-panel').screenshot({ path: evidence + '/mapa-escritorio.png', style: '.site-header { opacity: 0 !important; }' });

  await page.setViewportSize({ width: 1024, height: 768 });
  await verifyMapLayout(page);
  await atlas.getByRole('heading', { name: 'Estadio Monumental', exact: true }).waitFor();

  const tablet = await browser.newContext({ ...devices['iPad (gen 7)'], reducedMotion: 'reduce' });
  const tabletPage = await ready(tablet);
  await noOverflow(tabletPage);
  await verifyMapLayout(tabletPage);

  const phone = await browser.newContext({ ...devices['iPhone 13'], reducedMotion: 'reduce' });
  const mobile = await ready(phone);
  await noOverflow(mobile);
  await verifyMapLayout(mobile);
  await mobile.getByRole('button', { name: 'Abrir menú' }).tap();
  await mobile.getByRole('navigation').getByRole('link', { name: 'Mapa' }).tap();
  assert.ok(mobile.url().endsWith('#mapa'));
  assert.equal(await mobile.getByRole('button', { name: 'Abrir menú' }).getAttribute('aria-expanded'), 'false');
  await mobile.locator('#mapa').getByRole('button', { name: 'Arica', exact: true }).tap();
  await mobile.locator('#mapa').getByRole('heading', { name: 'Estadio Carlos Dittborn' }).waitFor();
  const map = mobile.locator('#mapa');
  for (const [city, stadium] of [['Coquimbo', 'Francisco Sánchez Rumoroso'], ['La Serena', 'Estadio La Portada'], ['Antofagasta', 'Estadio Regional Calvo y Bascuñán']]) {
    await map.getByRole('button', { name: city, exact: true }).tap();
    await map.getByRole('heading', { name: stadium, exact: true }).waitFor();
  }
  for (const city of ['La Calera', 'San Felipe', 'Limache', 'Quillota', 'Valparaíso', 'Viña del Mar', 'Santiago', 'Recoleta', 'San Bernardo']) {
    const pin = map.getByRole('button', { name: city, exact: true });
    await pin.tap();
    assert.equal(await pin.getAttribute('aria-pressed'), 'true');
  }
  await map.getByRole('button', { name: 'Valparaíso', exact: true }).tap();

  const pendingFilter = mobile.getByRole('button', { name: 'Pendientes 19', exact: true });
  await pendingFilter.tap();
  assert.equal(await mobile.locator('.stadium-card').count(), 19);
  assert.equal(await mobile.locator('.stadium-card a').count(), 0);
  await mobile.getByRole('button', { name: 'Todos 31', exact: true }).tap();
  await mobile.getByLabel('Ciudad', { exact: true }).selectOption('Copiapó');
  assert.equal(await mobile.locator('.stadium-card').count(), 1);
  await mobile.getByRole('button', { name: 'Mostrar todos' }).tap();
  for (const image of await mobile.locator('.card-image img').all()) {
    await image.scrollIntoViewIfNeeded();
    await image.evaluate(picture => picture.decode());
  }
  await mobile.evaluate(() => window.scrollTo(0, 0));
  await evidenceFor(mobile, 'movil');
  if (evidence) await map.locator('.map-canvas').screenshot({ path: evidence + '/mapa-movil.png', style: '.site-header { opacity: 0 !important; }' });
  await mobile.setViewportSize({ width: 320, height: 700 });
  await verifyMapLayout(mobile);
  assert.deepEqual(errors, []);
  console.log('Escritorio, notebook, tablet y móvil: nombre oficial, 31 tarjetas, fotos, filtros, mapa sin solapamientos, navegación y consola.');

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
