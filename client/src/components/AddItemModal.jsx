import { useState } from 'react';
import { socket } from '../socket.js';

// levelLabel vem da sala e se atualiza ao vivo se o dono mudar o nível
export default function AddItemModal({ onClose, levelLabel, defaultType }) {
  const [type, setType] = useState(defaultType);
  const [text, setText] = useState('');

  const valid = text.trim().length >= 3;
  const send = () => socket.emit('addItem', { type, text }, (res) => res?.ok && onClose());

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
        <p className="muted">
          Será adicionado ao nível atual da sala: <b>{levelLabel}</b>
        </p>
        <div className="row">
          <button onClick={onClose}>Cancelar</button>
          <button className="primary" disabled={!valid} onClick={send}>Adicionar</button>
        </div>
      </div>
    </div>
  );
}