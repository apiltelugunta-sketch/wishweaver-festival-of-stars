import { useState } from 'react';

interface TutorialProps {
  onBack: () => void;
  onBegin: () => void;
}

const chapters: { title: string; body: string; visual: string }[] = [
  {
    title: 'The Festival of Stars',
    visual: '\u2605',
    body:
      'Once a year, on the seventh night of the seventh month, the two star-lovers Orihime the Weaver and Hikoboshi the Cowherd may cross the River of Heaven to meet. The whole village celebrates with lanterns, music and dance beneath the summer sky.',
  },
  {
    title: 'Wishes on Paper',
    visual: '\u2739',
    body:
      'Villagers write their heartfelt wishes on small colored papers called tanzaku and tie them to bamboo branches. It is said that only when a wish is carried by a star-thread up to the River of Heaven will Orihime hear it.',
  },
  {
    title: 'The Broken Sky',
    visual: '\u2699',
    body:
      'This year, a great storm has unraveled the threads that bind the constellations together. Without them, no wish can climb to the stars. You are a Wishweaver - the only one who can re-tie the sky.',
  },
  {
    title: 'How to Weave',
    visual: '\u2713',
    body:
      'Press and hold a star, drag toward another star, and release. If a faint dotted line connects the two stars, a golden thread snaps into place. Restore every thread before the night ends - and let your golden threads pass near the floating tanzaku to collect each villager\u2019s wish.',
  },
];

export default function Tutorial({ onBack, onBegin }: TutorialProps) {
  const [step, setStep] = useState(0);
  const ch = chapters[step];
  const isLast = step === chapters.length - 1;

  return (
    <div className="screen tutorial-screen">
      <h2 className="screen-title">The Story of Tanabata</h2>
      <div className="tutorial-card" key={step}>
        <div className="tutorial-visual" aria-hidden>
          {ch.visual}
        </div>
        <h3>{ch.title}</h3>
        <p>{ch.body}</p>
      </div>

      <div className="tutorial-dots" aria-hidden>
        {chapters.map((_, i) => (
          <span key={i} className={`dot ${i === step ? 'dot-active' : ''}`} />
        ))}
      </div>

      <div className="tutorial-nav">
        {step > 0 && (
          <button className="btn btn-secondary" onClick={() => setStep(step - 1)}>
            Previous
          </button>
        )}
        {isLast ? (
          <button className="btn btn-primary" onClick={onBegin}>
            Begin Weaving
          </button>
        ) : (
          <button className="btn btn-primary" onClick={() => setStep(step + 1)}>
            Next
          </button>
        )}
      </div>

      <button className="btn btn-tertiary btn-back" onClick={onBack}>
        Skip to Menu
      </button>
    </div>
  );
}
