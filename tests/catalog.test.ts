import assert from 'node:assert/strict';
import test from 'node:test';
import { allFilters, filterStadiums, getStats, locations } from '../src/data/catalog.ts';
import { stadiums } from '../src/data/stadiums.ts';

test('El inventario cuenta experiencias y ciudades sin duplicar Santiago', () => {
  const published = Object.fromEntries(stadiums.filter(stadium => stadium.status === 'live' && stadium.productionUrl).map(stadium => [stadium.id, stadium.productionUrl]));
  for (const id of ['monumental', 'nacional', 'iquique', 'arica', 'calama', 'antofagasta', 'el-cobre', 'copiapo', 'la-portada', 'coquimbo']) assert.ok(published[id]);
  assert.equal(getStats(stadiums).total, stadiums.length);
  assert.equal(getStats(stadiums).available, Object.keys(published).length);
  assert.equal(getStats(stadiums).cities, locations(stadiums).length);
  assert.equal(new Set(stadiums.map(stadium => stadium.id)).size, stadiums.length);
  assert.equal(new Set(Object.values(published)).size, Object.keys(published).length);
});

test('El buscador acepta la denominación completa, nombres sin tildes, equipos y AFTA', () => {
  for (const [query, id] of [['CALVO Y BASCUNAN', 'antofagasta'], ['afta', 'antofagasta'], ['JULIO MARTINEZ', 'nacional'], ['  colo colo  ', 'monumental'], ['ramon estay', 'iquique'], ['codelco salvador', 'el-cobre'], ['leon de atacama', 'copiapo'], ['papayeros', 'la-portada'], ['coloso del llano', 'coquimbo']]) {
    assert.deepEqual(filterStadiums(stadiums, { ...allFilters, query }).map(stadium => stadium.id), [id]);
  }
});

test('Los filtros se combinan y el estado en desarrollo funciona para futuras altas', () => {
  const planned = { ...stadiums[0], id: 'test', productionUrl: null, status: 'planned' as const, city: 'Talca' };
  const extended = [stadiums[0], stadiums[1], planned];
  assert.deepEqual(filterStadiums(extended, { ...allFilters, city: 'Santiago', team: 'Colo-Colo', status: 'live' }), [stadiums[0]]);
  assert.deepEqual(filterStadiums(extended, { ...allFilters, status: 'planned' }), [planned]);
  assert.equal(getStats(extended).development, 1);
  assert.equal(locations(extended).find(city => city.name === 'Talca')?.venues[0].id, planned.id);
});

test('El marcador de Santiago incluye las dos experiencias', () => {
  const santiago = locations(stadiums).find(city => city.name === 'Santiago');
  assert.ok(santiago?.venues.some(stadium => stadium.id === 'monumental'));
  assert.ok(santiago?.venues.some(stadium => stadium.id === 'nacional'));
  assert.ok(locations(stadiums).find(city => city.name === 'Arica'));
  assert.deepEqual(locations(stadiums).filter(city => ['La Serena', 'Coquimbo'].includes(city.name)).map(city => city.venues[0].id), ['la-portada', 'coquimbo']);
});
