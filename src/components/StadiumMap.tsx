import { useEffect, useRef, useState } from 'react';
import { Compass, MapPin } from 'lucide-react';
import { locations } from '../data/catalog.ts';
import countries from '../data/chile.json';
import { stadiums } from '../data/stadiums.ts';
import { StadiumLink, Status } from './Collection.tsx';

const cities = locations(stadiums);
const featured = stadiums.find(stadium => stadium.featured) ?? stadiums[0];
const initialCity = cities.find(city => city.name === featured.city) ?? cities[0];

const west = Math.min(-80, ...cities.map(city => city.longitude - 4));
const east = Math.max(-58, ...cities.map(city => city.longitude + 4));
const north = Math.max(-16, ...cities.map(city => city.latitude + 2.5));
const south = Math.min(-58, ...cities.map(city => city.latitude - 3));

function project(longitude: number, latitude: number) {
  return { x: (longitude - west) / (east - west), y: (north - latitude) / (north - south) };
}

const markers = cities.map(location => ({ location, point: project(location.longitude, location.latitude) }));

function Geography() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const context = element.getContext('2d');
    if (!context) return;

    function draw() {
      if (!element || !context) return;
      const { width, height } = element.getBoundingClientRect();
      if (!width || !height) return;
      const density = Math.min(window.devicePixelRatio || 1, 2);
      element.width = Math.round(width * density);
      element.height = Math.round(height * density);
      context.scale(density, density);
      context.lineJoin = 'round';

      for (const country of [...countries].sort((a, b) => Number(a.code === 'CHL') - Number(b.code === 'CHL'))) {
        const chile = country.code === 'CHL';
        context.beginPath();
        for (const polygon of country.polygons) {
          for (const ring of polygon) {
            ring.forEach(([longitude, latitude], index) => {
              const point = project(longitude, latitude);
              if (index === 0) context.moveTo(point.x * width, point.y * height);
              else context.lineTo(point.x * width, point.y * height);
            });
            context.closePath();
          }
        }
        context.fillStyle = chile ? '#3b4551' : '#1b2530';
        context.strokeStyle = chile ? '#a49170' : '#33404c';
        context.lineWidth = chile ? 1.1 : .65;
        context.fill('evenodd');
        context.stroke();
      }
    }

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <canvas ref={canvas} aria-hidden="true"/>;
}

export function StadiumMap() {
  const [city, setCity] = useState(initialCity);
  const [selected, setSelected] = useState(featured);
  return <section className="section atlas" id="mapa" aria-labelledby="map-title">
    <header className="section-head">
      <div><p className="section-label">El mapa</p><h2 id="map-title">Estadios en Chile</h2></div>
      <p>Selecciona una ciudad para ver los recintos de la colección que puedes explorar allí.</p>
    </header>
    <div className="atlas-panel">
      <div className="map-canvas" role="group" aria-label="Marcadores de ciudades en Chile">
        <Geography/>
        <span className="compass" aria-hidden="true"><Compass size={23} strokeWidth={1.25}/><b>N</b></span>
        <span className="ocean" aria-hidden="true">Océano<br/>Pacífico</span>
        {markers.map(({ location, point }, index) => {
          const offset = markers.some(other => other.location !== location
            && Math.hypot(other.point.x - point.x, other.point.y - point.y) < .045);
          return <button key={location.name} className={'map-pin ' + (index % 2 === 0 ? 'right' : 'left')}
            type="button" data-offset={offset} style={{ left: (point.x * 100) + '%', top: (point.y * 100) + '%' }}
            aria-pressed={location.name === city.name} onClick={() => { setCity(location); setSelected(location.venues.find(venue => venue.featured) ?? location.venues[0]); }}>
            <i aria-hidden="true"/><span>{location.name}</span>
          </button>;
        })}
        <a className="map-credit" href="https://www.naturalearthdata.com/about/">Natural Earth</a>
      </div>
      <div className="atlas-detail">
        <p className="city-label"><MapPin size={16} aria-hidden="true"/> {city.name} · {city.venues.length} {city.venues.length === 1 ? 'estadio' : 'estadios'}</p>
        {city.venues.length > 1 && <div className="venue-switch" role="group" aria-label={'Estadios en ' + city.name}>
          {city.venues.map(venue => <button key={venue.id} type="button" aria-pressed={selected.id === venue.id} onClick={() => setSelected(venue)}>{venue.name}</button>)}
        </div>}
        <div className="map-venue" aria-live="polite">
          <img src={selected.previewImage} width="960" height="594" loading="lazy" alt={'Captura del modelo 3D · ' + selected.fullName}/>
          <Status stadium={selected}/>
          <h3>{selected.name}</h3>
          <p>{selected.team}</p>
          <StadiumLink stadium={selected}/>
        </div>
      </div>
    </div>
  </section>;
}
