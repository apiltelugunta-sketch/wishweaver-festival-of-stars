interface InstructionsProps {
  onBack: () => void;
}

const rules: { title: string; body: string }[] = [
  {
    title: 'Weave the constellation',
    body: 'Every glowing star that needs a thread is connected by a faint dotted line. Press and hold one star, drag to another, and release to weave that thread. When every dotted line has become a golden thread, the constellation is restored and the level is complete.',
  },
  {
    title: 'Wrong threads cost time',
    body: 'If you weave a thread that is not part of the sky pattern, you lose a little momentum - your final score drops. Weave carefully. You can undo a thread you made by tapping the two stars again, but the original threads bound by the shrine spirits can never be removed.',
  },
  {
    title: 'Collect wish papers (tanzaku)',
    body: 'Colored paper strips called tanzaku hang in the sky, each holding a villager\u2019s wish. When your golden thread passes close to a tanzaku, the wish rides the thread up to the stars. Collect them all for a perfect rating.',
  },
  {
    title: 'Beat the clock',
    body: 'Each night is timed. The timer counts down in the top-left corner - when it reaches zero, the sky goes dark and you must try the night again. Faster weaving and more wishes mean more points.',
  },
  {
    title: 'Scoring and stars',
    body: 'Score comes from time remaining plus 150 points per wish paper, minus small penalties for mistaken threads. Earn up to three stars per level: finish to earn one, gather most wishes and a good score for two, and a flawless run for three.',
  },
  {
    title: 'Controls',
    body: 'Desktop: move the mouse and hold the left button to drag between stars. Pause with Esc or P, or the pause button. Mobile and touch screens: touch a star and slide your finger to another star, then lift. Everything works with one finger.',
  },
];

export default function Instructions({ onBack }: InstructionsProps) {
  return (
    <div className="screen text-screen">
      <h2 className="screen-title">Instructions</h2>
      <div className="rule-list">
        {rules.map((r, i) => (
          <div className="rule-card" key={r.title}>
            <div className="rule-num">{i + 1}</div>
            <div>
              <h3>{r.title}</h3>
              <p>{r.body}</p>
            </div>
          </div>
        ))}
      </div>
      <button className="btn btn-secondary btn-back" onClick={onBack}>
        Back to Menu
      </button>
    </div>
  );
}
