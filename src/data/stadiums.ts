export const statusLabels = {
  live: 'Disponible',
  planned: 'En desarrollo',
  offline: 'Temporalmente sin acceso',
} as const;

export type StadiumStatus = keyof typeof statusLabels;

export interface Stadium {
  id: string;
  name: string;
  fullName: string;
  projectLabel?: string;
  city: string;
  locality: string;
  team: string;
  description: string;
  productionUrl: string | null;
  githubUrl: string | null;
  previewImage: string;
  status: StadiumStatus;
  technologies: readonly string[];
  featured: boolean;
  latitude: number;
  longitude: number;
  aliases: readonly string[];
}

const base = ['React', 'TypeScript', 'Three.js', 'Vite'] as const;
const solar = [...base, 'SunCalc', 'Temporal'];
const github = 'https://github.com/XxArkanoid4xX/';

export const stadiums: readonly Stadium[] = [
  {
    id: 'monumental', name: 'Estadio Monumental', fullName: 'Estadio Monumental David Arellano',
    city: 'Santiago', locality: 'Macul', team: 'Colo-Colo',
    description: 'Recorre las tribunas de la casa de Colo-Colo y mira la cancha desde tu localidad.',
    productionUrl: 'https://estadio-monumental-psi.vercel.app/', githubUrl: github + 'estadio-monumental',
    previewImage: '/estadios/monumental.webp', status: 'live', technologies: base, featured: false,
    latitude: -33.50661, longitude: -70.60594, aliases: ['David Arellano', 'Colo Colo'],
  },
  {
    id: 'nacional', name: 'Estadio Nacional', fullName: 'Estadio Nacional Julio Martínez Prádanos',
    city: 'Santiago', locality: 'Ñuñoa', team: 'Selección chilena',
    description: 'Explora el Coliseo Central, su pista atlética y la vista desde la marquesina.',
    productionUrl: 'https://estadio-nacional.vercel.app/', githubUrl: github + 'estadio-nacional',
    previewImage: '/estadios/nacional.webp', status: 'live', technologies: base, featured: true,
    latitude: -33.46424, longitude: -70.61059, aliases: ['La Roja', 'Chile', 'Coliseo Central'],
  },
  {
    id: 'iquique', name: 'Tierra de Campeones', fullName: 'Estadio Tierra de Campeones Ramón Estay Saavedra',
    city: 'Iquique', locality: 'Iquique', team: 'Deportes Iquique',
    description: 'Descubre la cubierta blanca del recinto reconstruido en 2020 y recorre su pista azul.',
    productionUrl: 'https://estadio-tierra-de-campeones.vercel.app/', githubUrl: github + 'estadio-tierra-de-campeones',
    previewImage: '/estadios/iquique.webp', status: 'live', technologies: base, featured: false,
    latitude: -20.24185, longitude: -70.1329, aliases: ['Dragones Celestes'],
  },
  {
    id: 'arica', name: 'Estadio Carlos Dittborn', fullName: 'Estadio Carlos Dittborn',
    city: 'Arica', locality: 'Arica', team: 'San Marcos de Arica',
    description: 'Entra al recinto mundialista de 1962 y elige una vista sobre su característica pista roja.',
    productionUrl: 'https://estadio-carlos-dittborn.vercel.app/', githubUrl: github + 'estadio-carlos-dittborn',
    previewImage: '/estadios/arica.webp', status: 'live', technologies: base, featured: false,
    latitude: -18.4875, longitude: -70.29917, aliases: ['Bravos del Morro'],
  },
  {
    id: 'calama', name: 'Zorros del Desierto', fullName: 'Estadio Municipal Zorros del Desierto',
    city: 'Calama', locality: 'Calama', team: 'Cobreloa',
    description: 'Recorre los cuatro sectores del estadio de Cobreloa con vistas desde las butacas y simulación solar.',
    productionUrl: 'https://zorros-del-desierto.vercel.app/', githubUrl: github + 'zorros-del-desierto',
    previewImage: '/estadios/calama.webp', status: 'live', technologies: solar, featured: false,
    latitude: -22.46028, longitude: -68.92056, aliases: ['Estadio Municipal de Calama'],
  },
  {
    id: 'antofagasta', name: 'Calvo y Bascuñán', fullName: 'Estadio Regional Calvo y Bascuñán', projectLabel: 'AFTA',
    city: 'Antofagasta', locality: 'Antofagasta', team: 'Deportes Antofagasta',
    description: 'Explora el estadio regional, compara perspectivas y consulta cómo cambia la luz en tu tribuna.',
    productionUrl: 'https://estadios-ebon.vercel.app/', githubUrl: github + 'estadios',
    previewImage: '/estadios/antofagasta.webp', status: 'live', technologies: solar, featured: false,
    latitude: -23.67014, longitude: -70.40460, aliases: ['AFTA', 'Estadio Regional 3D', 'Los Pumas'],
  },
  {
    id: 'el-cobre', name: 'Estadio El Cobre', fullName: 'Estadio El Cobre Codelco Salvador',
    city: 'El Salvador', locality: 'Diego de Almagro', team: 'Cobresal',
    description: 'Recorre la casa de Cobresal entre los cerros de Atacama y mira la cancha desde una localidad.',
    productionUrl: 'https://estadio-el-cobre-cobresal.vercel.app/', githubUrl: github + 'estadio-el-cobre-cobresal',
    previewImage: '/estadios/el-cobre.webp', status: 'live', technologies: base, featured: false,
    latitude: -26.25194, longitude: -69.62861, aliases: ['Codelco Salvador', 'Los Mineros'],
  },
  {
    id: 'copiapo', name: 'Estadio Luis Valenzuela Hermosilla', fullName: 'Estadio Luis Valenzuela Hermosilla',
    city: 'Copiapó', locality: 'Copiapó', team: 'Deportes Copiapó',
    description: 'Explora la casa del León de Atacama y compara la vista desde distintas filas del recinto.',
    productionUrl: 'https://estadio-luis-valenzuela-hermosilla.vercel.app/', githubUrl: github + 'estadio-luis-valenzuela-hermosilla',
    previewImage: '/estadios/copiapo.webp', status: 'live', technologies: base, featured: false,
    latitude: -27.37651, longitude: -70.32078, aliases: ['León de Atacama', 'Luis Valenzuela', 'LVH'],
  },
  {
    id: 'la-portada', name: 'Estadio La Portada', fullName: 'Estadio La Portada',
    city: 'La Serena', locality: 'La Serena', team: 'Deportes La Serena',
    description: 'Explora las tribunas, la pista atlética y las vistas desde las butacas de la casa granate.',
    productionUrl: 'https://la-portada-3d.vercel.app/', githubUrl: github + 'estadio-la-portada-deportes-la-serena',
    previewImage: '/estadios/la-portada.webp', status: 'live', technologies: base, featured: false,
    latitude: -29.91179, longitude: -71.25230, aliases: ['Los Papayeros', 'La Serena 3D'],
  },
  {
    id: 'coquimbo', name: 'Francisco Sánchez Rumoroso', fullName: 'Estadio Francisco Sánchez Rumoroso',
    city: 'Coquimbo', locality: 'El Llano', team: 'Coquimbo Unido',
    description: 'Descubre la cubierta de velas del Coloso del Llano y compara las perspectivas de sus tribunas y galerías.',
    productionUrl: 'https://sanchez-rumoroso-3d.vercel.app/', githubUrl: github + 'estadio-francisco-sanchez-rumoroso-coquimbo-unido',
    previewImage: '/estadios/coquimbo.webp', status: 'live', technologies: base, featured: false,
    latitude: -29.96523, longitude: -71.33832, aliases: ['Coloso del Llano', 'El Pirata'],
  },
];
