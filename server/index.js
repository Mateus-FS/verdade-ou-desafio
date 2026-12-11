const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const { DEFAULT_ITEMS } = require('./items');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const rooms = new Map();
const LEVELS = ['facil', 'medio', 'dificil', 'hot'];
const LEVEL_NAMES = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil', hot: 'HOT' };
const MIN_PLAYERS = 3;
const MAX_PLAYERS = 12;
const GRACE_MS = 30000; // tempo para o jogador reconectar antes de ser removido
// tempo máximo que o jogador responsável pode ficar parado em cada fase
const IDLE_MS = { choosing: 45000, picking: 60000, answering: 120000 };

const clean = (s, max) => String(s || '').trim().slice(0, max);
const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const newCode = () => {
  let c;
  do { c = Math.random().toString(36).slice(2, 7).toUpperCase(); } while (rooms.has(c));
  return c;
};

function publicState(room) {
  return {
    id: room.id, name: room.name, ownerId: room.ownerId, isPrivate: room.isPrivate,
    level: room.level, phase: room.phase, turn: room.turn,
    players: room.players.map((p) => ({ id: p.id, name: p.name, connected: p.connected })),
    items: [...DEFAULT_ITEMS, ...room.custom].filter((i) => i.levels.includes(room.level)),
  };
}
const broadcast = (room) => io.to(room.id).emit('state', publicState(room));
function say(room, text) {
  const m = { id: uid(), system: true, text, at: Date.now() };
  room.chat = [...room.chat, m].slice(-100);
  io.to(room.id).emit('chat', m);
}

// ---------- sorteio ----------
function pickTurn(room) {
  const online = room.players.filter((p) => p.connected);
  const last = room.turn && room.turn.askerId;
  let pool = online.filter((p) => p.id !== last);
  if (!pool.length) pool = online;
  const asker = rand(pool);
  const target = rand(online.filter((p) => p.id !== asker.id));
  return { askerId: asker.id, targetId: target.id, choice: null, item: null, nonce: Date.now() };
}

// Se quem deve agir ficar parado, sorteia de novo
function armIdle(room) {
  clearTimeout(room.idleTimer);
  const ms = IDLE_MS[room.phase];
  if (!ms || !room.turn) return;
  const phase = room.phase;
  const nonce = room.turn.nonce;
  room.turn.idleMs = ms; // o cliente usa isso para mostrar o contador
  room.idleTimer = setTimeout(() => {
    if (room.phase !== phase || !room.turn || room.turn.nonce !== nonce) return;
    const who = phase === 'choosing' ? room.turn.targetId : room.turn.askerId;
    const p = room.players.find((x) => x.id === who);
    say(room, `${p ? p.name : 'Alguém'} ficou inativo. Sorteando novamente…`);
    spin(room);
  }, ms);
}

function spin(room) {
  clearTimeout(room.spinTimer);
  clearTimeout(room.idleTimer);
  room.turn = pickTurn(room);
  room.phase = 'spinning';
  broadcast(room);
  room.spinTimer = setTimeout(() => {
    if (room.phase === 'spinning') {
      room.phase = 'choosing';
      armIdle(room);
      broadcast(room);
    }
  }, 4000);
}

// ---------- membros e dono ----------
function transferOwner(room) {
  // players está em ordem de entrada → o próximo conectado é o "segundo a entrar"
  const next = room.players.find((p) => p.connected && p.id !== room.ownerId);
  if (next) {
    room.ownerId = next.id;
    say(room, `${next.name} agora é o dono da sala.`);
  }
}
function onMembershipChange(room, leftId) {
  if (room.players.length === 0) {
    clearTimeout(room.spinTimer);
    clearTimeout(room.idleTimer);
    rooms.delete(room.id);
    return;
  }
  const owner = room.players.find((p) => p.id === room.ownerId);
  if (!owner || !owner.connected) transferOwner(room);
  if (room.phase !== 'lobby') {
    const online = room.players.filter((p) => p.connected).length;
    if (online < MIN_PLAYERS) {
      clearTimeout(room.spinTimer);
      clearTimeout(room.idleTimer);
      room.phase = 'lobby'; room.turn = null;
      say(room, 'Jogadores insuficientes. Voltando ao lobby.');
    } else if (room.turn && (room.turn.askerId === leftId || room.turn.targetId === leftId)) {
      spin(room);
    }
  }
  broadcast(room);
}
function removePlayer(room, id) {
  const p = room.players.find((x) => x.id === id);
  if (!p) return;
  clearTimeout(p.timer);
  room.players = room.players.filter((x) => x.id !== id);
  say(room, `${p.name} saiu da sala.`);
  onMembershipChange(room, id);
}

