import { useEffect, useRef, useState } from 'react';
import { Compass, MapPin } from 'lucide-react';
import { locations } from '../data/catalog.ts';
import countries from '../data/chile.json';
import { stadiums } from '../data/stadiums.ts';
import { StadiumLink, StadiumPreview, Status } from './Collection.tsx';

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

const markers = cities.map((location, index) => {
  const point = project(location.longitude, location.latitude);
  const side = index % 2 === 0 ? 'right' : 'left';
  return { location, point, side, label: { x: side === 'right' ? .58 : .42, y: point.y } };
});
const markerTop = .055;
const markerBottom = .945;

// Separate labels on each side while leaving each location dot at its projected coordinates.
for (const side of ['left', 'right']) {
  const lane = markers.filter(marker => marker.side === side);
  const spacing = Math.min(.068, (markerBottom - markerTop) / Math.max(1, lane.length - 1));
  let previous = markerTop - spacing;
  for (const marker of lane) {
    marker.label.y = Math.max(marker.point.y, previous + spacing);
    previous = marker.label.y;
  }
  let next = markerBottom + spacing;
  for (const marker of [...lane].reverse()) {
    marker.label.y = Math.min(marker.label.y, next - spacing);
    next = marker.label.y;
  }
}

function Geography({ activeCity }: { activeCity: string }) {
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

      context.fillStyle = '#bfa47b';
      for (const { point } of markers) {
        context.beginPath();
        context.arc(point.x * width, point.y * height, 2, 0, Math.PI * 2);
        context.fill();
      }

      const selected = markers.find(marker => marker.location.name === activeCity);
      if (selected) {
        const { point, label } = selected;
        context.beginPath();
        context.moveTo(point.x * width, point.y * height);
        context.lineTo(label.x * width, label.y * height);
        context.strokeStyle = '#ead2a6';
        context.lineWidth = 1.5;
        context.stroke();
        context.beginPath();
        context.arc(point.x * width, point.y * height, 3.5, 0, Math.PI * 2);
        context.fillStyle = '#ead2a6';
        context.fill();
      }
    }

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(element);
    return () => observer.disconnect();
  }, [activeCity]);

  return <canvas ref={canvas} aria-hidden="true"/>;
}

export function StadiumMap() {
  const [city, setCity] = useState(initialCity);
  const [selected, setSelected] = useState(featured);
  return <section className="section atlas" id="mapa" aria-labelledby="map-title">
    <header className="section-head">
      <div><p className="section-label">El mapa</p><h2 id="map-title">Estadios en Chile</h2></div>
      <p>Selecciona una ciudad para ubicarla en el mapa y consultar sus recintos.</p>
    </header>
    <div className="atlas-panel">
      <div className="map-canvas" role="group" aria-label="Marcadores de ciudades en Chile">
        <Geography activeCity={city.name}/>
        <span className="compass" aria-hidden="true"><Compass size={23} strokeWidth={1.25}/><b>N</b></span>
        <span className="ocean" aria-hidden="true">Océano<br/>Pacífico</span>
        {markers.map(({ location, side, label }) =>
          <button key={location.name} className={'map-pin ' + side}
            type="button" style={{ left: (label.x * 100) + '%', top: (label.y * 100) + '%' }}
            aria-pressed={location.name === city.name} onClick={() => { setCity(location); setSelected(location.venues.find(venue => venue.featured) ?? location.venues[0]); }}>
            <i aria-hidden="true"/><span>{location.name}</span>
          </button>
        )}
        <a className="map-credit" href="https://www.naturalearthdata.com/about/">Natural Earth</a>
      </div>
      <div className="atlas-detail">
        <p className="city-label"><MapPin size={16} aria-hidden="true"/> {city.name} · {city.venues.length} {city.venues.length === 1 ? 'estadio' : 'estadios'}</p>
        {city.venues.length > 1 && <div className="venue-switch" role="group" aria-label={'Estadios en ' + city.name}>
          {city.venues.map(venue => <button key={venue.id} type="button" aria-pressed={selected.id === venue.id} onClick={() => setSelected(venue)}>{venue.name}</button>)}
        </div>}
        <div className="map-venue" aria-live="polite">
          <StadiumPreview stadium={selected}/>
          <Status stadium={selected}/>
          <h3>{selected.name}</h3>
          <p>{selected.team}</p>
          <StadiumLink stadium={selected}/>
        </div>
      </div>
    </div>
  </section>;
}
