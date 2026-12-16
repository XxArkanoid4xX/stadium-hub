import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Compass, MapPin } from 'lucide-react';
import { locations } from '../data/catalog.ts';
import countries from '../data/chile.json';
import { createMapLayout, type MapSize } from '../data/mapLayout.ts';
import { stadiums } from '../data/stadiums.ts';
import { StadiumLink, StadiumPreview, Status } from './Collection.tsx';

const cities = locations(stadiums);
const featured = stadiums.find(stadium => stadium.featured) ?? stadiums[0];
const initialCity = cities.find(city => city.name === featured.city) ?? cities[0];
const terrain = [...countries].sort((a, b) => Number(a.code === 'CHL') - Number(b.code === 'CHL'));

type City = (typeof cities)[number];
type CityLayout = ReturnType<typeof createMapLayout<City>>;

function Geography({ activeCity, layout, size }: { activeCity: string; layout: CityLayout; size: MapSize }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext('2d');
    if (!element || !context) return;

    const { width, height } = size;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    element.width = Math.round(width * density);
    element.height = Math.round(height * density);
    context.scale(density, density);
    context.lineJoin = 'round';

    for (const country of terrain) {
      const chile = country.code === 'CHL';
      context.beginPath();
      for (const polygon of country.polygons) {
        for (const ring of polygon) {
          ring.forEach(([longitude, latitude], index) => {
            const point = layout.project(longitude, latitude);
            if (index === 0) context.moveTo(point.x, point.y);
            else context.lineTo(point.x, point.y);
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
    for (const { point } of layout.markers) {
      context.beginPath();
      context.arc(point.x, point.y, 2.25, 0, Math.PI * 2);
      context.fill();
    }

    const selected = layout.markers.find(marker => marker.location.name === activeCity);
    if (selected) {
      const { point, label, side } = selected;
      context.beginPath();
      context.moveTo(point.x, point.y);
      context.lineTo(label.x + (side === 'left' ? 12 : -12), label.y);
      context.lineTo(label.x, label.y);
      context.strokeStyle = '#d9bd89';
      context.lineWidth = 1.25;
      context.stroke();
      context.beginPath();
      context.arc(point.x, point.y, 4, 0, Math.PI * 2);
      context.fillStyle = '#ead2a6';
      context.fill();
    }
  }, [activeCity, layout, size]);

  return <canvas ref={canvas} aria-hidden="true"/>;
}

export function StadiumMap() {
  const surface = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<MapSize>({ width: 0, height: 0 });
  const [city, setCity] = useState(initialCity);
  const [selected, setSelected] = useState(featured);

  useLayoutEffect(() => {
    const element = surface.current;
    if (!element) return;

    function measure() {
      if (!element) return;
      const { clientWidth: width, clientHeight: height } = element;
      setSize(current => current.width === width && current.height === height ? current : { width, height });
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const layout = useMemo(() => size.width && size.height ? createMapLayout(cities, size) : null, [size]);

  return <section className="section atlas" id="mapa" aria-labelledby="map-title">
    <header className="section-head">
      <div><p className="section-label">El mapa</p><h2 id="map-title">Estadios en Chile</h2></div>
      <p>Selecciona una ciudad para ubicarla en el mapa y consultar sus recintos.</p>
    </header>
    <div className="atlas-panel">
      <div ref={surface} className="map-canvas" role="group" aria-label="Marcadores de ciudades en Chile">
        {layout && <Geography activeCity={city.name} layout={layout} size={size}/>}
        <span className="compass" aria-hidden="true"><Compass size={23} strokeWidth={1.25}/><b>N</b></span>
        <span className="ocean" aria-hidden="true">Océano<br/>Pacífico</span>
        {layout?.markers.map(({ location, side, label }) =>
          <button key={location.name} className={'map-pin ' + side}
            type="button" style={{ left: label.x, top: label.y }}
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
