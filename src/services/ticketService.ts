// src/services/ticketService.ts

import type { ApiTicket } from "../types/api"; // 1. Importe o tipo correto!
import { Status } from "../lib/mockedData"; // O enum Status ainda é útil
import api from "./api";

export const ticketService = {
  // Use o novo tipo aqui
  getAllTickets: async (): Promise<ApiTicket[]> => {
    const response = await api.get("/tickets");
    return response.data;
  },

  // E use o novo tipo aqui também
  getTicketById: async (ticketId: string): Promise<ApiTicket> => {
    const response = await api.get(`/tickets/${ticketId}`);
    return response.data;
  },

  // A função de update também deve usar o tipo correto
  updateStatus: async (
    ticketId: number,
    status: Status
  ): Promise<ApiTicket> => {
    // No backend, a rota seria algo como: PATCH /tickets/:id
    const response = await api.patch(`/tickets/${ticketId}`, { status });
    return response.data;
  },
};
