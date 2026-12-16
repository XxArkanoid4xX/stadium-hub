import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown, ArrowUpRight, Box, CircleCheck, Clock, MapPin, Menu, X } from 'lucide-react';
import { Collection } from './components/Collection.tsx';
import { StadiumMap } from './components/StadiumMap.tsx';
import { getStats } from './data/catalog.ts';
import { stadiums } from './data/stadiums.ts';
import './style.css';

const links = [
  ['#inicio', 'Inicio'], ['#estadios', 'Estadios'], ['#mapa', 'Mapa'], ['#acerca', 'Acerca del proyecto'],
] as const;
const photoSource = 'https://commons.wikimedia.org/wiki/File:Panor%C3%A1mica_del_Estadio_Nacional,_Partido_Chile_-_Uruguay,_Copa_Am%C3%A9rica_Chile_2015.jpg';

function Brand() {
  return <a className="brand" href="#inicio" aria-label="Stadium Hub, inicio"><span className="brand-mark" aria-hidden="true"><i/></span><strong>STADIUM <span>HUB</span></strong></a>;
}

function Header() {
  const [open, setOpen] = useState(false);
  return <header className="site-header">
    <div className="topbar shell" onKeyDown={event => { if (event.key === 'Escape' && open) { setOpen(false); document.getElementById('menu-button')?.focus(); } }}>
      <Brand/>
      <button id="menu-button" className="menu-button" type="button" aria-expanded={open} aria-controls="site-nav" aria-label={open ? 'Cerrar menú' : 'Abrir menú'} onClick={() => setOpen(!open)}>{open ? <X size={22}/> : <Menu size={22}/>}</button>
      <nav id="site-nav" className={open ? 'open' : undefined} aria-label="Navegación principal">
        {links.map(([href, label]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
      </nav>
    </div>
  </header>;
}

function Hero() {
  return <section className="hero" id="inicio" aria-labelledby="hero-title">
    <div className="hero-background">
      <img src="/estadios/portada-nacional.webp" width="1800" height="424" fetchPriority="high" alt="Panorámica nocturna del Estadio Nacional antes de Chile–Uruguay, Copa América 2015"/>
    </div>
    <div className="shell hero-layout">
      <div className="hero-content">
        <h1 id="hero-title">STADIUM<br/>{' '}<em>HUB</em></h1>
        <p className="hero-intro">Exploración interactiva de estadios chilenos.</p>
        <a className="button primary" href="#estadios">Explorar estadios <ArrowDown size={20} aria-hidden="true"/></a>
      </div>
      <a className="hero-credit" href={photoSource}>Estadio Nacional · Copa América 2015 <ArrowUpRight size={14} aria-hidden="true"/></a>
    </div>
  </section>;
}

function Statistics() {
  const stats = getStats(stadiums);
  const items = [
    { number: stats.total, label: 'Estadios en el catálogo', Icon: Box },
    { number: stats.available, label: 'Estadios completados', Icon: CircleCheck },
    { number: stats.pending, label: 'Estadios pendientes', Icon: Clock },
    { number: stats.cities, label: 'Ciudades representadas', Icon: MapPin },
  ];
  return <section className="statistics" aria-label="Estadísticas de la colección">
    <dl className="shell">{items.map(({ number, label, Icon }) =>
      <div key={label}><Icon size={22} strokeWidth={1.55} aria-hidden="true"/><dt>{label}</dt><dd>{number}</dd></div>)}</dl>
  </section>;
}

function About() {
  return <section className="section about" id="acerca" aria-labelledby="about-title">
    <div>
      <p className="section-label">Acerca del proyecto</p>
      <h2 id="about-title">Una forma de conocer<br className="about-break"/> el fútbol chileno.</h2>
    </div>
    <div className="about-copy">
      <p>Stadium Hub reúne experiencias digitales dedicadas a la arquitectura de los estadios chilenos, sus equipos y las ciudades que los rodean.</p>
      <p>Las fichas de los estadios completados abren su visor original. Allí puedes explorar el modelo y, según la experiencia, comparar tribunas y perspectivas desde distintas localidades.</p>
      <details className="photo-credits">
        <summary>Créditos de las fotografías del catálogo</summary>
        <p>Fotografías recortadas y convertidas a WebP.</p>
        <ul>
          {stadiums.map(({ id, name, photo }) => photo && <li key={id}>
            <a href={photo.source}>{name}</a> · {photo.artist} · {photo.licenseUrl ? <a href={photo.licenseUrl}>{photo.license}</a> : photo.license}
          </li>)}
        </ul>
      </details>
      <p className="about-credits">Fotografía de portada de <a href={photoSource}>Abbagliati</a>, redimensionada de la original y publicada bajo <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p>
    </div>
  </section>;
}

function App() {
  return <>
    <a className="skip" href="#estadios">Ir a la colección de estadios</a>
    <Header/>
    <main>
      <Hero/>
      <Statistics/>
      <div className="shell">
        <Collection/>
        <StadiumMap/>
        <About/>
      </div>
    </main>
    <footer className="site-footer"><div className="shell footer-inner"><Brand/><span>Experiencias digitales de estadios chilenos</span><a href="#inicio">Volver al inicio ↑</a></div></footer>
  </>;
}

createRoot(document.getElementById('root')!).render(<App/>);
