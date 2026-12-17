import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

const RESULT = { YOU: 'Won', AI: 'Lost', DRAW: 'Draw' };

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [games, setGames] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.stats(), api.history()])
      .then(([s, h]) => { setStats(s); setGames(h); })
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="notice">{error}</p>;
  if (!stats || !games) return <p className="notice">Loading history…</p>;

  return (
    <div className="dash">
      <h1>Your record</h1>
      <div className="stats">
        <div><strong>{stats.total}</strong><span>Games played</span></div>
        <div><strong>{stats.wins}</strong><span>Wins</span></div>
        <div><strong>{stats.losses}</strong><span>Losses</span></div>
        <div><strong>{stats.draws}</strong><span>Draws</span></div>
        <div><strong>{stats.winRate}%</strong><span>Win rate</span></div>
        <div><strong>{stats.bestScore}</strong><span>Best score</span></div>
        <div><strong>{stats.avgScore}</strong><span>Average score</span></div>
      </div>

      <h2>Recent games</h2>
      {games.length === 0 ? (
        <p className="notice">No finished games yet. <Link to="/">Play your first game.</Link></p>
      ) : (
        <div className="tablewrap">
          <table>
            <thead>
              <tr><th>Date</th><th>Player</th><th>Grid</th><th>Score</th><th>Result</th></tr>
            </thead>
            <tbody>
              {games.map((g) => (
                <tr key={g._id}>
                  <td>{new Date(g.updatedAt).toLocaleString()}</td>
                  <td>{g.playerName}</td>
                  <td>{g.size}×{g.size}</td>
                  <td>{g.humanScore} to {g.aiScore}</td>
                  <td><span className={`tag ${g.winner}`}>{RESULT[g.winner]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
