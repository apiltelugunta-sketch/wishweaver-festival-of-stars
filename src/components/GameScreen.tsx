import { useEffect, useRef, useState } from 'react';
import type { LevelConfig, LevelResult } from '../game/types';
import type { HudState } from '../game/engine';
import { GameEngine } from '../game/engine';
import { audio } from '../game/audio';

interface GameScreenProps {
  level: LevelConfig;
  onExit: () => void;
  onFinish: (result: LevelResult) => void;
  onRetry: () => void;
  onNext: (() => void) | null;
  retryKey: number;
  soundOn: boolean;
  musicOn: boolean;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  hasNextLevel: boolean;
}

function fmtTime(s: number) {
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
}

export default function GameScreen({
  level,
  onExit,
  onFinish,
  onRetry,
  onNext,
  retryKey,
  soundOn,
  musicOn,
  onToggleSound,
  onToggleMusic,
  hasNextLevel,
}: GameScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [hud, setHud] = useState<HudState>({
    timeLeft: level.time,
    threadsWoven: 0,
    threadsTotal: level.solution.length,
    wishesCollected: 0,
    wishesTotal: level.wishes.length,
    score: 0,
  });
  const [paused, setPaused] = useState(false);
  const [result, setResult] = useState<LevelResult | null>(null);
  const [showIntro, setShowIntro] = useState(true);

  useEffect(() => {
    setResult(null);
    setPaused(false);
    setShowIntro(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new GameEngine(canvas, level, {
      onFinish: (r) => {
        setResult(r);
        onFinish(r);
      },
      onPauseRequest: () => setPaused((p) => !p),
      onHudUpdate: setHud,
    });
    engineRef.current = engine;
    engine.resize();
    engine.start();
    const introTimer = window.setTimeout(() => setShowIntro(false), 2600);
    const onResize = () => engine.resize();
    window.addEventListener('resize', onResize);
    return () => {
      window.clearTimeout(introTimer);
      window.removeEventListener('resize', onResize);
      engine.stop();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level.id, retryKey]);

  useEffect(() => {
    engineRef.current?.setPaused(paused || showIntro);
  }, [paused, showIntro]);

  // keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        if (!result) setPaused((p) => !p);
      }
      if (e.key === 'r' || e.key === 'R') {
        if (!result) onRetry();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [result, onRetry]);

  const toLocal = (e: React.PointerEvent): { x: number; y: number } => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const timeCritical = hud.timeLeft <= 10;

  return (
    <div className="game-screen">
      <div className="game-canvas-wrap" ref={wrapRef}>
        <canvas
          ref={canvasRef}
          className="game-canvas"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            audio.unlock();
            engineRef.current?.onPointerDown(toLocal(e));
          }}
          onPointerMove={(e) => engineRef.current?.onPointerMove(toLocal(e))}
          onPointerUp={(e) => engineRef.current?.onPointerUp(toLocal(e))}
          onPointerCancel={(e) => engineRef.current?.onPointerUp(toLocal(e))}
        />

        {/* HUD */}
        <div className="hud">
          <div className={`hud-timer ${timeCritical ? 'hud-timer-critical' : ''}`}>
            <span className="hud-timer-label">Time</span>
            <span className="hud-timer-value">{fmtTime(hud.timeLeft)}</span>
          </div>
          <div className="hud-center">
            <div className="hud-thread-pips" aria-label="Threads woven">
              {Array.from({ length: hud.threadsTotal }, (_, i) => (
                <span
                  key={i}
                  className={`pip ${i < hud.threadsWoven ? 'pip-on' : ''}`}
                />
              ))}
            </div>
            <span className="hud-threads-text">
              {hud.threadsWoven}/{hud.threadsTotal} threads
            </span>
          </div>
          <div className="hud-right">
            <div className="hud-wishes">
              <span className="hud-wish-icon" aria-hidden>
                {'\u2739'}
              </span>
              {hud.wishesCollected}/{hud.wishesTotal}
            </div>
            <div className="hud-score">{hud.score.toLocaleString()} pts</div>
          </div>
        </div>

        <button
          className="icon-btn hud-pause"
          onClick={() => setPaused(true)}
          aria-label="Pause"
        >
          {'\u2758\u2758'}
        </button>

        {/* Level intro */}
        {showIntro && !result && (
          <div className="overlay overlay-intro">
            <p className="intro-kicker">Night {level.id}</p>
            <h2 className="intro-title">{level.title}</h2>
            <p className="intro-sub">{level.subtitle}</p>
            <p className="intro-story">{level.story}</p>
          </div>
        )}

        {/* Pause overlay */}
        {paused && !result && (
          <div className="overlay">
            <h2 className="overlay-title">Paused</h2>
            <p className="overlay-sub">The stars wait patiently for you.</p>
            <div className="overlay-buttons">
              <button
                className="btn btn-primary"
                onClick={() => setPaused(false)}
              >
                Resume
              </button>
              <button className="btn btn-secondary" onClick={onRetry}>
                Restart Night
              </button>
              <button className="btn btn-secondary" onClick={onExit}>
                Quit to Menu
              </button>
            </div>
            <div className="sound-row">
              <button className={`chip ${soundOn ? 'chip-on' : ''}`} onClick={onToggleSound}>
                {soundOn ? 'Sound: On' : 'Sound: Off'}
              </button>
              <button className={`chip ${musicOn ? 'chip-on' : ''}`} onClick={onToggleMusic}>
                {musicOn ? 'Music: On' : 'Music: Off'}
              </button>
            </div>
          </div>
        )}

        {/* Result overlay */}
        {result && (
          <div className="overlay">
            {result.won ? (
              <>
                <p className="result-kicker">Night {level.id} complete</p>
                <h2 className="overlay-title result-win">The sky is whole again</h2>
                <div className="result-stars" aria-hidden>
                  {[0, 1, 2].map((i) => (
                    <span key={i} className={i < result.starsAwarded ? 'star-on big' : 'star-off big'}>
                      {'\u2605'}
                    </span>
                  ))}
                </div>
                <div className="result-stats">
                  <div>
                    <span className="stat-label">Score</span>
                    <span className="stat-value">{result.score.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="stat-label">Wishes</span>
                    <span className="stat-value">
                      {result.wishesCollected}/{result.wishesTotal}
                    </span>
                  </div>
                  <div>
                    <span className="stat-label">Time left</span>
                    <span className="stat-value">{fmtTime(result.timeLeft)}</span>
                  </div>
                </div>
                <p className="result-flavor">
                  {result.starsAwarded === 3
                    ? 'Every wish reached the stars. Orihime smiles tonight.'
                    : result.starsAwarded === 2
                      ? 'The villagers murmur their thanks as the lanterns glow.'
                      : 'The constellation holds - though some wishes still drift unanswered.'}
                </p>
                <div className="overlay-buttons">
                  {onNext && hasNextLevel && (
                    <button className="btn btn-primary" onClick={onNext}>
                      Next Night
                    </button>
                  )}
                  {!hasNextLevel && (
                    <button className="btn btn-primary" onClick={onExit}>
                      Finish Festival
                    </button>
                  )}
                  <button className="btn btn-secondary" onClick={onRetry}>
                    Replay Night
                  </button>
                  <button className="btn btn-secondary" onClick={onExit}>
                    Level Select
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="result-kicker">Night {level.id}</p>
                <h2 className="overlay-title result-lose">
                  {result.reason === 'time-up'
                    ? 'The night has ended'
                    : 'You left the loom'}
                </h2>
                <p className="overlay-sub">
                  {result.reason === 'time-up'
                    ? 'Dawn came before the constellation was mended. The wishes will wait for one more night.'
                    : 'The threads remain unfinished. The stars will keep them safe until you return.'}
                </p>
                <div className="overlay-buttons">
                  <button className="btn btn-primary" onClick={onRetry}>
                    Try Again
                  </button>
                  <button className="btn btn-secondary" onClick={onExit}>
                    Level Select
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <div className="game-help">
        Hold a star, drag to another, release to weave. Esc or P pauses, R restarts.
      </div>
    </div>
  );
}
