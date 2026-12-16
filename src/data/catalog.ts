import type { Stadium, StadiumStatus } from './stadiums.ts';

export interface Filters {
  query: string;
  city: string;
  team: string;
  status: StadiumStatus | '';
}

export const allFilters: Filters = { query: '', city: '', team: '', status: '' };

function normalize(value: string) {
  return value.toLocaleLowerCase('es-CL').normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

export function filterStadiums(entries: readonly Stadium[], filters: Filters) {
  const terms = new Map<string, number>();
  for (const term of normalize(filters.query).split(' ').filter(Boolean)) {
    terms.set(term, (terms.get(term) ?? 0) + 1);
  }
  return entries.filter(stadium => {
    const words = normalize([stadium.name, stadium.fullName, stadium.city, stadium.locality, stadium.team, ...stadium.aliases].join(' ')).split(' ');
    return (!filters.city || stadium.city === filters.city)
      && (!filters.team || stadium.team === filters.team)
      && (!filters.status || stadium.status === filters.status)
      && [...terms].every(([term, repetitions]) => words.filter(word => word.includes(term)).length >= repetitions);
  });
}

export function getStats(entries: readonly Stadium[]) {
  return {
    total: entries.length,
    available: entries.filter(stadium => stadium.status === 'live' && Boolean(stadium.productionUrl)).length,
    pending: entries.filter(stadium => stadium.status === 'pending').length,
    offline: entries.filter(stadium => stadium.status === 'offline').length,
    cities: new Set(entries.map(stadium => stadium.city)).size,
  };
}

export function locations(entries: readonly Stadium[]) {
  const cities = new Map<string, Stadium[]>();
  for (const stadium of entries) {
    const current = cities.get(stadium.city) ?? [];
    current.push(stadium);
    cities.set(stadium.city, current);
  }
  return [...cities].map(([name, venues]) => ({
    name,
    venues,
    latitude: venues.reduce((total, entry) => total + entry.latitude, 0) / venues.length,
    longitude: venues.reduce((total, entry) => total + entry.longitude, 0) / venues.length,
  })).sort((a, b) => b.latitude - a.latitude);
}
