import { Link } from 'react-router-dom';

const COPY = {
  YOU: { title: '🎉 You win!', note: 'You outscored the AI.' },
  AI: { title: '🤖 The AI wins', note: 'The AI finished with the higher score.' },
  DRAW: { title: '🤝 It\u2019s a draw', note: 'Both sides captured the same value.' },
};

export default function GameOver({ game, onAgain }) {
  const copy = COPY[game.winner] || COPY.DRAW;
  return (
    <section className={`gameover ${game.winner}`} role="status">
      <h2>{copy.title}</h2>
      <p>{game.reason || copy.note}</p>
      <div className="actions">
        <button className="btn go" onClick={onAgain}>Play again</button>
        <Link className="btn" to="/">Change size</Link>
        <Link className="btn" to="/dashboard">History</Link>
      </div>
    </section>
  );
}
