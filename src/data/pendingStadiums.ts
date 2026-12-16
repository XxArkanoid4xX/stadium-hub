import { photoCredits } from './stadiumPhotos.ts';
import type { Stadium } from './stadiums.ts';

type PendingVenue = Pick<Stadium, 'id' | 'name' | 'city' | 'latitude' | 'longitude' | 'team' | 'aliases'>
  & Partial<Pick<Stadium, 'locality' | 'description'>>;

const pendingVenues: readonly PendingVenue[] = [
  {
    id: 'san-felipe', name: 'Estadio Municipal de San Felipe', city: 'San Felipe',
    team: 'Unión San Felipe', latitude: -32.74694, longitude: -70.73, aliases: [],
  },
  {
    id: 'nicolas-chahuan', name: 'Estadio Municipal Nicolás Chahuán Nazar', city: 'La Calera',
    team: 'Unión La Calera', latitude: -32.78417, longitude: -71.19944, aliases: [],
  },
  {
    id: 'gustavo-ocaranza', name: 'Estadio Gustavo Ocaranza Zavala', city: 'Limache',
    team: 'Deportes Limache', latitude: -33.01222, longitude: -71.25756, aliases: [],
  },
  {
    id: 'lucio-farina', name: 'Estadio Bicentenario Lucio Fariña Fernández', city: 'Quillota',
    team: 'San Luis de Quillota', latitude: -32.88760, longitude: -71.252, aliases: ['Municipal de Quillota'],
  },
  {
    id: 'elias-figueroa', name: 'Estadio Elías Figueroa Brander', city: 'Valparaíso',
    team: 'Santiago Wanderers', latitude: -33.02228, longitude: -71.64, aliases: ['Estadio Playa Ancha'],
    description: 'El recinto de Playa Ancha.',
  },
  {
    id: 'sausalito', name: 'Estadio Municipal Sausalito', city: 'Viña del Mar',
    team: 'Everton de Viña del Mar', latitude: -33.01444, longitude: -71.535, aliases: [],
  },
  {
    id: 'la-florida', name: 'Estadio Bicentenario Municipal de La Florida', city: 'Santiago', locality: 'La Florida',
    team: 'Audax Italiano', latitude: -33.54083, longitude: -70.57833, aliases: [],
  },
  {
    id: 'la-cisterna', name: 'Estadio Municipal de La Cisterna', city: 'Santiago', locality: 'La Cisterna',
    team: 'Palestino', latitude: -33.52083, longitude: -70.67278, aliases: [],
  },
  {
    id: 'claro-arena', name: 'Claro Arena', city: 'Santiago', locality: 'Las Condes',
    team: 'Universidad Católica', latitude: -33.39594, longitude: -70.50066, aliases: ['San Carlos de Apoquindo', 'Cruzados'],
    description: 'El antiguo Estadio San Carlos de Apoquindo.',
  },
  {
    id: 'santa-laura', name: 'Estadio Santa Laura-Universidad SEK', city: 'Santiago', locality: 'Independencia',
    team: 'Unión Española', latitude: -33.40455, longitude: -70.65902, aliases: [],
  },
  {
    id: 'leonel-sanchez', name: 'Estadio Municipal Leonel Sánchez Lineros', city: 'Recoleta',
    team: 'Deportes Recoleta', latitude: -33.39958, longitude: -70.64157, aliases: ['Estadio Popular de Recoleta'],
  },
  {
    id: 'luis-navarro', name: 'Estadio Municipal Alcalde Luis Navarro Avilés', city: 'San Bernardo',
    team: '', latitude: -33.59448, longitude: -70.69027, aliases: ['Estadio Municipal de San Bernardo'],
  },
  {
    id: 'el-teniente', name: 'Estadio El Teniente', city: 'Rancagua',
    team: 'O’Higgins', latitude: -34.17778, longitude: -70.73750, aliases: ['Codelco El Teniente', 'OHiggins'],
  },
  {
    id: 'joaquin-munoz', name: 'Estadio Municipal Joaquín Muñoz García', city: 'Santa Cruz',
    team: 'Deportes Santa Cruz', latitude: -34.63910, longitude: -71.36840, aliases: [],
  },
  {
    id: 'la-granja', name: 'Estadio Bicentenario La Granja', city: 'Curicó',
    team: 'Curicó Unido', latitude: -34.97436, longitude: -71.23071, aliases: [],
  },
  {
    id: 'fiscal-talca', name: 'Estadio Bicentenario Iván Azócar Bernales', city: 'Talca',
    team: 'Rangers de Talca', latitude: -35.41972, longitude: -71.67389, aliases: ['Estadio Fiscal de Talca'],
    description: 'Conocido históricamente como Estadio Fiscal de Talca.',
  },
  {
    id: 'nelson-oyarzun', name: 'Estadio Bicentenario Municipal Nelson Oyarzún Arenas', city: 'Chillán',
    team: 'Ñublense', latitude: -36.61806, longitude: -72.10750, aliases: [],
  },
  {
    id: 'ester-roa', name: 'Estadio Municipal Alcaldesa Ester Roa Rebolledo', city: 'Concepción',
    team: 'Deportes Concepción', latitude: -36.81528, longitude: -73.02333, aliases: ['Estadio Collao'],
  },
  {
    id: 'huachipato-cap', name: 'Estadio Huachipato-CAP Acero', city: 'Talcahuano',
    team: 'Huachipato', latitude: -36.75556, longitude: -73.10722, aliases: ['Estadio CAP'],
  },
  {
    id: 'german-becker', name: 'Estadio Municipal Bicentenario Germán Becker Baechler', city: 'Temuco',
    team: 'Deportes Temuco', latitude: -38.74278, longitude: -72.61972, aliases: [],
  },
  {
    id: 'chinquihue', name: 'Estadio Bicentenario de Chinquihue', city: 'Puerto Montt',
    team: 'Deportes Puerto Montt', latitude: -41.49150, longitude: -72.98705, aliases: ['Estadio Regional de Chinquihue'],
  },
];

export const pendingStadiums: readonly Stadium[] = pendingVenues.map(venue => {
  const photo = photoCredits[venue.id];
  return {
    ...venue,
    fullName: venue.name,
    locality: venue.locality ?? venue.city,
    description: venue.description ?? '',
    productionUrl: null,
    status: 'pending',
    previewImage: photo ? '/estadios/' + venue.id + '.webp' : null,
    photo,
    technologies: [],
    featured: false,
  };
});
