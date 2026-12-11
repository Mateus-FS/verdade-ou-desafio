import { useEffect, useRef, useState } from 'react';
import { socket, playerId } from '../socket.js';
import Wheel from './Wheel.jsx';
import HotWarning from './HotWarning.jsx';
import AddItemModal from './AddItemModal.jsx';

const LEVELS = [['facil', 'Fácil'], ['medio', 'Médio'], ['dificil', 'Difícil'], ['hot', 'HOT 🔥']];

export default function Room({ session, onLeave }) {
  const { roomId, password, name } = session;
  const [room, setRoom] = useState(null);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const [newName, setNewName] = useState('');
  const [hotOpen, setHotOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [left, setLeft] = useState(null); // segundos restantes para o jogador da vez
  const chatEnd = useRef(null);

  useEffect(() => {
    const join = () =>
      socket.emit('joinRoom', { roomId, playerId, name, password }, (res) => {
        if (!res.ok) onLeave(res.error);
      });
    const onState = (s) => setRoom(s);
    const onChat = (m) => setMsgs((x) => [...x.slice(-99), m]);
    const onHistory = (h) => setMsgs(h);
    const onKicked = () => onLeave('Você foi expulso da sala.');

    socket.on('connect', join); // também re-entra sozinho se a conexão cair
    socket.on('state', onState);
    socket.on('chat', onChat);
    socket.on('history', onHistory);
    socket.on('kicked', onKicked);
    if (socket.connected) join();

    return () => {
      socket.off('connect', join);
      socket.off('state', onState);
      socket.off('chat', onChat);
      socket.off('history', onHistory);
      socket.off('kicked', onKicked);
    };
  }, []);

  useEffect(() => { chatEnd.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs.length]);

  // contador de inatividade: reinicia a cada mudança de fase
  useEffect(() => {
    const t = room?.turn;
    if (!t || !t.idleMs || room.phase === 'spinning' || room.phase === 'lobby') {
      setLeft(null);
      return;
    }
    let s = Math.ceil(t.idleMs / 1000);
    setLeft(s);
    const i = setInterval(() => { s -= 1; setLeft(Math.max(s, 0)); }, 1000);
    return () => clearInterval(i);
  }, [room?.phase, room?.turn?.nonce]);

  if (!room) return <div className="page"><p>Entrando na sala…</p></div>;

  const isOwner = room.ownerId === playerId;
  const turn = room.turn;
  const nameOf = (id) => room.players.find((p) => p.id === id)?.name || '?';
  const amAsker = turn?.askerId === playerId;
  const amTarget = turn?.targetId === playerId;
  const online = room.players.filter((p) => p.connected).length;

  const changeLevel = (l) => {
    if (l === room.level) return;
    if (l === 'hot' && !sessionStorage.getItem('hotWarn:' + roomId)) setHotOpen(true);
    else socket.emit('updateRoom', { level: l });
  };
  const confirmHot = (skip) => {
    if (skip) sessionStorage.setItem('hotWarn:' + roomId, '1');
    socket.emit('updateRoom', { level: 'hot' });
    setHotOpen(false);
  };
  const leave = () => { socket.emit('leaveRoom'); onLeave(''); };
  const send = (e) => { e.preventDefault(); if (text.trim()) socket.emit('sendChat', text); setText(''); };

  const startEdit = (m) => { setEditingId(m.id); setEditText(m.text); };
  const saveEdit = (e) => {
    e.preventDefault();
    if (editText.trim()) socket.emit('editChat', { id: editingId, text: editText });
    setEditingId(null);
  };

  const pickList = room.items.filter((i) => i.type === (turn?.choice === 'truth' ? 'truth' : 'dare'));
  const inTurn = ['choosing', 'picking', 'answering'].includes(room.phase);

  return (
    <div className="page room">
      <header className="row between">
        <div>
          <h2>{room.name} {room.isPrivate && '🔒'}</h2>
          <small className="muted">Código: <b>{room.id}</b> · Nível: <b>{LEVELS.find((l) => l[0] === room.level)[1]}</b></small>
        </div>
        <button onClick={leave}>Sair</button>
      </header>

      <section className="card stage">
        {room.phase === 'lobby' ? (
          <>
            <h3>Lobby</h3>
            <p>{online} conectado(s). Mínimo para jogar: 3.</p>
            {isOwner
              ? <button className="primary" disabled={online < 3} onClick={() => socket.emit('startGame')}>Iniciar jogo</button>
              : <p className="muted">Aguardando o dono iniciar…</p>}
          </>
        ) : (
          <>
            <Wheel players={room.players} turn={turn} phase={room.phase} />
            {room.phase === 'spinning' && <p>Sorteando…</p>}
            {room.phase !== 'spinning' && turn && <p><b>{nameOf(turn.askerId)}</b> → <b>{nameOf(turn.targetId)}</b></p>}
            {inTurn && left !== null && <p className="timer">⏳ {left}s</p>}

            {room.phase === 'choosing' && (amTarget ? (
              <div className="row">
                <button className="primary" onClick={() => socket.emit('choose', 'truth')}>Verdade</button>
                <button className="danger" onClick={() => socket.emit('choose', 'dare')}>Desafio</button>
              </div>
            ) : <p className="muted">{nameOf(turn.targetId)} está escolhendo…</p>)}

            {room.phase === 'picking' && (amAsker ? (
              <div className="list">
                <p>Escolha {turn.choice === 'truth' ? 'a pergunta' : 'o desafio'} para {nameOf(turn.targetId)}:</p>
                {pickList.map((i) => (
                  <button key={i.id} onClick={() => socket.emit('pickItem', i.id)}>{i.text}</button>
                ))}
              </div>
            ) : <p className="muted">{nameOf(turn.askerId)} está escolhendo {turn.choice === 'truth' ? 'a pergunta' : 'o desafio'}…</p>)}

            {room.phase === 'answering' && (
              <>
                <div className="prompt">
                  <small>{turn.item.type === 'truth' ? 'VERDADE' : 'DESAFIO'} para {nameOf(turn.targetId)}</small>
                  <p>{turn.item.text}</p>
                </div>
                {amAsker && (
                  <div className="row">
                    <button onClick={() => socket.emit('rechoose')}>
                      🔄 Trocar {turn.item.type === 'truth' ? 'pergunta' : 'desafio'}
                    </button>
                    <button className="primary" onClick={() => socket.emit('done')}>Concluído → próxima rodada</button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </section>

      <section className="card">
        <div className="row between">
          <h3>Jogadores</h3>
          <button onClick={() => setAddOpen(true)}>+ Pergunta/Desafio</button>
        </div>
        {room.players.map((p) => (
          <div className="row between" key={p.id}>
            <span className={p.connected ? '' : 'muted'}>
              {p.id === room.ownerId && '👑 '}{p.name}{p.id === playerId && ' (você)'}{!p.connected && ' · reconectando…'}
            </span>
            {isOwner && p.id !== playerId && <button className="danger" onClick={() => socket.emit('kick', p.id)}>Expulsar</button>}
          </div>
        ))}
      </section>

      {isOwner && (
        <section className="card">
          <h3>Controles do dono</h3>
          <div className="row">
            {LEVELS.map(([k, label]) => (
              <button key={k} className={room.level === k ? 'primary' : ''} onClick={() => changeLevel(k)}>{label}</button>
            ))}
          </div>
          <div className="row">
            <input value={newName} maxLength={30} onChange={(e) => setNewName(e.target.value)} placeholder="Novo nome da sala" />
            <button onClick={() => { socket.emit('updateRoom', { name: newName }); setNewName(''); }}>Renomear</button>
          </div>
          {room.phase !== 'lobby' && <button className="danger" onClick={() => socket.emit('endGame')}>Encerrar jogo</button>}
        </section>
      )}

      <section className="card chat">
        <h3>Chat</h3>
        <div className="msgs">
          {msgs.map((m) => (
            <div key={m.id} className={m.system ? 'sys' : 'msg'}>
              {m.system ? m.text : editingId === m.id ? (
                <form className="row" onSubmit={saveEdit}>
                  <input value={editText} maxLength={300} autoFocus onChange={(e) => setEditText(e.target.value)} />
                  <button>Salvar</button>
                  <button type="button" onClick={() => setEditingId(null)}>Cancelar</button>
                </form>
              ) : (
                <>
                  <b>{m.from}:</b> {m.text} {m.edited && <small className="muted">(editada)</small>}
                  {m.authorId === playerId && (
                    <button className="mini" title="Editar" onClick={() => startEdit(m)}>✏️</button>
                  )}
                  {(m.authorId === playerId || isOwner) && (
                    <button className="mini" title="Excluir" onClick={() => socket.emit('deleteChat', m.id)}>🗑️</button>
                  )}
                </>
              )}
            </div>
          ))}
          <div ref={chatEnd} />
        </div>
        <form className="row" onSubmit={send}>
          <input value={text} maxLength={300} onChange={(e) => setText(e.target.value)} placeholder="Mensagem…" />
          <button>Enviar</button>
        </form>
      </section>

      {hotOpen && <HotWarning onCancel={() => setHotOpen(false)} onConfirm={confirmHot} />}
      {addOpen && <AddItemModal onClose={() => setAddOpen(false)} />}
    </div>
  );
}