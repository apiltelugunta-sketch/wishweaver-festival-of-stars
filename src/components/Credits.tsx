interface CreditsProps {
  onBack: () => void;
}

export default function Credits({ onBack }: CreditsProps) {
  return (
    <div className="screen text-screen">
      <h2 className="screen-title">Credits</h2>

      <div className="credits-block">
        <h3>WISHWEAVER: Festival of Stars</h3>
        <p>
          An original Tanabata-inspired puzzle game. All names, characters,
          constellations, dialogue, artwork, music and sound effects in this game
          are original creations made for this project.
        </p>
      </div>

      <div className="credits-block">
        <h3>Design, Code &amp; Art</h3>
        <p>
          Built with a custom HTML5 Canvas renderer: hand-written star fields,
          the river of heaven, festival town silhouettes, paper lanterns, tanzaku
          wish papers and every particle effect you see.
        </p>
      </div>

      <div className="credits-block">
        <h3>Music &amp; Sound</h3>
        <p>
          The music-box melody and all sound effects are generated live in your
          browser with the Web Audio API - no audio files, no external recordings.
        </p>
      </div>

      <div className="credits-block">
        <h3>Technology</h3>
        <p>
          React, TypeScript, Vite and Tailwind CSS. Game code is plain
          object-oriented TypeScript on a 2D canvas.
        </p>
      </div>

      <div className="credits-block">
        <h3>About Tanabata</h3>
        <p>
          Tanabata, the Star Festival, is celebrated in Japan each summer. It
          honors Orihime (the weaver star, Vega) and Hikoboshi (the cowherd
          star, Altair), lovers separated by the Amanogawa - the Milky Way -
          who may meet only once a year on the seventh night of the seventh
          month. People write wishes on colorful tanzaku papers and hang them on
          bamboo branches, hoping they will reach the sky. This game is an
          affectionate, original tribute to that tradition.
        </p>
      </div>

      <p className="credits-thanks">Thank you for playing. May your wishes reach the stars.</p>

      <button className="btn btn-secondary btn-back" onClick={onBack}>
        Back to Menu
      </button>
    </div>
  );
}
