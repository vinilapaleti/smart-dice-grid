const router = require('express').Router();
const Game = require('../models/Game');
const { legalMoves, bestMove, full, gain } = require('../ai/engine');

const rollDie = () => 1 + Math.floor(Math.random() * 6);
const wrap = (fn) => (req, res) =>
  fn(req, res).catch((err) => {
    console.error(err);
    const status = err.name === 'CastError' ? 404 : 500;
    res.status(status).json({ error: status === 404 ? 'Game not found' : 'Server error' });
  });

const save = (g) => {
  g.markModified('grid');
  g.markModified('owned');
  g.markModified('ai');
  return g.save();
};

function finish(g, winner, reason) {
  g.phase = 'over';
  g.status = 'finished';
  g.winner = winner;
  g.reason = reason;
}

function finishByScore(g) {
  const w = g.humanScore > g.aiScore ? 'YOU' : g.aiScore > g.humanScore ? 'AI' : 'DRAW';
  finish(g, w, 'Every cell has been captured.');
}

// ---------- Start a new game ----------
router.post('/start', wrap(async (req, res) => {
  const size = Number(req.body.size);
  if (![3, 4, 5, 6].includes(size)) return res.status(400).json({ error: 'Grid size must be 3, 4, 5 or 6' });
  const playerName = String(req.body.playerName || 'Player').trim().slice(0, 30) || 'Player';

  const grid = Array.from({ length: size }, () => Array.from({ length: size }, () => 1 + Math.floor(Math.random() * 9)));
  const owned = Array.from({ length: size }, () => Array(size).fill(''));
  const game = await Game.create({ playerName, size, grid, owned });
  res.status(201).json(game);
}));

// ---------- History + statistics ----------
router.get('/history', wrap(async (req, res) => {
  const games = await Game.find({ status: 'finished' })
    .sort({ updatedAt: -1 })
    .limit(50)
    .select('playerName size humanScore aiScore winner reason updatedAt');
  res.json(games);
}));

router.get('/stats', wrap(async (req, res) => {
  const games = await Game.find({ status: 'finished' }).select('size humanScore aiScore winner');
  const total = games.length;
  const wins = games.filter((g) => g.winner === 'YOU').length;
  const losses = games.filter((g) => g.winner === 'AI').length;
  const draws = games.filter((g) => g.winner === 'DRAW').length;
  const bestScore = games.reduce((m, g) => Math.max(m, g.humanScore), 0);
  const avgScore = total ? Math.round((games.reduce((s, g) => s + g.humanScore, 0) / total) * 10) / 10 : 0;
  res.json({ total, wins, losses, draws, winRate: total ? Math.round((wins / total) * 100) : 0, bestScore, avgScore });
}));

// ---------- Load a game (resume / refresh) ----------
router.get('/:id', wrap(async (req, res) => {
  const game = await Game.findById(req.params.id);
  if (!game) return res.status(404).json({ error: 'Game not found' });
  res.json(game);
}));

// ---------- Human rolls the dice (rolled on the server so it cannot be faked) ----------
router.post('/:id/roll', wrap(async (req, res) => {
  const g = await Game.findById(req.params.id);
  if (!g) return res.status(404).json({ error: 'Game not found' });
  if (g.phase !== 'roll') return res.status(400).json({ error: 'It is not time to roll' });

  const d1 = rollDie();
  const d2 = rollDie();
  g.dice = [d1, d2];
  g.currentSum = d1 + d2;
  g.ai = null;

  if (!legalMoves(g.grid, g.owned, g.currentSum).length) {
    finish(g, 'AI', `You rolled ${g.currentSum} and no cell or pair of cells adds up to it.`);
  } else {
    g.phase = 'move';
  }
  await save(g);
  res.json(g);
}));

// ---------- Human confirms a move, then the AI plays ----------
router.post('/:id/move', wrap(async (req, res) => {
  const g = await Game.findById(req.params.id);
  if (!g) return res.status(404).json({ error: 'Game not found' });
  if (g.phase !== 'move') return res.status(400).json({ error: 'Roll the dice first' });

  const cells = req.body.cells;
  const n = g.size;
  const valid =
    Array.isArray(cells) && cells.length >= 1 && cells.length <= 2 &&
    cells.every((c) => Array.isArray(c) && Number.isInteger(c[0]) && Number.isInteger(c[1]) &&
      c[0] >= 0 && c[0] < n && c[1] >= 0 && c[1] < n && !g.owned[c[0]][c[1]]);
  if (!valid) return res.status(400).json({ error: 'Invalid cells' });
  if (cells.length === 2 && cells[0][0] === cells[1][0] && cells[0][1] === cells[1][1]) {
    return res.status(400).json({ error: 'Pick two different cells' });
  }
  if (gain(g.grid, cells) !== g.currentSum) {
    return res.status(400).json({ error: `Selected cells must add up to ${g.currentSum}` });
  }

  // Human move
  cells.forEach(([r, c]) => (g.owned[r][c] = 'H'));
  g.humanScore += gain(g.grid, cells);
  g.currentSum = 0;
  g.ai = null;

  if (full(g.owned)) {
    finishByScore(g);
    await save(g);
    return res.json(g);
  }

  // AI turn
  const a1 = rollDie();
  const a2 = rollDie();
  const S = a1 + a2;
  const move = bestMove(g.grid, g.owned, S);

  if (!move) {
    g.ai = { dice: [a1, a2], sum: S, move: [] };
    finish(g, 'YOU', `The AI rolled ${S} and had no legal move.`);
  } else {
    move.forEach(([r, c]) => (g.owned[r][c] = 'C'));
    g.aiScore += gain(g.grid, move);
    g.ai = { dice: [a1, a2], sum: S, move };
    if (full(g.owned)) finishByScore(g);
    else g.phase = 'roll';
  }

  await save(g);
  res.json(g);
}));

module.exports = router;
