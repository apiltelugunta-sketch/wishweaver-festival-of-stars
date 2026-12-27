import { useCallback, useEffect, useMemo, useState } from 'react';
import MainMenu from './components/MainMenu';
import Instructions from './components/Instructions';
import Credits from './components/Credits';
import Tutorial from './components/Tutorial';
import LevelSelect from './components/LevelSelect';
import GameScreen from './components/GameScreen';
import { LEVELS } from './game/levels';
import { audio } from './game/audio';
import {
  computeStars,
  loadSave,
  persistSave,
  resetSave,
  type SaveData,
} from './game/storage';
import type { LevelResult, ScreenId } from './game/types';

export default function App() {
  const [save, setSave] = useState<SaveData>(() => loadSave());
  const [screen, setScreen] = useState<ScreenId>('menu');
  const [activeLevel, setActiveLevel] = useState(1);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    persistSave(save);
  }, [save]);

  useEffect(() => {
    audio.soundOn = save.soundOn;
    audio.musicOn = save.musicOn;
  }, [save.soundOn, save.musicOn]);

  const toggleSound = useCallback(() => {
    audio.unlock();
    setSave((s) => {
      const next = { ...s, soundOn: !s.soundOn };
      audio.setSound(next.soundOn);
      audio.sfx('select');
      return next;
    });
  }, []);

  const toggleMusic = useCallback(() => {
    audio.unlock();
    setSave((s) => {
      const next = { ...s, musicOn: !s.musicOn };
      audio.setMusic(next.musicOn);
      return next;
    });
  }, []);

  // Start menu music on first user interaction
  useEffect(() => {
    const start = () => {
      audio.unlock();
      if (audio.musicOn) audio.startMusic();
      window.removeEventListener('pointerdown', start);
      window.removeEventListener('keydown', start);
    };
    window.addEventListener('pointerdown', start);
    window.addEventListener('keydown', start);
    return () => {
      window.removeEventListener('pointerdown', start);
      window.removeEventListener('keydown', start);
    };
  }, []);

  const hasProgress = save.unlockedLevel > 1 || save.tutorialSeen;

  const beginFromTutorial = useCallback(() => {
    audio.sfx('complete');
    setSave((s) => ({ ...s, tutorialSeen: true }));
    setScreen('levels');
  }, []);

  const playContinue = useCallback(() => {
    audio.sfx('select');
    if (!save.tutorialSeen) {
      setScreen('tutorial');
      return;
    }
    setActiveLevel(Math.min(save.unlockedLevel, LEVELS.length));
    setScreen('playing');
  }, [save.tutorialSeen, save.unlockedLevel]);

  const selectLevel = useCallback((id: number) => {
    audio.sfx('select');
    setActiveLevel(id);
    setRetryKey((k) => k + 1);
    setScreen('playing');
  }, []);

  const handleFinish = useCallback(
    (result: LevelResult) => {
      if (!result.won) return;
      const lv = LEVELS[result.levelId - 1];
      setSave((s) => {
        const prev = s.levels[result.levelId] ?? { best: 0, stars: 0 };
        const stars = computeStars(
          result.score,
          result.wishesCollected,
          result.wishesTotal,
          lv.par,
        );
        return {
          ...s,
          unlockedLevel: Math.max(s.unlockedLevel, Math.min(result.levelId + 1, LEVELS.length)),
          totalWishes: s.totalWishes + result.wishesCollected,
          levels: {
            ...s.levels,
            [result.levelId]: {
              best: Math.max(prev.best, result.score),
              stars: Math.max(prev.stars, stars),
            },
          },
        };
      });
    },
    [],
  );

  const retry = useCallback(() => {
    audio.sfx('select');
    setRetryKey((k) => k + 1);
  }, []);

  const nextLevel = useMemo(() => {
    if (activeLevel >= LEVELS.length) return null;
    return () => {
      audio.sfx('select');
      setActiveLevel(activeLevel + 1);
      setRetryKey((k) => k + 1);
    };
  }, [activeLevel]);

  const resetProgress = useCallback(() => {
    if (window.confirm('Reset all progress, stars and saved wishes?')) {
      const fresh = resetSave();
      setSave(fresh);
      audio.setSound(fresh.soundOn);
      audio.setMusic(fresh.musicOn);
    }
  }, []);

  const level = LEVELS[activeLevel - 1];

  return (
    <div className="app-shell">
      {screen === 'menu' && (
        <MainMenu
          onNavigate={(s) => {
            audio.sfx('select');
            setScreen(s);
          }}
          onPlay={playContinue}
          hasProgress={hasProgress}
          soundOn={save.soundOn}
          musicOn={save.musicOn}
          onToggleSound={toggleSound}
          onToggleMusic={toggleMusic}
        />
      )}

      {screen === 'instructions' && <Instructions onBack={() => setScreen('menu')} />}

      {screen === 'credits' && (
        <div>
          <Credits onBack={() => setScreen('menu')} />
          <div className="reset-row">
            <button className="btn btn-tertiary" onClick={resetProgress}>
              Reset Saved Progress
            </button>
          </div>
        </div>
      )}

      {screen === 'tutorial' && (
        <Tutorial onBack={() => setScreen('menu')} onBegin={beginFromTutorial} />
      )}

      {screen === 'levels' && (
        <LevelSelect
          levels={LEVELS}
          progress={save.levels}
          unlockedLevel={save.unlockedLevel}
          onSelect={selectLevel}
          onBack={() => setScreen('menu')}
        />
      )}

      {screen === 'playing' && (
        <GameScreen
          key={`${activeLevel}-${retryKey}`}
          level={level}
          retryKey={retryKey}
          onExit={() => setScreen('levels')}
          onFinish={handleFinish}
          onRetry={retry}
          onNext={nextLevel}
          hasNextLevel={activeLevel < LEVELS.length}
          soundOn={save.soundOn}
          musicOn={save.musicOn}
          onToggleSound={toggleSound}
          onToggleMusic={toggleMusic}
        />
      )}
    </div>
  );
}
