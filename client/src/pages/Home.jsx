import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api.js';

export default function Home() {
  const nav = useNavigate();
  const [name, setName] = useState(() => localStorage.getItem('sdg-name') || '');
  const [size, setSize] = useState(4);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function start() {
    setBusy(true);
    setError('');
    try {
      const playerName = name.trim() || 'Player';
      localStorage.setItem('sdg-name', playerName);
      const game = await api.start(playerName, size);
      nav(`/game/${game._id}`);
    } catch (e) {
      setError(e.message + '. Is the server running?');
      setBusy(false);
    }
  }

  return (
    <div className="home">
      <section className="intro">
        <h1>Roll, match, capture.</h1>
        <p className="lead">
          Roll two dice, then claim one cell, or two cells, whose values add up to the total.
          The AI plays the same way and tries to leave you with nothing to claim.
        </p>
        <ol className="rules">
          <li>Roll the dice on your turn.</li>
          <li>Pick one cell equal to the total, or two cells that add up to it.</li>
          <li>Each captured cell adds its value to your score.</li>
          <li>If you roll a total that no cell or pair can make, you lose the game.</li>
          <li>When the grid is full, the higher score wins.</li>
        </ol>
      </section>

      <section className="setup">
        <label htmlFor="name">Your name</label>
        <input id="name" value={name} maxLength={30} placeholder="Player" onChange={(e) => setName(e.target.value)} />

        <fieldset>
          <legend>Grid size</legend>
          <div className="sizes">
            {[3, 4, 5, 6].map((s) => (
              <button key={s} type="button" className={`size ${size === s ? 'on' : ''}`} aria-pressed={size === s} onClick={() => setSize(s)}>
                {s}×{s}
              </button>
            ))}
          </div>
        </fieldset>

        <button className="btn go big" onClick={start} disabled={busy}>
          {busy ? 'Setting the table…' : 'Start game'}
        </button>
        {error && <p className="error">{error}</p>}
        <Link to="/dashboard" className="muted-link">See past games</Link>
      </section>
    </div>
  );
}
