// src/types/api.ts

// Reutilizamos os enums que já tínhamos
import { Status, Category } from "../lib/mockedData";

// O tipo para uma Mensagem, como vem do backend
export interface ApiMessage {
  id: string;
  text: string;
  createdAt: string; // Vem como string ISO da API
  user: {
    id: string;
    email: string;
  };
}

// O tipo para um Ticket, como vem do backend
export interface ApiTicket {
  id: number;
  platformName: string;
  requesterName: string;
  title: string;
  category: Category;
  description: string;
  status: Status;
  contact: string;
  createdAt: string;
  updatedAt: string;
  messages: ApiMessage[];
  // Outros campos como userId podem ser adicionados se necessário
}
