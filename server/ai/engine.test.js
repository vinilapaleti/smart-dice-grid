const assert = require('assert');
const { legalMoves, bestMove, full } = require('./engine');

// 1. Legal moves
const grid = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
const owned = grid.map((r) => r.map(() => ''));
assert.strictEqual(legalMoves(grid, owned, 2).length, 1);   // only the "2" cell
assert(legalMoves(grid, owned, 10).length > 0);               // 1+9, 2+8 ...
owned[0][0] = 'H';
assert(!legalMoves(grid, owned, 3).some((m) => m.some(([r, c]) => r === 0 && c === 0)));

// 2. The AI always returns a legal move, quickly
for (const size of [3, 4, 5, 6]) {
  const g = Array.from({ length: size }, () => Array.from({ length: size }, () => 1 + Math.floor(Math.random() * 9)));
  const o = g.map((r) => r.map(() => ''));
  const t0 = Date.now();
  const m = bestMove(g, o, 7);
  const ms = Date.now() - t0;
  if (m) assert(legalMoves(g, o, 7).some((x) => JSON.stringify(x) === JSON.stringify(m)));
  console.log(`${size}x${size}: ${m ? JSON.stringify(m) : 'no move'} in ${ms}ms`);
}

// 3. Returns null when nothing is possible
assert.strictEqual(bestMove([[1, 1], [1, 1]], [['', ''], ['', '']], 12), null);

// 4. Full-board check
assert.strictEqual(full([['H', 'C'], ['C', 'H']]), true);
console.log('All AI engine tests passed');
