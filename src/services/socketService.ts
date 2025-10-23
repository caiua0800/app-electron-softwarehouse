// src/services/socketService.ts

import { io, Socket } from "socket.io-client";

const URL = import.meta.env.VITE_API_BASE_URL;
let socket: Socket;

export const socketService = {
  connect: () => {
    if (socket) return;
    socket = io(URL);

    socket.on("connect", () => {
      console.log("✅ Conectado ao servidor Socket.IO");
    });
  },

  disconnect: () => {
    if (socket) {
      socket.disconnect();
      console.log("🔌 Desconectado do servidor Socket.IO");
    }
  },

  joinTicketRoom: (ticketId: string) => {
    if (socket) socket.emit("joinTicketRoom", ticketId);
  },

  leaveTicketRoom: (ticketId: string) => {
    if (socket) socket.emit("leaveTicketRoom", ticketId);
  },

  onNewMessage: (callback: (message: any) => void) => {
    if (socket) {
      socket.on("newMessage", callback);
    }
  },

  // Para de ouvir o evento para evitar múltiplos listeners
  offNewMessage: () => {
    if (socket) {
      socket.off("newMessage");
    }
  },
};
