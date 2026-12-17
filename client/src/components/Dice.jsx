const FACES = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

export default function Dice({ dice, label }) {
  const [a, b] = dice && dice.length === 2 ? dice : [null, null];
  return (
    <div className="dice" aria-label={a ? `${label}: ${a} and ${b}, total ${a + b}` : `${label}: not rolled`}>
      <span key={`a${a}${b}`} className={`die ${a ? 'tumble' : 'idle'}`}>{a ? FACES[a - 1] : '⚀'}</span>
      <span key={`b${a}${b}`} className={`die ${b ? 'tumble' : 'idle'}`}>{b ? FACES[b - 1] : '⚀'}</span>
      <span className="dice-total">{a ? a + b : '–'}</span>
    </div>
  );
}
