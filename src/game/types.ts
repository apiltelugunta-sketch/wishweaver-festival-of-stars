export interface Vec2 {
  x: number;
  y: number;
}

export interface StarNode {
  id: string;
  x: number;
  y: number;
  r: number;
  /** Short label shown under the star, e.g. "Vega". */
  name: string;
  hint?: string;
}

export interface EdgeDef {
  from: string;
  to: string;
}

export interface LevelConfig {
  id: number;
  title: string;
  subtitle: string;
  story: string;
  /** Edges that exist in the puzzle solution (the full "restored sky"). */
  solution: EdgeDef[];
  /** Edges already woven at level start (fixed, not editable). */
  prewoven: EdgeDef[];
  /** Nodes used by the puzzle. */
  stars: StarNode[];
  /** Wish papers scattered in the field; collected by touching them with a woven line. */
  wishes: Vec2[];
  /** Seconds allowed. */
  time: number;
  /** Score multipliers. */
  par: number;
}

export type ScreenId =
  | 'menu'
  | 'instructions'
  | 'credits'
  | 'tutorial'
  | 'levels'
  | 'playing';

export interface LevelResult {
  levelId: number;
  won: boolean;
  reason: 'complete' | 'time-up' | 'quit';
  score: number;
  wishesCollected: number;
  wishesTotal: number;
  starsAwarded: number;
  timeLeft: number;
}