// ---------- HTTP ----------
app.get('/api/rooms', (req, res) => {
  res.json([...rooms.values()].filter((r) => !r.isPrivate).map((r) => ({
    id: r.id, name: r.name, count: r.players.length, level: r.level, phase: r.phase,
  })));
});
const dist = path.join(__dirname, '../client/dist');
app.use(express.static(dist));
app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));

// ---------- sockets ----------
function ctx(socket) {
  const { roomId, playerId } = socket.data;
  const room = rooms.get(roomId);
  const player = room && room.players.find((p) => p.id === playerId);
  return { room, player, isOwner: !!room && room.ownerId === playerId };
}

io.on('connection', (socket) => {
  socket.on('createRoom', ({ playerId, roomName, isPrivate, password }, cb) => {
    const pass = clean(password, 30);
    if (isPrivate && !pass) return cb({ ok: false, error: 'Defina uma senha para a sala privada.' });
    const id = newCode();
    rooms.set(id, {
      id, name: clean(roomName, 30) || `Sala ${id}`, ownerId: playerId,
      isPrivate: !!isPrivate, password: isPrivate ? pass : '',
      level: 'facil', phase: 'lobby', turn: null,
      players: [], custom: [], chat: [], banned: new Set(), spinTimer: null, idleTimer: null,
    });
    setTimeout(() => { const r = rooms.get(id); if (r && !r.players.length) rooms.delete(id); }, 60000);
    cb({ ok: true, roomId: id });
  });

  socket.on('joinRoom', ({ roomId, playerId, name, password }, cb) => {
    const room = rooms.get(roomId);
    if (!room) return cb({ ok: false, error: 'Sala não encontrada.' });
    if (room.banned.has(playerId)) return cb({ ok: false, error: 'Você foi expulso desta sala.' });
    let p = room.players.find((x) => x.id === playerId);
    if (!p) {
      if (room.isPrivate && clean(password, 30) !== room.password) return cb({ ok: false, error: 'Senha incorreta.' });
      if (room.players.length >= MAX_PLAYERS) return cb({ ok: false, error: 'Sala cheia.' });
      p = { id: playerId, name: clean(name, 20) || 'Jogador', connected: true, socketId: socket.id, timer: null };
      room.players.push(p);
      say(room, `${p.name} entrou na sala.`);
    } else {
      clearTimeout(p.timer);
      p.connected = true; p.socketId = socket.id;
    }
    socket.data = { roomId, playerId };
    socket.join(roomId);
    cb({ ok: true });
    socket.emit('history', room.chat);
    broadcast(room);
  });

  socket.on('leaveRoom', () => {
    const { room, player } = ctx(socket);
    if (!room || !player) return;
    socket.leave(room.id);
    socket.data = {};
    removePlayer(room, player.id);
  });

  socket.on('disconnect', () => {
    const { room, player } = ctx(socket);
    if (!room || !player || player.socketId !== socket.id) return;
    player.connected = false; player.socketId = null;
    player.timer = setTimeout(() => removePlayer(room, player.id), GRACE_MS);
    onMembershipChange(room, player.id);
  });

  // ----- chat -----
  socket.on('sendChat', (text) => {
    const { room, player } = ctx(socket);
    const msg = clean(text, 300);
    if (!room || !player || !msg) return;
    const m = { id: uid(), authorId: player.id, from: player.name, text: msg, at: Date.now() };
    room.chat = [...room.chat, m].slice(-100);
    io.to(room.id).emit('chat', m);
  });

  // só o autor edita a própria mensagem
  socket.on('editChat', ({ id, text }) => {
    const { room, player } = ctx(socket);
    const msg = clean(text, 300);
    if (!room || !player || !msg) return;
    const m = room.chat.find((x) => x.id === id);
    if (!m || m.system || m.authorId !== player.id) return;
    m.text = msg;
    m.edited = true;
    io.to(room.id).emit('history', room.chat);
  });

  // o autor apaga a própria mensagem; o dono pode apagar qualquer uma
  socket.on('deleteChat', (id) => {
    const { room, player, isOwner } = ctx(socket);
    if (!room || !player) return;
    const m = room.chat.find((x) => x.id === id);
    if (!m || m.system || (m.authorId !== player.id && !isOwner)) return;
    room.chat = room.chat.filter((x) => x.id !== id);
    io.to(room.id).emit('history', room.chat);
  });

  // ----- ações do dono -----
  socket.on('updateRoom', ({ name, level }) => {
    const { room, isOwner } = ctx(socket);
    if (!room || !isOwner) return;
    if (name && clean(name, 30)) room.name = clean(name, 30);
    if (LEVELS.includes(level) && level !== room.level) {
      room.level = level;
      say(room, `Nível alterado para ${LEVEL_NAMES[level]}.`);
    }
    broadcast(room);
  });

  socket.on('kick', (id) => {
    const { room, isOwner } = ctx(socket);
    if (!room || !isOwner || id === room.ownerId) return;
    const p = room.players.find((x) => x.id === id);
    if (!p) return;
    room.banned.add(id);
    if (p.socketId) {
      io.to(p.socketId).emit('kicked');
      const s = io.sockets.sockets.get(p.socketId);
      if (s) { s.leave(room.id); s.data = {}; }
    }
    removePlayer(room, id);
  });

  socket.on('startGame', () => {
    const { room, isOwner } = ctx(socket);
    if (!room || !isOwner || room.phase !== 'lobby') return;
    if (room.players.filter((p) => p.connected).length < MIN_PLAYERS) return;
    spin(room);
  });

  socket.on('endGame', () => {
    const { room, isOwner } = ctx(socket);
    if (!room || !isOwner) return;
    clearTimeout(room.spinTimer);
    clearTimeout(room.idleTimer);
    room.phase = 'lobby'; room.turn = null;
    broadcast(room);
  });

  // ----- fluxo do jogo -----
  socket.on('choose', (choice) => {
    const { room, player } = ctx(socket);
    if (!room || !player || room.phase !== 'choosing') return;
    if (player.id !== room.turn.targetId || !['truth', 'dare'].includes(choice)) return;
    room.turn.choice = choice;
    room.phase = 'picking';
    armIdle(room);
    broadcast(room);
  });

  socket.on('pickItem', (itemId) => {
    const { room, player } = ctx(socket);
    if (!room || !player || room.phase !== 'picking' || player.id !== room.turn.askerId) return;
    const item = publicState(room).items.find((i) => i.id === itemId && i.type === room.turn.choice);
    if (!item) return;
    room.turn.item = { type: item.type, text: item.text };
    room.phase = 'answering';
    armIdle(room);
    broadcast(room);
  });

  // arrependimento: quem perguntou volta para a lista e escolhe outro item
  socket.on('rechoose', () => {
    const { room, player } = ctx(socket);
    if (!room || !player || room.phase !== 'answering' || player.id !== room.turn.askerId) return;
    room.turn.item = null;
    room.phase = 'picking';
    say(room, `${player.name} escolheu trocar ${room.turn.choice === 'truth' ? 'a pergunta' : 'o desafio'}.`);
    armIdle(room);
    broadcast(room);
  });

  socket.on('done', () => {
    const { room, player } = ctx(socket);
    if (!room || !player || room.phase !== 'answering' || player.id !== room.turn.askerId) return;
    spin(room);
  });

  socket.on('addItem', ({ type, text, levels }, cb) => {
    const { room, player } = ctx(socket);
    const txt = clean(text, 200);
    // apenas um nível por item
    const lv = (Array.isArray(levels) ? levels : []).filter((l) => LEVELS.includes(l)).slice(0, 1);
    if (!room || !player || !['truth', 'dare'].includes(type) || txt.length < 3 || !lv.length) {
      return cb && cb({ ok: false });
    }
    room.custom.push({ id: 'c' + uid(), type, text: txt, levels: lv });
    say(room, `${player.name} adicionou ${type === 'truth' ? 'uma verdade' : 'um desafio'}.`);
    broadcast(room);
    cb && cb({ ok: true });
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Servidor na porta ' + PORT));