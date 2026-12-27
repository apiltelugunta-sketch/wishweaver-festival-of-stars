import type { LevelConfig } from '../game/types';
import type { LevelProgress } from '../game/storage';

interface LevelSelectProps {
  levels: LevelConfig[];
  progress: Record<number, LevelProgress>;
  unlockedLevel: number;
  onSelect: (id: number) => void;
  onBack: () => void;
}

export default function LevelSelect({
  levels,
  progress,
  unlockedLevel,
  onSelect,
  onBack,
}: LevelSelectProps) {
  return (
    <div className="screen text-screen">
      <h2 className="screen-title">Choose a Night</h2>
      <p className="screen-subtitle">
        Each level is one festival night. Finish a night to unlock the next.
      </p>
      <div className="level-grid">
        {levels.map((lv) => {
          const unlocked = lv.id <= unlockedLevel;
          const prog = progress[lv.id];
          return (
            <button
              key={lv.id}
              className={`level-card ${unlocked ? '' : 'level-locked'}`}
              disabled={!unlocked}
              onClick={() => onSelect(lv.id)}
            >
              <div className="level-card-head">
                <span className="level-num">{lv.id}</span>
                <span className="level-stars" aria-label="Stars earned">
                  {unlocked
                    ? [0, 1, 2].map((i) => (
                        <span key={i} className={prog && prog.stars > i ? 'star-on' : 'star-off'}>
                          {'\u2605'}
                        </span>
                      ))
                    : '\u{1F512}'}
                </span>
              </div>
              <h3>{unlocked ? lv.title : '??? '}</h3>
              <p className="level-loc">{unlocked ? lv.subtitle : 'Unlocked after the previous night'}</p>
              <div className="level-meta">
                <span>{lv.time}s</span>
                <span>
                  {lv.solution.length} threads
                </span>
                <span>{lv.wishes.length} wishes</span>
                {prog && <span className="level-best">Best {prog.best}</span>}
              </div>
            </button>
          );
        })}
      </div>
      <button className="btn btn-secondary btn-back" onClick={onBack}>
        Back to Menu
      </button>
    </div>
  );
}
