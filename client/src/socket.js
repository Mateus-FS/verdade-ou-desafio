import { io } from 'socket.io-client';

export const socket = io();

// Identidade sem conta: um ID por aba (sessionStorage), que sobrevive ao F5
export const playerId = (() => {
  let id = sessionStorage.getItem('pid');
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem('pid', id);
  }
  return id;
})();