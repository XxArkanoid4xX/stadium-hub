import { useId, useState } from 'react';
import { ArrowUpRight, ChevronDown, CodeXml, MapPin, Search, X } from 'lucide-react';
import { allFilters, filterStadiums, type Filters } from '../data/catalog.ts';
import { statusLabels, stadiums, type Stadium } from '../data/stadiums.ts';

export function Status({ stadium }: { stadium: Stadium }) {
  return <span className="status" data-status={stadium.status}><i aria-hidden="true"/>{statusLabels[stadium.status]}</span>;
}

export function StadiumLink({ stadium }: { stadium: Stadium }) {
  return stadium.status === 'live' && stadium.productionUrl
    ? <a className="visit" href={stadium.productionUrl} aria-label={'Explorar estadio · ' + stadium.name}>Explorar estadio <ArrowUpRight size={17} aria-hidden="true"/></a>
    : <span className="visit-pending">{statusLabels[stadium.status]}</span>;
}

function StadiumCard({ stadium }: { stadium: Stadium }) {
  return <article className="stadium-card">
    <div className="card-image">
      <img src={stadium.previewImage} alt={'Captura del modelo 3D · ' + stadium.fullName} width="960" height="594" loading="lazy" decoding="async"/>
      <Status stadium={stadium}/>
    </div>
    <div className="card-body">
      <p className="city-label"><MapPin size={14} aria-hidden="true"/> {stadium.city}{stadium.locality !== stadium.city ? ' · ' + stadium.locality : ''}{stadium.projectLabel ? ' · ' + stadium.projectLabel : ''}</p>
      <h3 title={stadium.fullName}>{stadium.name}</h3>
      <p className="team">{stadium.team}</p>
      <p className="description">{stadium.description}</p>
      <div className="card-actions">
        <StadiumLink stadium={stadium}/>
        {stadium.githubUrl && <a className="code-link" href={stadium.githubUrl} aria-label={'Código en GitHub · ' + stadium.name} title="Repositorio en GitHub"><CodeXml size={18} aria-hidden="true"/></a>}
      </div>
    </div>
  </article>;
}

const unique = (values: string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b, 'es-CL'));
const cities = unique(stadiums.map(stadium => stadium.city));
const teams = unique(stadiums.map(stadium => stadium.team));

function Options({ label, value, change, options }: {
  label: string;
  value: string;
  change: (value: string) => void;
  options: readonly (readonly [string, string])[];
}) {
  const id = useId();
  return <div className="filter-select">
    <label htmlFor={id}>{label}</label>
    <span className="filter-control"><select id={id} value={value} onChange={event => change(event.target.value)}>
      {options.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
    </select><ChevronDown size={15} aria-hidden="true"/></span>
  </div>;
}

export function Collection() {
  const [filters, setFilters] = useState(allFilters);
  const filtered = filterStadiums(stadiums, filters);
  const active = Object.values(filters).some(Boolean);

  function update<Key extends keyof Filters>(key: Key, value: Filters[Key]) {
    setFilters(current => ({ ...current, [key]: value }));
  }

  return <section className="section collection" id="estadios" tabIndex={-1} aria-labelledby="catalog-title">
    <header className="section-head">
      <div><p className="section-label">La colección</p><h2 id="catalog-title">Explora los estadios</h2></div>
      <p>Elige un recinto para recorrer sus tribunas y conocer la vista desde la cancha o una butaca.</p>
    </header>

    <div className="filters" role="group" aria-label="Filtros de estadios">
      <label className="filter-search">
        <span>Buscar</span>
        <span className="filter-control"><Search size={18} aria-hidden="true"/><input type="search" placeholder="Nombre, ciudad o equipo" value={filters.query} onChange={event => update('query', event.target.value)}/></span>
      </label>
      <Options label="Ciudad" value={filters.city} change={value => update('city', value)} options={[[ '', 'Todas las ciudades'], ...cities.map(city => [city, city] as const)]}/>
      <Options label="Equipo" value={filters.team} change={value => update('team', value)} options={[[ '', 'Todos los equipos'], ...teams.map(team => [team, team] as const)]}/>
      <Options label="Estado" value={filters.status} change={value => update('status', value as Filters['status'])} options={[[ '', 'Todos los estados'], ...Object.entries(statusLabels)]}/>
    </div>

    <div className="result-tools">
      <p role="status">{filtered.length} {filtered.length === 1 ? 'estadio' : 'estadios'}</p>
      <button type="button" className="clear-button" onClick={() => setFilters(allFilters)} disabled={!active}><X size={15} aria-hidden="true"/> Mostrar todos</button>
    </div>

    {filtered.length > 0 ? <div className="card-grid">{filtered.map(stadium => <StadiumCard key={stadium.id} stadium={stadium}/>)}</div>
      : <div className="no-results"><Search size={28} strokeWidth={1.5} aria-hidden="true"/><h3>No hay estadios que coincidan</h3><p>Prueba otra búsqueda o cambia los filtros.</p><button className="button secondary" onClick={() => setFilters(allFilters)}>Restablecer filtros</button></div>}
  </section>;
}
