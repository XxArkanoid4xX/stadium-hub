interface MapLocation {
  latitude: number;
  longitude: number;
}

interface Point {
  x: number;
  y: number;
}

interface MapMarker<Location> {
  location: Location;
  point: Point;
  side: 'left' | 'right';
  label: Point;
}

export interface MapSize {
  width: number;
  height: number;
}

const edge = 34;
const sameSideGap = 48;
const oppositeSideGap = 8;

function spaceLabels<Location>(markers: MapMarker<Location>[], height: number) {
  if (markers.length === 0) return;

  // Keep the north-to-south reading order across both columns.
  const lastOnSide = { left: -sameSideGap, right: -sameSideGap };
  let offset = -oppositeSideGap;
  const gaps = markers.map(({ side }) => {
    offset = Math.max(offset + oppositeSideGap, lastOnSide[side] + sameSideGap);
    lastOnSide[side] = offset;
    return offset;
  });
  const fit = Math.min(1, (height - 2 * edge) / Math.max(1, offset));
  const ceiling = height - edge - fit * offset;
  const groups: { total: number; count: number }[] = [];

  // Center groups of nearby labels around their geographic points.
  for (const [index, { point }] of markers.entries()) {
    let group = { total: point.y - fit * gaps[index], count: 1 };
    while (groups.length > 0) {
      const previous = groups[groups.length - 1];
      if (previous.total / previous.count <= group.total / group.count) break;
      groups.pop();
      group = { total: previous.total + group.total, count: previous.count + group.count };
    }
    groups.push(group);
  }

  let index = 0;
  for (const group of groups) {
    const first = Math.min(ceiling, Math.max(edge, group.total / group.count));
    for (let item = 0; item < group.count; item++, index++) {
      markers[index].label.y = first + fit * gaps[index];
    }
  }
}

export function createMapLayout<Location extends MapLocation>(locations: readonly Location[], { width, height }: MapSize) {
  const latitudes = locations.map(location => location.latitude);
  const longitudes = locations.map(location => location.longitude);
  const north = Math.max(-16, ...latitudes.map(latitude => latitude + 2.5));
  const south = Math.min(-58, ...latitudes.map(latitude => latitude - 3));
  const centerLongitude = (Math.min(...longitudes) + Math.max(...longitudes)) / 2;
  const latitudeScale = (height - 2 * edge) / (north - south);
  const longitudeScale = Math.min((width - 2 * edge) / 22, latitudeScale * .9);
  const labelColumn = Math.min(width * .46, Math.max(130, width * .325));

  function project(longitude: number, latitude: number): Point {
    return {
      x: width / 2 + (longitude - centerLongitude) * longitudeScale,
      y: edge + (north - latitude) * latitudeScale,
    };
  }

  const sorted = [...locations].sort((a, b) => b.latitude - a.latitude);
  const markers = sorted.map((location, index): MapMarker<Location> => {
    const point = project(location.longitude, location.latitude);
    const central = location.latitude >= -33.72 && location.latitude <= -32.55;
    // Keep the coastal cities west of the metropolitan group in the dense central zone.
    const left = central ? location.longitude < -71 : index % 2 === 1;
    return {
      location, point, side: left ? 'left' : 'right',
      label: { x: left ? labelColumn : width - labelColumn, y: point.y },
    };
  });

  spaceLabels(markers, height);

  return { markers, project };
}
