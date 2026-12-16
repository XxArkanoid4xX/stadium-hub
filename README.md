# Stadium Hub

Portal de experiencias digitales dedicadas a estadios chilenos. Reúne una colección con búsqueda y filtros, capturas de los visores y un mapa interactivo por ciudad. Cada enlace de exploración abre el proyecto de origen.

## Inventario

El catálogo reúne diez experiencias en nueve ciudades. Los alias de producción se contrastaron con Vercel y los repositorios de cada proyecto. Los visores están construidos con React, TypeScript, Three.js y Vite. Antofagasta y Calama incluyen SunCalc y Temporal para sus simulaciones.

| Recinto | Ciudad | Equipo asociado | Producción | Código |
| --- | --- | --- | --- | --- |
| Estadio Monumental David Arellano | Santiago, Macul | Colo-Colo | [Visor](https://estadio-monumental-psi.vercel.app/) | [GitHub](https://github.com/XxArkanoid4xX/estadio-monumental) |
| Estadio Nacional Julio Martínez Prádanos | Santiago, Ñuñoa | Selección chilena | [Visor](https://estadio-nacional.vercel.app/) | [GitHub](https://github.com/XxArkanoid4xX/estadio-nacional) |
| Estadio Tierra de Campeones Ramón Estay Saavedra | Iquique | Deportes Iquique | [Visor](https://estadio-tierra-de-campeones.vercel.app/) | [GitHub](https://github.com/XxArkanoid4xX/estadio-tierra-de-campeones) |
| Estadio Carlos Dittborn | Arica | San Marcos de Arica | [Visor](https://estadio-carlos-dittborn.vercel.app/) | [GitHub](https://github.com/XxArkanoid4xX/estadio-carlos-dittborn) |
| Estadio Municipal Zorros del Desierto | Calama | Cobreloa | [Visor](https://zorros-del-desierto.vercel.app/) | [GitHub](https://github.com/XxArkanoid4xX/zorros-del-desierto) |
| Estadio Regional Calvo y Bascuñán, AFTA | Antofagasta | Deportes Antofagasta | [Visor](https://estadios-ebon.vercel.app/) | [GitHub](https://github.com/XxArkanoid4xX/estadios) |
| Estadio El Cobre Codelco Salvador | El Salvador | Cobresal | [Visor](https://estadio-el-cobre-cobresal.vercel.app/) | [GitHub](https://github.com/XxArkanoid4xX/estadio-el-cobre-cobresal) |
| Estadio Luis Valenzuela Hermosilla | Copiapó | Deportes Copiapó | [Visor](https://estadio-luis-valenzuela-hermosilla.vercel.app/) | [GitHub](https://github.com/XxArkanoid4xX/estadio-luis-valenzuela-hermosilla) |
| Estadio La Portada | La Serena | Deportes La Serena | [Visor](https://la-portada-3d.vercel.app/) | [GitHub](https://github.com/XxArkanoid4xX/estadio-la-portada-deportes-la-serena) |
| Estadio Francisco Sánchez Rumoroso | Coquimbo | Coquimbo Unido | [Visor](https://sanchez-rumoroso-3d.vercel.app/) | [GitHub](https://github.com/XxArkanoid4xX/estadio-francisco-sanchez-rumoroso-coquimbo-unido) |

## Desarrollo

Requiere Node.js 24 y npm. El portal es una aplicación estática en React, TypeScript y Vite.

```sh
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
npm run preview -- --port 4187
```

Con la compilación en ejecución, usa `npx playwright install chromium` y `npm run test:browser`. La variable `HUB_URL` permite verificar otro entorno. `HUB_EVIDENCE` añade capturas a la comprobación. Vercel sirve `dist` mediante `vercel.json`.

## Añadir un estadio

Añade el registro a [src/data/stadiums.ts](src/data/stadiums.ts) y coloca su captura optimizada en `public/estadios/`. Incluye una coordenada del recinto, ciudad, equipo, URL y estado. El catálogo, los filtros, los indicadores y el mapa se actualizan desde esa fuente. Un marcador agrupa los proyectos que comparten ciudad. El estado disponible requiere una URL de producción para habilitar el enlace. La comprobación HTTP en navegador informa de errores en los visores publicados.

## Imágenes y cartografía

- Las fichas usan capturas recortadas de las experiencias de la colección, convertidas a WebP. Monumental, Nacional, Iquique y Arica provienen de las sesiones de verificación de sus despliegues. Las de Calama y Antofagasta provienen de sus pruebas de navegador. El Cobre, Copiapó, La Portada y Sánchez Rumoroso se capturaron directamente de sus visores públicos.
- Portada de Abbagliati, redimensionada y convertida a WebP bajo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). [Panorámica del Estadio Nacional, Chile–Uruguay, Copa América 2015](https://commons.wikimedia.org/wiki/File:Panor%C3%A1mica_del_Estadio_Nacional,_Partido_Chile_-_Uruguay,_Copa_Am%C3%A9rica_Chile_2015.jpg).
- Contornos adaptados de [Natural Earth 1:50m, versión 5.1.2](https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2/geojson), en el dominio público. Los marcadores son orientativos y agrupan cada ciudad. Los botones de ciudades muy próximas se separan con líneas hacia sus posiciones en el mapa. [Términos de Natural Earth](https://www.naturalearthdata.com/about/).
- Ubicaciones usadas para las incorporaciones. [El Cobre](https://commons.wikimedia.org/wiki/Category:Estadio_El_Cobre) · [Luis Valenzuela Hermosilla](https://mapcarta.com/es/W157427529) · [La Portada](https://mapcarta.com/es/W91098324) · [Sánchez Rumoroso](https://mapcarta.com/W225503724).
