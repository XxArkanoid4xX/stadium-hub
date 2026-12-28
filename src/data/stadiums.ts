import { pendingStadiums } from './pendingStadiums.ts';

export const statusLabels = {
  live: 'Disponible',
  pending: 'Pendiente',
  offline: 'Temporalmente sin acceso',
} as const;

export type StadiumStatus = keyof typeof statusLabels;

export interface StadiumPhoto {
  artist: string;
  source: string;
  license: string;
  licenseUrl?: string;
}

export interface Stadium {
  id: string;
  name: string;
  fullName: string;
  city: string;
  locality: string;
  team: string;
  description: string;
  productionUrl: string | null;
  previewImage: string | null;
  photo?: StadiumPhoto;
  status: StadiumStatus;
  technologies: readonly string[];
  featured: boolean;
  latitude: number;
  longitude: number;
  aliases: readonly string[];
}

const base = ['React', 'TypeScript', 'Three.js', 'Vite'] as const;
const solar = [...base, 'SunCalc', 'Temporal'];

export const stadiums: readonly Stadium[] = [
  {
    id: 'monumental', name: 'Estadio Monumental', fullName: 'Estadio Monumental David Arellano',
    city: 'Santiago', locality: 'Macul', team: 'Colo-Colo',
    description: 'Recorre las tribunas de la casa de Colo-Colo y mira la cancha desde tu localidad.',
    productionUrl: 'https://estadio-monumental-psi.vercel.app/',
    previewImage: '/estadios/monumental.webp', status: 'live', technologies: base, featured: false,
    latitude: -33.50661, longitude: -70.60594, aliases: ['David Arellano', 'Colo Colo'],
  },
  {
    id: 'nacional', name: 'Estadio Nacional', fullName: 'Estadio Nacional Julio Martínez Prádanos',
    city: 'Santiago', locality: 'Ñuñoa', team: 'Selección chilena',
    description: 'Explora el Coliseo Central, su pista atlética y la vista desde la marquesina.',
    productionUrl: 'https://estadio-nacional.vercel.app/',
    previewImage: '/estadios/nacional.webp', status: 'live', technologies: base, featured: true,
    latitude: -33.46424, longitude: -70.61059, aliases: ['La Roja', 'Chile', 'Coliseo Central'],
  },
  {
    id: 'iquique', name: 'Tierra de Campeones', fullName: 'Estadio Tierra de Campeones Ramón Estay Saavedra',
    city: 'Iquique', locality: 'Iquique', team: 'Deportes Iquique',
    description: 'Descubre la cubierta blanca del recinto reconstruido en 2020 y recorre su pista azul.',
    productionUrl: 'https://estadio-tierra-de-campeones.vercel.app/',
    previewImage: '/estadios/iquique.webp', status: 'live', technologies: base, featured: false,
    latitude: -20.24185, longitude: -70.1329, aliases: ['Dragones Celestes'],
  },
  {
    id: 'arica', name: 'Estadio Carlos Dittborn', fullName: 'Estadio Carlos Dittborn',
    city: 'Arica', locality: 'Arica', team: 'San Marcos de Arica',
    description: 'Entra al recinto mundialista de 1962 y elige una vista sobre su característica pista roja.',
    productionUrl: 'https://estadio-carlos-dittborn.vercel.app/',
    previewImage: '/estadios/arica.webp', status: 'live', technologies: base, featured: false,
    latitude: -18.4875, longitude: -70.29917, aliases: ['Bravos del Morro'],
  },
  {
    id: 'calama', name: 'Zorros del Desierto', fullName: 'Estadio Municipal Zorros del Desierto',
    city: 'Calama', locality: 'Calama', team: 'Cobreloa',
    description: 'Recorre los cuatro sectores del estadio de Cobreloa con vistas desde las butacas y simulación solar.',
    productionUrl: 'https://zorros-del-desierto.vercel.app/',
    previewImage: '/estadios/calama.webp', status: 'live', technologies: solar, featured: false,
    latitude: -22.46028, longitude: -68.92056, aliases: ['Estadio Municipal de Calama'],
  },
  {
    id: 'antofagasta', name: 'Estadio Regional Calvo y Bascuñán', fullName: 'Estadio Regional Calvo y Bascuñán',
    city: 'Antofagasta', locality: 'Antofagasta', team: 'Deportes Antofagasta',
    description: 'Compara perspectivas desde las tribunas y consulta cómo cambia la luz en tu ubicación.',
    productionUrl: 'https://estadios-ebon.vercel.app/',
    previewImage: '/estadios/antofagasta.webp', status: 'live', technologies: solar, featured: false,
    latitude: -23.67014, longitude: -70.40460, aliases: ['Estadio Regional 3D', 'Los Pumas'],
  },
  {
    id: 'el-cobre', name: 'Estadio El Cobre', fullName: 'Estadio El Cobre Codelco Salvador',
    city: 'El Salvador', locality: 'Diego de Almagro', team: 'Cobresal',
    description: 'Recorre la casa de Cobresal entre los cerros de Atacama y mira la cancha desde una localidad.',
    productionUrl: 'https://estadio-el-cobre-cobresal.vercel.app/',
    previewImage: '/estadios/el-cobre.webp', status: 'live', technologies: base, featured: false,
    latitude: -26.25194, longitude: -69.62861, aliases: ['Codelco Salvador', 'Los Mineros'],
  },
  {
    id: 'copiapo', name: 'Estadio Luis Valenzuela Hermosilla', fullName: 'Estadio Luis Valenzuela Hermosilla',
    city: 'Copiapó', locality: 'Copiapó', team: 'Deportes Copiapó',
    description: 'Explora la casa del León de Atacama y compara la vista desde distintas filas del recinto.',
    productionUrl: 'https://estadio-luis-valenzuela-hermosilla.vercel.app/',
    previewImage: '/estadios/copiapo.webp', status: 'live', technologies: base, featured: false,
    latitude: -27.37651, longitude: -70.32078, aliases: ['León de Atacama', 'Luis Valenzuela', 'LVH'],
  },
  {
    id: 'la-portada', name: 'Estadio La Portada', fullName: 'Estadio La Portada',
    city: 'La Serena', locality: 'La Serena', team: 'Deportes La Serena',
    description: 'Explora las tribunas, la pista atlética y las vistas desde las butacas de la casa granate.',
    productionUrl: 'https://la-portada-3d.vercel.app/',
    previewImage: '/estadios/la-portada.webp', status: 'live', technologies: base, featured: false,
    latitude: -29.91179, longitude: -71.25230, aliases: ['Los Papayeros', 'La Serena 3D'],
  },
  {
    id: 'coquimbo', name: 'Francisco Sánchez Rumoroso', fullName: 'Estadio Francisco Sánchez Rumoroso',
    city: 'Coquimbo', locality: 'El Llano', team: 'Coquimbo Unido',
    description: 'Descubre la cubierta de velas del Coloso del Llano y compara las perspectivas de sus tribunas y galerías.',
    productionUrl: 'https://sanchez-rumoroso-3d.vercel.app/',
    previewImage: '/estadios/coquimbo.webp', status: 'live', technologies: base, featured: false,
    latitude: -29.96523, longitude: -71.33832, aliases: ['Coloso del Llano', 'El Pirata'],
  },
  {
    id: 'san-felipe', name: 'Estadio Municipal de San Felipe', fullName: 'Estadio Municipal de San Felipe',
    city: 'San Felipe', locality: 'San Felipe', team: 'Unión San Felipe',
    description: 'Elige una localidad en el Municipal de avenida Maipú y compara la vista desde sus tribunas y galerías.',
    productionUrl: 'https://estadio-municipal-san-felipe.vercel.app/',
    previewImage: '/estadios/san-felipe.webp', status: 'live', technologies: base, featured: false,
    latitude: -32.74694, longitude: -70.73, aliases: ['Aconcagua', 'Javier Muñoz Delgado'],
  },
  {
    id: 'nicolas-chahuan', name: 'Estadio Municipal Nicolás Chahuán Nazar', fullName: 'Estadio Municipal Nicolás Chahuán Nazar',
    city: 'La Calera', locality: 'La Calera', team: 'Unión La Calera',
    description: 'Explora las dos cubiertas curvas y compara la vista desde Andes, Pacífico y la Galería Sur.',
    productionUrl: 'https://estadio-nicolas-chahuan-nazar.vercel.app/',
    previewImage: '/estadios/nicolas-chahuan.webp', status: 'live', technologies: base, featured: false,
    latitude: -32.78417, longitude: -71.19944, aliases: ['Nicolás Chahuán', 'El Chahuán'],
  },
  {
    id: 'gustavo-ocaranza', name: 'Estadio Gustavo Ocaranza Zavala', fullName: 'Estadio Gustavo Ocaranza Zavala',
    city: 'Limache', locality: 'Limache Viejo', team: 'Deportes Limache',
    description: 'Compara la vista desde la tribuna de Yungay y la galería de Yerbas Buenas. Consulta la sombra de la cubierta central a la hora del partido.',
    productionUrl: 'https://estadio-gustavo-ocaranza.vercel.app/',
    previewImage: '/estadios/limache-3d.webp', status: 'live', technologies: solar, featured: false,
    latitude: -33.01222, longitude: -71.25756, aliases: ['Tomateros'],
  },
  {
    id: 'lucio-farina', name: 'Estadio Bicentenario Lucio Fariña Fernández', fullName: 'Estadio Bicentenario Lucio Fariña Fernández',
    city: 'Quillota', locality: 'Quillota', team: 'San Luis de Quillota',
    description: 'Compara la vista desde Bulnes, Pinto y la galería Arauco. Elige una hora de partido para ver dónde llega la sombra de la cubierta.',
    productionUrl: 'https://estadio-lucio-farina-fernandez.vercel.app/',
    previewImage: '/estadios/quillota-3d.webp', status: 'live', technologies: solar, featured: false,
    latitude: -32.88760, longitude: -71.252, aliases: ['Municipal de Quillota', 'Canarios', 'Lucio Fariña Fernández'],
  },
  ...pendingStadiums,
];
