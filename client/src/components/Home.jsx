import { useEffect, useState } from 'react';
import { socket, playerId } from '../socket.js';

export default function Home({ onEnter, notice }) {
  const [name, setName] = useState(localStorage.getItem('name') || '');
  const [rooms, setRooms] = useState([]);
  const [roomName, setRoomName] = useState('');
  const [isPrivate, setPrivate] = useState(false);
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [joinPass, setJoinPass] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    const load = () => fetch('/api/rooms').then((r) => r.json()).then(setRooms).catch(() => {});
    load();
    const i = setInterval(load, 5000);
    return () => clearInterval(i);
  }, []);

  const hasName = () => {
    if (!name.trim()) { setErr('Digite seu apelido primeiro.'); return false; }
    localStorage.setItem('name', name.trim());
    return true;
  };

  const create = () => {
    if (!hasName()) return;
    socket.emit('createRoom', { playerId, roomName, isPrivate, password: password.trim() }, (res) => {
      if (!res.ok) return setErr(res.error);
      onEnter({ roomId: res.roomId, password: password.trim(), name: name.trim() });
    });
  };

  const join = (roomId, pass = '') => {
    if (!hasName()) return;
    onEnter({ roomId: roomId.trim().toUpperCase(), password: pass, name: name.trim() });
  };

  return (
    <div className="page">
      <h1>🎲 Verdade ou Desafio</h1>
      {(notice || err) && <p className="error">{notice || err}</p>}

      <section className="card">
        <h2>Seu apelido</h2>
        <input value={name} maxLength={20} onChange={(e) => setName(e.target.value)} placeholder="Como quer ser chamado?" />
      </section>

      <section className="card">
        <h2>Criar sala</h2>
        <input value={roomName} maxLength={30} onChange={(e) => setRoomName(e.target.value)} placeholder="Nome da sala" />
        <label><input type="checkbox" checked={isPrivate} onChange={(e) => setPrivate(e.target.checked)} /> Sala privada (com senha)</label>
        {isPrivate && <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Senha" />}
        <button className="primary" onClick={create}>Criar sala</button>
      </section>

      <section className="card">
        <h2>Entrar com código</h2>
        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Código da sala" />
        <input value={joinPass} onChange={(e) => setJoinPass(e.target.value)} placeholder="Senha (se for privada)" />
        <button onClick={() => join(code, joinPass)}>Entrar</button>
      </section>

      <section className="card">
        <h2>Salas públicas</h2>
        {rooms.length === 0 && <p className="muted">Nenhuma sala pública no momento.</p>}
        {rooms.map((r) => (
          <div className="row between" key={r.id}>
            <span>{r.name} · {r.count} jogador(es) {r.phase !== 'lobby' && '· em jogo'}</span>
            <button onClick={() => join(r.id)}>Entrar</button>
          </div>
        ))}
      </section>
    </div>
  );
}