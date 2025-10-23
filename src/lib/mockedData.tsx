export enum Status {
  PENDENTE = "PENDENTE",
  EM_ANDAMENTO = "EM ANDAMENTO",
  EM_TESTES = "EM TESTES",
  ENTREGUE = "ENTREGUE",
  RECUSADO = "RECUSADO",
  CANCELADO = "CANCELADO",
}

export enum Category {
  ATUALIZACAO = "Atualização",
  BUG = "Bug",
  URGENTE = "Urgente",
  DUVIDA = "Dúvida",
  OUTRO = "Outro",
}

export type Ticket = {
  id: number;
  platformName: string;
  requesterName: string;
  title: string;
  category: Category;
  description: string;
  status: Status;
  contact: string; // Número de telefone para WhatsApp
  messages: { author: string; text: string; timestamp: string }[];
};

export const platforms = [
  { id: 1, name: "Sistema de Vendas" },
  { id: 2, name: "App Corporativo" },
  { id: 3, name: "Plataforma E-learning" },
  { id: 4, name: "Outros Serviços" },
];

export const mockedTickets: Ticket[] = [
  {
    id: 101,
    platformName: "Sistema de Vendas",
    requesterName: "Ana Silva",
    title: "Botão de 'Finalizar Compra' não funciona no Safari",
    category: Category.BUG,
    description:
      "Clientes que usam navegador Safari no macOS relatam que ao clicar no botão para finalizar a compra, nada acontece. A API não é chamada.",
    status: Status.PENDENTE,
    contact: "5511987654321",
    messages: [],
  },
  {
    id: 102,
    platformName: "App Corporativo",
    requesterName: "Carlos Souza",
    title: "Implementar login com biometria",
    category: Category.ATUALIZACAO,
    description:
      "Adicionar funcionalidade de login utilizando a biometria do celular (Face ID / Impressão Digital) para agilizar o acesso dos colaboradores.",
    status: Status.EM_ANDAMENTO,
    contact: "5521912345678",
    messages: [
      {
        author: "Eu",
        text: "Já iniciei o desenvolvimento do módulo nativo.",
        timestamp: "2024-05-20T10:00:00Z",
      },
    ],
  },
  {
    id: 103,
    platformName: "Plataforma E-learning",
    requesterName: "Beatriz Lima",
    title: "Vídeos das aulas não estão carregando",
    category: Category.URGENTE,
    description:
      "URGENTE: Nenhum vídeo da plataforma está carregando desde a última atualização do player. Alunos não conseguem estudar.",
    status: Status.EM_TESTES,
    contact: "5531988887777",
    messages: [
      {
        author: "Eu",
        text: "Problema no CDN identificado. Apliquei o patch e subiu para testes.",
        timestamp: "2024-05-21T14:30:00Z",
      },
      {
        author: "Beatriz Lima",
        text: "Obrigada! Vou validar com a equipe.",
        timestamp: "2024-05-21T14:35:00Z",
      },
    ],
  },
  {
    id: 104,
    platformName: "Sistema de Vendas",
    requesterName: "Daniel Costa",
    title: "Exportar relatório de vendas em PDF",
    category: Category.ATUALIZACAO,
    description:
      "Preciso de uma nova funcionalidade na área de relatórios para exportar os dados do mês em formato PDF.",
    status: Status.ENTREGUE,
    contact: "5548976543210",
    messages: [],
  },
  // Adicione mais tickets aqui para testar a paginação
];
