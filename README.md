# Stadium Hub

Portal de experiencias digitales dedicadas a estadios chilenos. Reúne una colección con búsqueda y filtros, capturas de los visores y un mapa interactivo por ciudad. Cada enlace de exploración abre el proyecto de origen.

## Inventario

El catálogo reúne 31 estadios. Catorce tienen un visor publicado y 17 figuran como pendientes. Los alias de producción se contrastaron con Vercel y los repositorios de cada proyecto. Los visores están construidos con React, TypeScript, Three.js y Vite. Antofagasta y Calama incluyen SunCalc y Temporal para sus simulaciones.

| Recinto | Ciudad | Equipo asociado | Producción |
| --- | --- | --- | --- |
| Estadio Monumental David Arellano | Santiago, Macul | Colo-Colo | [Visor](https://estadio-monumental-psi.vercel.app/) |
| Estadio Nacional Julio Martínez Prádanos | Santiago, Ñuñoa | Selección chilena | [Visor](https://estadio-nacional.vercel.app/) |
| Estadio Tierra de Campeones Ramón Estay Saavedra | Iquique | Deportes Iquique | [Visor](https://estadio-tierra-de-campeones.vercel.app/) |
| Estadio Carlos Dittborn | Arica | San Marcos de Arica | [Visor](https://estadio-carlos-dittborn.vercel.app/) |
| Estadio Municipal Zorros del Desierto | Calama | Cobreloa | [Visor](https://zorros-del-desierto.vercel.app/) |
| Estadio Regional Calvo y Bascuñán | Antofagasta | Deportes Antofagasta | [Visor](https://estadios-ebon.vercel.app/) |
| Estadio El Cobre Codelco Salvador | El Salvador | Cobresal | [Visor](https://estadio-el-cobre-cobresal.vercel.app/) |
| Estadio Luis Valenzuela Hermosilla | Copiapó | Deportes Copiapó | [Visor](https://estadio-luis-valenzuela-hermosilla.vercel.app/) |
| Estadio La Portada | La Serena | Deportes La Serena | [Visor](https://la-portada-3d.vercel.app/) |
| Estadio Francisco Sánchez Rumoroso | Coquimbo | Coquimbo Unido | [Visor](https://sanchez-rumoroso-3d.vercel.app/) |
| Estadio Municipal de San Felipe | San Felipe | Unión San Felipe | [Visor](https://estadio-municipal-san-felipe.vercel.app/) |
| Estadio Municipal Nicolás Chahuán Nazar | La Calera | Unión La Calera | [Visor](https://estadio-nicolas-chahuan-nazar.vercel.app/) |
| Estadio Gustavo Ocaranza Zavala | Limache | Deportes Limache | [Visor](https://estadio-gustavo-ocaranza.vercel.app/) |
| Estadio Bicentenario Lucio Fariña Fernández | Quillota | San Luis de Quillota | [Visor](https://estadio-lucio-farina-fernandez.vercel.app/) |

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

Añade los recintos pendientes a [src/data/pendingStadiums.ts](src/data/pendingStadiums.ts). Incluye nombre, ciudad y coordenadas del recinto. Los registros pendientes tienen su propia tarjeta y una ficha en el mapa. Al publicar una experiencia, mueve su registro a [src/data/stadiums.ts](src/data/stadiums.ts) con el estado `live`, su URL de producción y una captura optimizada en `public/estadios/`.

Las cifras y los filtros se calculan desde el catálogo. Cada marcador agrupa los recintos de una ciudad. El mapa conserva las coordenadas de las ciudades y separa sus etiquetas hacia ambos lados. Una línea une la etiqueta seleccionada con su punto geográfico. Las pruebas de navegador verifican los enlaces de los visores publicados.

## Imágenes y cartografía

- Las fichas pendientes usan fotografías de Wikimedia Commons con licencias de reutilización verificadas, recortadas y convertidas a WebP. Las fuentes y las licencias individuales se registran en [src/data/stadiumPhotos.ts](src/data/stadiumPhotos.ts) y se muestran en los créditos del portal. La ficha del Estadio Municipal Joaquín Muñoz García incluye un indicador de fotografía pendiente.
- Las fichas de visores publicados usan capturas recortadas de las experiencias de la colección, convertidas a WebP. Calama, Antofagasta, Monumental, Nacional, El Cobre, Copiapó, La Portada, Sánchez Rumoroso, San Felipe, La Calera, Limache y Quillota se capturaron directamente de sus visores públicos. Las de Iquique y Arica provienen de las sesiones de verificación de sus despliegues.
- Portada de Abbagliati, redimensionada y convertida a WebP bajo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). [Panorámica del Estadio Nacional, Chile–Uruguay, Copa América 2015](https://commons.wikimedia.org/wiki/File:Panor%C3%A1mica_del_Estadio_Nacional,_Partido_Chile_-_Uruguay,_Copa_Am%C3%A9rica_Chile_2015.jpg).
- Contornos adaptados de [Natural Earth 1:50m, versión 5.1.2](https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2/geojson), en el dominio público. Los marcadores son orientativos y agrupan cada ciudad. [Términos de Natural Earth](https://www.naturalearthdata.com/about/).
- Referencias de nomenclatura de los nuevos recintos. [Catastro del Consejo para la Transparencia](https://www.consejotransparencia.cl/wp-content/uploads/fiscalizacion_dai/2025/04/Informe-FE-Estadios_v3_febrero2025.pdf#page=19) · [Gustavo Ocaranza, ANFP](https://www.anfp.cl/clubes/deportes-limache/) · [Claro Arena](https://claroarena.cl/claro-arena/) · [Iván Azócar Bernales, IND](https://ind.cl/noticias/ind-rinde-homenaje-a-un-idolo-fiscal-de-talca-ahora-se-llama-estadio-bicentenario-ivan-azocar-bernales/) · [Joaquín Muñoz García, Municipalidad de Santa Cruz](https://munisantacruz.cl/cuenta-publica-gestion-2025/).
- Ubicaciones usadas para las incorporaciones anteriores. [El Cobre](https://commons.wikimedia.org/wiki/Category:Estadio_El_Cobre) · [Luis Valenzuela Hermosilla](https://mapcarta.com/es/W157427529) · [La Portada](https://mapcarta.com/es/W91098324) · [Sánchez Rumoroso](https://mapcarta.com/W225503724).
