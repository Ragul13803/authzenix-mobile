import { io } from 'socket.io-client';
import { API_URL } from './api';

let socket = null;

export const connectSocket = (token) => {
  socket = io(API_URL, {
    transports: ['websocket'],
    auth: { token }
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};