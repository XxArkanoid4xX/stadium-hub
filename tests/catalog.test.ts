import assert from 'node:assert/strict';
import test from 'node:test';
import { allFilters, filterStadiums, getStats, locations } from '../src/data/catalog.ts';
import { stadiums } from '../src/data/stadiums.ts';

test('El inventario cuenta experiencias y ciudades sin duplicar Santiago', () => {
  const published = Object.fromEntries(stadiums.filter(stadium => stadium.status === 'live' && stadium.productionUrl).map(stadium => [stadium.id, stadium.productionUrl]));
  for (const id of ['monumental', 'nacional', 'iquique', 'arica', 'calama', 'antofagasta', 'el-cobre', 'copiapo', 'la-portada', 'coquimbo']) assert.ok(published[id]);
  const stats = getStats(stadiums);
  assert.equal(stats.total, 31);
  assert.equal(stats.available, 10);
  assert.equal(stats.pending, 21);
  assert.equal(stats.offline, 0);
  assert.equal(Object.keys(published).length, 10);
  assert.equal(getStats(stadiums).cities, locations(stadiums).length);
  assert.equal(new Set(stadiums.map(stadium => stadium.id)).size, stadiums.length);
  assert.equal(new Set(stadiums.map(stadium => stadium.fullName)).size, stadiums.length);
  assert.equal(new Set(Object.values(published)).size, Object.keys(published).length);
});

test('El buscador acepta la denominación completa, nombres sin tildes, equipos y AFTA', () => {
  for (const [query, id] of [['CALVO Y BASCUNAN', 'antofagasta'], ['afta', 'antofagasta'], ['JULIO MARTINEZ', 'nacional'], ['  colo colo  ', 'monumental'], ['ramon estay', 'iquique'], ['codelco salvador', 'el-cobre'], ['leon de atacama', 'copiapo'], ['papayeros', 'la-portada'], ['coloso del llano', 'coquimbo']]) {
    assert.deepEqual(filterStadiums(stadiums, { ...allFilters, query }).map(stadium => stadium.id), [id]);
  }
});

test('Los filtros de búsqueda, ciudad, equipo y estado se combinan', () => {
  assert.deepEqual(filterStadiums(stadiums, { ...allFilters, city: 'Santiago', team: 'Colo-Colo', status: 'live' }), [stadiums[0]]);
  const talca = filterStadiums(stadiums, { ...allFilters, city: 'Talca', status: 'pending', query: 'Fiscal de Talca' });
  assert.deepEqual(talca.map(stadium => stadium.id), ['fiscal-talca']);
  assert.deepEqual(filterStadiums(stadiums, { ...allFilters, city: 'Talca', status: 'live' }), []);
});

test('El marcador de Santiago agrupa dos visores y cuatro estadios pendientes', () => {
  const santiago = locations(stadiums).find(city => city.name === 'Santiago');
  assert.deepEqual(santiago?.venues.map(stadium => stadium.id), ['monumental', 'nacional', 'la-florida', 'la-cisterna', 'claro-arena', 'santa-laura']);
  assert.ok(locations(stadiums).find(city => city.name === 'Arica'));
  assert.deepEqual(locations(stadiums).filter(city => ['La Serena', 'Coquimbo'].includes(city.name)).map(city => city.venues[0].id), ['la-portada', 'coquimbo']);
});

test('Las fichas pendientes corresponden a los 21 recintos y carecen de URL de visor', () => {
  const pending = filterStadiums(stadiums, { ...allFilters, status: 'pending' });
  assert.deepEqual(Object.fromEntries(pending.map(stadium => [stadium.id, stadium.city])), {
    'san-felipe': 'San Felipe', 'nicolas-chahuan': 'La Calera', 'gustavo-ocaranza': 'Limache',
    'lucio-farina': 'Quillota', 'elias-figueroa': 'Valparaíso', sausalito: 'Viña del Mar',
    'la-florida': 'Santiago', 'la-cisterna': 'Santiago', 'claro-arena': 'Santiago', 'santa-laura': 'Santiago',
    'leonel-sanchez': 'Recoleta', 'luis-navarro': 'San Bernardo', 'el-teniente': 'Rancagua',
    'joaquin-munoz': 'Santa Cruz', 'la-granja': 'Curicó', 'fiscal-talca': 'Talca',
    'nelson-oyarzun': 'Chillán', 'ester-roa': 'Concepción', 'huachipato-cap': 'Talcahuano',
    'german-becker': 'Temuco', chinquihue: 'Puerto Montt',
  });
  for (const stadium of pending) {
    assert.equal(stadium.productionUrl, null);
    assert.equal(Boolean(stadium.photo), Boolean(stadium.previewImage));
    if (stadium.photo) {
      assert.match(stadium.photo.source, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      assert.match(stadium.photo.license, /^CC BY/);
    }
  }
});
