import { useEffect, useRef, useState } from 'react';

const C = 200; // centro
const R = 135; // raio do círculo de jogadores

export default function Wheel({ players, turn, phase }) {
  const [shown, setShown] = useState(null); // { a: quem pergunta, t: quem responde }
  const playersRef = useRef(players);
  playersRef.current = players;

  useEffect(() => {
    if (!turn) return setShown(null);
    const final = { a: turn.askerId, t: turn.targetId };
    if (phase !== 'spinning') return setShown(final);

    // Animação: a flecha troca de par cada vez mais devagar e para no resultado do servidor
    let delay = 70, elapsed = 0, stop = false, timer;
    const step = () => {
      if (stop) return;
      if (elapsed >= 3400) return setShown(final);
      const ids = playersRef.current.filter((p) => p.connected).map((p) => p.id);
      const a = ids[Math.floor(Math.random() * ids.length)];
      const others = ids.filter((x) => x !== a);
      setShown({ a, t: others[Math.floor(Math.random() * others.length)] });
      elapsed += delay;
      delay *= 1.15;
      timer = setTimeout(step, delay);
    };
    step();
    return () => { stop = true; clearTimeout(timer); };
  }, [turn?.nonce, phase]);

  const pos = (i) => {
    const ang = (i / players.length) * 2 * Math.PI - Math.PI / 2;
    return { x: C + R * Math.cos(ang), y: C + R * Math.sin(ang) };
  };
  const idx = (id) => players.findIndex((p) => p.id === id);

  let arrow = null;
  if (shown) {
    const i = idx(shown.a), j = idx(shown.t);
    if (i >= 0 && j >= 0 && i !== j) {
      const A = pos(i), B = pos(j);
      const dx = B.x - A.x, dy = B.y - A.y;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      arrow = { x1: A.x + ux * 30, y1: A.y + uy * 30, x2: B.x - ux * 34, y2: B.y - uy * 34 };
    }
  }

  return (
    <svg viewBox="0 0 400 400" className="wheel">
      <defs>
        <marker id="head" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill="#ffd166" />
        </marker>
      </defs>
      <circle cx={C} cy={C} r={R} className="ring" />
      {arrow && (
        <>
          <circle cx={arrow.x1} cy={arrow.y1} r="6" fill="#ffd166" />
          <line {...arrow} stroke="#ffd166" strokeWidth="6" markerEnd="url(#head)" />
        </>
      )}
      {players.map((p, i) => {
        const { x, y } = pos(i);
        const cls = 'node' + (shown?.a === p.id ? ' asker' : shown?.t === p.id ? ' target' : '') + (p.connected ? '' : ' off');
        return (
          <g key={p.id} className={cls}>
            <circle cx={x} cy={y} r="28" />
            <text x={x} y={y + 4} textAnchor="middle">{p.name.slice(0, 8)}</text>
          </g>
        );
      })}
    </svg>
  );
}