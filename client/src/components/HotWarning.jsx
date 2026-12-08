import { useEffect, useState } from 'react';

export default function HotWarning({ onCancel, onConfirm }) {
  const [left, setLeft] = useState(5);
  const [skip, setSkip] = useState(false);

  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  return (
    <div className="overlay">
      <div className="modal">
        <h2>🔞 Conteúdo adulto</h2>
        <p>
          O nível HOT contém perguntas e desafios com temas adultos, destinados apenas a maiores de 18 anos.
          Ao confirmar, você declara que todos na sala são adultos e concordam em jogar.
        </p>
        <label>
          <input type="checkbox" checked={skip} onChange={(e) => setSkip(e.target.checked)} /> Não exibir novamente nesta sala
        </label>
        <div className="row">
          <button onClick={onCancel}>Cancelar</button>
          <button className="danger" disabled={left > 0} onClick={() => onConfirm(skip)}>
            {left > 0 ? `Confirmar (${left}s)` : 'Confirmar'}
          </button>
        </div>
      </div>
    </div>
  );
}