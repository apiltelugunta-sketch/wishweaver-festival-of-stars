import type { ScreenId } from '../game/types';

interface MainMenuProps {
  onNavigate: (s: ScreenId) => void;
  onPlay: () => void;
  hasProgress: boolean;
  soundOn: boolean;
  musicOn: boolean;
  onToggleSound: () => void;
  onToggleMusic: () => void;
}

export default function MainMenu({
  onNavigate,
  onPlay,
  hasProgress,
  soundOn,
  musicOn,
  onToggleSound,
  onToggleMusic,
}: MainMenuProps) {
  return (
    <div className="screen menu-screen">
      <div className="menu-decoration" aria-hidden>
        <div className="menu-star ms-1" />
        <div className="menu-star ms-2" />
        <div className="menu-star ms-3" />
        <div className="menu-star ms-4" />
        <div className="bamboo bamboo-left">
          <span /><span /><span /><span /><span />
        </div>
        <div className="bamboo bamboo-right">
          <span /><span /><span /><span /><span />
        </div>
      </div>

      <p className="menu-kicker">A Tanabata Star Festival Tale</p>
      <h1 className="game-title">
        <span className="title-line">WISHWEAVER</span>
        <span className="title-sub">Festival of Stars</span>
      </h1>
      <p className="menu-tagline">
        Weave threads between the stars. Carry the village&rsquo;s wishes to the night sky.
      </p>

      <div className="menu-buttons">
        <button className="btn btn-primary" onClick={onPlay}>
          {hasProgress ? 'Continue Weaving' : 'Play'}
        </button>
        <button className="btn btn-secondary" onClick={() => onNavigate('levels')}>
          Level Select
        </button>
        <button className="btn btn-secondary" onClick={() => onNavigate('tutorial')}>
          How to Play &amp; Tanabata Story
        </button>
        <button className="btn btn-secondary" onClick={() => onNavigate('instructions')}>
          Instructions
        </button>
        <button className="btn btn-secondary" onClick={() => onNavigate('credits')}>
          Credits
        </button>
      </div>

      <div className="sound-row">
        <button
          className={`chip ${soundOn ? 'chip-on' : ''}`}
          onClick={onToggleSound}
          aria-pressed={soundOn}
        >
          {soundOn ? 'Sound: On' : 'Sound: Off'}
        </button>
        <button
          className={`chip ${musicOn ? 'chip-on' : ''}`}
          onClick={onToggleMusic}
          aria-pressed={musicOn}
        >
          {musicOn ? 'Music: On' : 'Music: Off'}
        </button>
      </div>
    </div>
  );
}
