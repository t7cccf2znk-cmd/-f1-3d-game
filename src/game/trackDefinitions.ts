export interface TrackDefinition {
  readonly id: string;
  readonly name: string;
  readonly location: string;
  readonly controlPoints: readonly (readonly [number, number])[];
}

const GRAND_PRIX_POINTS: readonly (readonly [number, number])[] = [
  [-80, -120],
  [0, -120],
  [80, -120],
  [160, -120],
  [200, -80],
  [200, 0],
  [160, 40],
  [200, 80],
  [200, 160],
  [160, 200],
  [80, 200],
  [40, 160],
  [0, 200],
  [-80, 200],
  [-160, 200],
  [-200, 160],
  [-200, 80],
  [-160, 40],
  [-200, 0],
  [-200, -80],
  [-160, -120],
];

function radialPoints(
  radii: readonly number[],
  scaleX: number,
  scaleZ: number,
): [number, number][] {
  return radii.map((radius, index) => {
    const angle = -Math.PI / 2 + (index / radii.length) * Math.PI * 2;
    return [
      Math.round(Math.cos(angle) * radius * scaleX * 100) / 100,
      Math.round(Math.sin(angle) * radius * scaleZ * 100) / 100,
    ];
  });
}

export const TRACK_DEFINITIONS: readonly TrackDefinition[] = [
  {
    id: 'grand-prix',
    name: 'Circuit du Grand Prix',
    location: 'Europe',
    controlPoints: GRAND_PRIX_POINTS,
  },
  {
    id: 'cote',
    name: 'Circuit de la Côte',
    location: 'Méditerranée',
    controlPoints: radialPoints(
      [170, 185, 160, 195, 175, 155, 190, 180, 200, 165, 185, 155, 180, 195],
      1.15,
      0.85,
    ),
  },
  {
    id: 'foret',
    name: 'Circuit de la Forêt',
    location: 'Alpes',
    controlPoints: radialPoints(
      [200, 160, 210, 170, 195, 155, 205, 180, 215, 165, 200, 150, 210, 175, 195, 160],
      1,
      1.1,
    ),
  },
  {
    id: 'desert',
    name: 'Circuit du Désert',
    location: 'Afrique',
    controlPoints: radialPoints(
      [190, 210, 175, 200, 160, 220, 185, 205, 170, 215, 180, 200, 165, 220, 190, 210, 175, 205],
      1.25,
      0.75,
    ),
  },
];
