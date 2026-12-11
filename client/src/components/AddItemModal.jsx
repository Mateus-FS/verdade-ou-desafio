import { useState } from 'react';
import { socket } from '../socket.js';

const LV = [['facil', 'Fácil'], ['medio', 'Médio'], ['dificil', 'Difícil'], ['hot', 'HOT']];

export default function AddItemModal({ onClose }) {
  const [type, setType] = useState('truth');
  const [text, setText] = useState('');
  const [level, setLevel] = useState('facil'); // apenas um nível por vez

  const valid = text.trim().length >= 3;
  const send = () => socket.emit('addItem', { type, text, levels: [level] }, (res) => res?.ok && onClose());

  return (
    <div className="overlay">
      <div className="modal">
        <h2>Adicionar</h2>
        <div className="row">
          <label><input type="radio" checked={type === 'truth'} onChange={() => setType('truth')} /> Verdade</label>
          <label><input type="radio" checked={type === 'dare'} onChange={() => setType('dare')} /> Desafio</label>
        </div>
        <textarea rows="3" maxLength={200} value={text} onChange={(e) => setText(e.target.value)}
          placeholder={type === 'truth' ? 'Escreva a pergunta…' : 'Escreva o desafio…'} />
        <p className="muted">Nível em que vai aparecer (escolha um):</p>
        <div className="row">
          {LV.map(([k, label]) => (
            <label key={k}>
              <input type="checkbox" checked={level === k} onChange={() => setLevel(k)} /> {label}
            </label>
          ))}
        </div>
        <div className="row">
          <button onClick={onClose}>Cancelar</button>
          <button className="primary" disabled={!valid} onClick={send}>Adicionar</button>
        </div>
      </div>
    </div>
  );
}