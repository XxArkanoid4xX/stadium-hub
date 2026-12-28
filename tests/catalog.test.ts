import assert from 'node:assert/strict';
import test from 'node:test';
import { allFilters, filterStadiums, getStats, locations } from '../src/data/catalog.ts';
import { stadiums } from '../src/data/stadiums.ts';
import { createMapLayout } from '../src/data/mapLayout.ts';

test('El inventario cuenta experiencias y ciudades sin duplicar Santiago', () => {
  const published = Object.fromEntries(stadiums.filter(stadium => stadium.status === 'live' && stadium.productionUrl).map(stadium => [stadium.id, stadium.productionUrl]));
  for (const id of ['monumental', 'nacional', 'iquique', 'arica', 'calama', 'antofagasta', 'el-cobre', 'copiapo', 'la-portada', 'coquimbo', 'san-felipe', 'nicolas-chahuan']) assert.ok(published[id]);
  assert.equal(published['lucio-farina'], 'https://estadio-lucio-farina-fernandez.vercel.app/');
  assert.equal(published['gustavo-ocaranza'], 'https://estadio-gustavo-ocaranza.vercel.app/');
  const stats = getStats(stadiums);
  assert.equal(stats.total, 31);
  assert.equal(stats.available, 14);
  assert.equal(stats.pending, 17);
  assert.equal(stats.offline, 0);
  assert.equal(Object.keys(published).length, 14);
  assert.equal(getStats(stadiums).cities, locations(stadiums).length);
  assert.equal(new Set(stadiums.map(stadium => stadium.id)).size, stadiums.length);
  assert.equal(new Set(stadiums.map(stadium => stadium.fullName)).size, stadiums.length);
  assert.equal(new Set(Object.values(published)).size, Object.keys(published).length);
});

test('El buscador acepta la denominación oficial, nombres sin tildes y equipos', () => {
  for (const [query, id] of [['ESTADIO REGIONAL CALVO Y BASCUNAN', 'antofagasta'], ['calvo y bascunan', 'antofagasta'], ['JULIO MARTINEZ', 'nacional'], ['  colo colo  ', 'monumental'], ['ramon estay', 'iquique'], ['codelco salvador', 'el-cobre'], ['leon de atacama', 'copiapo'], ['papayeros', 'la-portada'], ['coloso del llano', 'coquimbo'], ['limache', 'gustavo-ocaranza'], ['tomateros', 'gustavo-ocaranza'], ['quillota', 'lucio-farina'], ['lucio farina', 'lucio-farina'], ['canarios', 'lucio-farina'], ['union san felipe', 'san-felipe'], ['nicolas chahuan nazar', 'nicolas-chahuan']]) {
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

test('El mapa conserva las coordenadas y separa las etiquetas de la zona central por lado', () => {
  const cities = locations(stadiums);
  const expectedSide = {
    'La Calera': 'left', 'Limache': 'left', 'Quillota': 'left', 'Valparaíso': 'left', 'Viña del Mar': 'left',
    'San Felipe': 'right', 'Santiago': 'right', 'Recoleta': 'right', 'San Bernardo': 'right',
  };

  for (const width of [282, 720, 805]) {
    const { markers, project } = createMapLayout(cities, { width, height: 810 });
    assert.equal(markers.length, cities.length);
    assert.deepEqual(markers.map(marker => marker.location.name), cities.map(city => city.name));
    assert.deepEqual([...markers].sort((a, b) => a.label.y - b.label.y).map(marker => marker.location.name),
      cities.map(city => city.name));
    for (const city of cities) {
      const marker = markers.find(item => item.location.name === city.name);
      assert.ok(marker);
      assert.deepEqual(marker.point, project(city.longitude, city.latitude));
    }

    for (const [city, side] of Object.entries(expectedSide)) {
      assert.equal(markers.find(marker => marker.location.name === city)?.side, side, city);
    }

    for (const side of ['left', 'right']) {
      const lane = markers.filter(marker => marker.side === side);
      assert.ok(lane[0].label.y >= 34);
      assert.ok(lane.at(-1)!.label.y <= 776);
      for (const [index, marker] of lane.entries()) {
        if (index > 0) assert.ok(marker.label.y - lane[index - 1].label.y >= 47.99);
      }
    }
  }
});

test('Las fichas pendientes corresponden a los 17 recintos y carecen de URL de visor', () => {
  const pending = filterStadiums(stadiums, { ...allFilters, status: 'pending' });
  assert.deepEqual(Object.fromEntries(pending.map(stadium => [stadium.id, stadium.city])), {
    'elias-figueroa': 'Valparaíso', sausalito: 'Viña del Mar',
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
