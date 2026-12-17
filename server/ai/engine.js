/**
 * AI engine: Expectiminimax with Alpha-Beta pruning.
 *
 *  - MAX nodes    = AI chooses a move (maximises the score difference)
 *  - MIN nodes    = human chooses a move (minimises it)
 *  - CHANCE nodes = the two-dice roll, weighted by real probabilities (ways / 36)
 *  - Alpha-Beta is carried through chance nodes with the "Star1" bound
 *    (values are bounded by +/-BOUND, so unseen outcomes can be bounded).
 *  - Move ordering (highest value first) + a beam width K at deeper levels
 *    keep the search fast on 5x5 and 6x6 boards.
 *
 * Board cells in `owned`: '' (free), 'H' (human), 'C' (computer).
 * Rule kept from the original game: a player who rolls a sum with no legal
 * move loses immediately.
 */

const WAYS = [[2,1],[3,2],[4,3],[5,4],[6,5],[7,6],[8,5],[9,4],[10,3],[11,2],[12,1]]; // out of 36
const LOSS = 1000;   // value of "player to move has no legal move"
const BOUND = 1500;  // greater than any possible score difference + LOSS

const gain = (grid, move) => move.reduce((s, [r, c]) => s + grid[r][c], 0);
const full = (owned) => owned.every((row) => row.every((c) => c));
const cloneBoard = (b) => b.map((r) => [...r]);

/** All legal moves for dice sum S: one cell equal to S, or two cells adding up to S. */
function legalMoves(grid, owned, S) {
  const n = grid.length;
  const avail = [];
  const moves = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (!owned[i][j]) {
        avail.push([i, j]);
        if (grid[i][j] === S) moves.push([[i, j]]);
      }
    }
  }
  for (let a = 0; a < avail.length; a++) {
    for (let b = a + 1; b < avail.length; b++) {
      const [r1, c1] = avail[a];
      const [r2, c2] = avail[b];
      if (grid[r1][c1] + grid[r2][c2] === S) moves.push([avail[a], avail[b]]);
    }
  }
  return moves;
}

/** Score difference from the AI's point of view (captured cell values). */
function evaluate(grid, owned) {
  let v = 0;
  for (let i = 0; i < grid.length; i++) {
    for (let j = 0; j < grid.length; j++) {
      if (owned[i][j] === 'C') v += grid[i][j];
      else if (owned[i][j] === 'H') v -= grid[i][j];
    }
  }
  return v;
}

function orderedMoves(grid, owned, S, k) {
  const moves = legalMoves(grid, owned, S).sort((a, b) => gain(grid, b) - gain(grid, a));
  return k ? moves.slice(0, k) : moves;
}

/** MAX / MIN node: the player `isAI` has rolled S and picks a move. */
function moveNode(grid, owned, S, depth, alpha, beta, isAI, k) {
  const moves = orderedMoves(grid, owned, S, k);
  if (!moves.length) return isAI ? -LOSS : LOSS; // no legal move = that player loses

  let val = isAI ? -Infinity : Infinity;
  for (const m of moves) {
    const next = cloneBoard(owned);
    m.forEach(([r, c]) => (next[r][c] = isAI ? 'C' : 'H'));
    const v = chanceNode(grid, next, depth - 1, alpha, beta, !isAI, k);
    if (isAI) { val = Math.max(val, v); alpha = Math.max(alpha, val); }
    else      { val = Math.min(val, v); beta  = Math.min(beta, val); }
    if (alpha >= beta) break; // alpha-beta cut-off
  }
  return val;
}

/** CHANCE node: dice are about to be rolled for the player `isAI`. */
function chanceNode(grid, owned, depth, alpha, beta, isAI, k) {
  if (depth <= 0 || full(owned)) return evaluate(grid, owned);

  let cur = 0;   // expected value contributed by outcomes already evaluated
  let rem = 1;   // probability mass not yet evaluated
  for (const [S, ways] of WAYS) {
    const p = ways / 36;
    rem -= p;
    const restLow = -BOUND * rem;
    const restHigh = BOUND * rem;
    const childAlpha = (alpha - cur - restHigh) / p;
    const childBeta = (beta - cur - restLow) / p;
    const v = moveNode(grid, owned, S, depth, childAlpha, childBeta, isAI, k);
    if (v <= childAlpha) return cur + p * v + restHigh; // fail-low  (<= alpha)
    if (v >= childBeta) return cur + p * v + restLow;   // fail-high (>= beta)
    cur += p * v;
  }
  return cur;
}

function defaultDepth(size) {
  return size <= 4 ? 3 : 2;
}

/** Pick the AI's best move for dice sum S, or null if there is none. */
function bestMove(grid, owned, S, depth = defaultDepth(grid.length), k = 8) {
  const moves = legalMoves(grid, owned, S).sort((a, b) => gain(grid, b) - gain(grid, a));
  if (!moves.length) return null;

  let best = moves[0];
  let bestVal = -Infinity;
  for (const m of moves) {
    const next = cloneBoard(owned);
    m.forEach(([r, c]) => (next[r][c] = 'C'));
    const v = chanceNode(grid, next, depth, bestVal, Infinity, false, k);
    if (v > bestVal) { bestVal = v; best = m; }
  }
  return best;
}

module.exports = { legalMoves, bestMove, evaluate, full, gain };
