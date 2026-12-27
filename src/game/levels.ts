import type { EdgeDef, LevelConfig, StarNode } from './types';

// Helper to build stars compactly: [id, x, y, r, name]
function stars(specs: [string, number, number, number, string][]): StarNode[] {
  return specs.map(([id, x, y, r, name]) => ({ id, x, y, r, name }));
}

function edges(pairs: [string, string][]): EdgeDef[] {
  return pairs.map(([from, to]) => ({ from, to }));
}

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    title: 'The First Thread',
    subtitle: 'Riverside Shrine at Dusk',
    story:
      'A storm has unraveled the threads between the shrine stars. Weave the sky-knot back together so the villagers\u2019 wishes can begin their climb.',
    stars: stars([
      ['a', 16, 62, 22, 'Hikoboshi'],
      ['b', 34, 30, 17, ' Orihime'],
      ['c', 50, 66, 16, 'Bridge'],
      ['d', 70, 26, 15, 'Akari'],
      ['e', 86, 58, 15, 'Y\u016brei'],
    ]),
    solution: edges([
      ['a', 'b'],
      ['b', 'c'],
      ['c', 'd'],
      ['d', 'e'],
      ['a', 'c'],
      ['b', 'd'],
      ['c', 'e'],
    ]),
    prewoven: edges([
      ['a', 'b'],
      ['b', 'c'],
    ]),
    wishes: [
      { x: 30, y: 78 },
      { x: 62, y: 44 },
      { x: 80, y: 82 },
    ],
    time: 90,
    par: 1700,
  },
  {
    id: 2,
    title: 'River of Heaven',
    subtitle: 'Across the Amanogawa',
    story:
      'The great river of stars divides two lovers\u2019 constellations. Each thread you weave becomes a bridge plank; every plank must hold.',
    stars: stars([
      ['a', 10, 50, 20, 'Orihime'],
      ['b', 26, 22, 15, 'Suzu'],
      ['c', 26, 78, 15, 'Kawa'],
      ['d', 50, 50, 18, 'Bridge'],
      ['e', 74, 22, 15, 'Tsuki'],
      ['f', 74, 78, 15, 'Nagi'],
      ['g', 90, 50, 20, 'Hikoboshi'],
    ]),
    solution: edges([
      ['a', 'b'],
      ['a', 'c'],
      ['b', 'd'],
      ['c', 'd'],
      ['d', 'e'],
      ['d', 'f'],
      ['e', 'g'],
      ['f', 'g'],
      ['b', 'c'],
      ['e', 'f'],
    ]),
    prewoven: edges([
      ['a', 'b'],
      ['a', 'c'],
      ['g', 'e'],
      ['g', 'f'],
    ]),
    wishes: [
      { x: 40, y: 60 },
      { x: 50, y: 30 },
      { x: 60, y: 72 },
      { x: 44, y: 88 },
    ],
    time: 120,
    par: 2000,
  },
  {
    id: 3,
    title: 'Festival of Stars',
    subtitle: 'The Grand Sky-Loom',
    story:
      'On the night of the festival, a hundred lanterns await. Weave the grand loom perfectly and every wish on the river will find its star.',
    stars: stars([
      ['a', 8, 40, 18, 'Kaze'],
      ['b', 22, 70, 15, 'Yuzu'],
      ['c', 24, 14, 15, 'Hana'],
      ['d', 44, 42, 20, 'Loom'],
      ['e', 46, 86, 15, 'Ito'],
      ['f', 62, 12, 15, 'Rin'],
      ['g', 66, 62, 16, 'Kotaro'],
      ['h', 82, 34, 15, 'Momo'],
      ['i', 92, 76, 18, 'Hikoboshi'],
      ['j', 90, 8, 13, 'Orihime'],
    ]),
    solution: edges([
      ['a', 'b'],
      ['a', 'c'],
      ['b', 'd'],
      ['c', 'd'],
      ['d', 'e'],
      ['d', 'f'],
      ['d', 'g'],
      ['e', 'g'],
      ['f', 'h'],
      ['g', 'h'],
      ['h', 'i'],
      ['g', 'i'],
      ['h', 'j'],
      ['i', 'j'],
      ['a', 'd'],
      ['d', 'h'],
      ['b', 'e'],
      ['f', 'j'],
    ]),
    prewoven: edges([
      ['a', 'b'],
      ['a', 'c'],
      ['i', 'j'],
      ['h', 'j'],
    ]),
    wishes: [
      { x: 36, y: 62 },
      { x: 52, y: 30 },
      { x: 74, y: 82 },
      { x: 56, y: 70 },
      { x: 30, y: 90 },
      { x: 86, y: 14 },
    ],
    time: 150,
    par: 2100,
  },
] as LevelConfig[];
