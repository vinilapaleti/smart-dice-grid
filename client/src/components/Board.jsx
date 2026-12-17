export default function Board({ grid, owned, selected, aiMove, disabled, onPick }) {
  const n = grid.length;
  const isSel = (r, c) => selected.some(([a, b]) => a === r && b === c);
  const isAi = (r, c) => (aiMove || []).some(([a, b]) => a === r && b === c);

  return (
    <div className="board" style={{ '--n': n }} role="grid" aria-label={`${n} by ${n} number grid`}>
      {grid.map((row, r) =>
        row.map((value, c) => {
          const owner = owned[r][c];
          const cls = ['cell', owner === 'H' && 'mine', owner === 'C' && 'theirs', isSel(r, c) && 'picked', isAi(r, c) && 'latest']
            .filter(Boolean).join(' ');
          const who = owner === 'H' ? 'yours' : owner === 'C' ? 'taken by the AI' : isSel(r, c) ? 'selected' : 'free';
          return (
            <button
              key={`${r}-${c}`}
              className={cls}
              disabled={disabled || !!owner}
              onClick={() => onPick(r, c)}
              aria-label={`Row ${r + 1}, column ${c + 1}, value ${value}, ${who}`}
            >
              {value}
            </button>
          );
        })
      )}
    </div>
  );
}
