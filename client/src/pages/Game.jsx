import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import Board from '../components/Board.jsx';
import Dice from '../components/Dice.jsx';
import GameOver from '../components/GameOver.jsx';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default function Game() {
  const { id } = useParams();
  const nav = useNavigate();
  const [game, setGame] = useState(null);
  const [selected, setSelected] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setGame(null);
    setSelected([]);
    api.get(id).then(setGame).catch((e) => setError(e.message));
  }, [id]);

  if (error && !game) return <p className="notice">{error}. <a href="/">Start a new game</a></p>;
  if (!game) return <p className="notice">Loading game…</p>;

  const over = game.phase === 'over';
  const selSum = selected.reduce((s, [r, c]) => s + game.grid[r][c], 0);
  const canConfirm = game.phase === 'move' && selected.length > 0 && selSum === game.currentSum && !busy;

  function pick(r, c) {
    if (game.phase !== 'move' || busy) return;
    setSelected((cur) => {
      if (cur.some(([a, b]) => a === r && b === c)) return cur.filter(([a, b]) => !(a === r && b === c));
      return cur.length < 2 ? [...cur, [r, c]] : cur;
    });
  }

  async function roll() {
    setBusy(true); setError('');
    try { setGame(await api.roll(id)); setSelected([]); }
    catch (e) { setError(e.message); }
    setBusy(false);
  }

  async function confirm() {
    setBusy(true); setError('');
    try {
      const [next] = await Promise.all([api.move(id, selected), sleep(700)]);
      setGame(next); setSelected([]);
    } catch (e) { setError(e.message); }
    setBusy(false);
  }

  async function again() {
    try { const g = await api.start(game.playerName, game.size); nav(`/game/${g._id}`); }
    catch (e) { setError(e.message); }
  }

  let status;
  if (over) status = game.reason;
  else if (game.phase === 'move') status = `You rolled ${game.currentSum}. Pick one cell worth ${game.currentSum}, or two cells that add up to ${game.currentSum}.`;
  else status = game.ai ? '' : 'Your turn. Roll the dice.';

  const ai = game.ai;
  const aiLine = ai
    ? ai.move.length
      ? `The AI rolled ${ai.sum} and took ${ai.move.map(([r, c]) => game.grid[r][c]).join(' + ')}${ai.move.length === 2 ? ` = ${ai.sum}` : ''}. Your turn.`
      : `The AI rolled ${ai.sum} and had no legal move.`
    : '';

  return (
    <div className="play">
      <section className="table">
        <Dice dice={game.dice} label="Your dice" />
        <Board
          grid={game.grid}
          owned={game.owned}
          selected={selected}
          aiMove={ai ? ai.move : []}
          disabled={game.phase !== 'move' || busy}
          onPick={pick}
        />
      </section>

      <aside className="panel">
        <div className="scores">
          <div className="score you"><span>{game.playerName}</span><strong>{game.humanScore}</strong></div>
          <div className="score ai"><span>AI</span><strong>{game.aiScore}</strong></div>
        </div>

        {ai && !over && <p className="ai-note">{aiLine}</p>}
        {over && ai && <p className="ai-note">{aiLine}</p>}
        {!over && <p className="status" aria-live="polite">{busy && game.phase === 'move' ? 'The AI is thinking…' : status}</p>}
        {game.phase === 'move' && <p className="selsum">Selected total: <strong>{selSum}</strong> of {game.currentSum}</p>}
        {error && <p className="error">{error}</p>}

        {!over && (
          <div className="actions">
            <button className="btn roll" onClick={roll} disabled={game.phase !== 'roll' || busy}>Roll dice</button>
            <button className="btn confirm" onClick={confirm} disabled={!canConfirm}>Confirm move</button>
            <button className="btn" onClick={() => setSelected([])} disabled={!selected.length || busy}>Clear selection</button>
          </div>
        )}

        {over && <GameOver game={game} onAgain={again} />}

        <div className="legend">
          <span><i className="sw mine" /> You</span>
          <span><i className="sw theirs" /> AI</span>
          <span><i className="sw picked" /> Selected</span>
        </div>
      </aside>
    </div>
  );
}
