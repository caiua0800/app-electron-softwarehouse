import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import { platforms, Status } from "../lib/mockedData"; // Mantemos os enums e dados estáticos
import type { ApiTicket } from "../types/api"; // Importamos nosso tipo oficial da API
import { ticketService } from "../services/ticketService";
import { Input } from "../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { TicketCard } from "../components/ui/TicketCard"; // Corrigi o caminho da importação aqui
import { Button } from "../components/ui/button";

const ITEMS_PER_PAGE = 6;

export function DashboardPage() {
  // Estados para dados reais, loading e erros
  const [allTickets, setAllTickets] = useState<ApiTicket[]>([]); // Usando o tipo correto ApiTicket
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Estados para os filtros e paginação
  const [searchTerm, setSearchTerm] = useState("");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  // Efeito para buscar os dados da API quando o componente é montado
  useEffect(() => {
    const fetchTickets = async () => {
      try {
        setIsLoading(true);
        setError("");
        const ticketsFromApi = await ticketService.getAllTickets();
        setAllTickets(ticketsFromApi); // Agora os tipos são compatíveis
      } catch (err) {
        setError("Falha ao carregar os tickets. Tente novamente mais tarde.");
        console.error("Erro ao buscar tickets:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTickets();
  }, []); // O array vazio [] significa que este efeito roda apenas uma vez

  // Lógica de filtro aplicada sobre os dados vindos da API
  const filteredTickets = useMemo(() => {
    return allTickets.filter((ticket) => {
      const searchMatch =
        ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        String(ticket.id).includes(searchTerm);
      const platformMatch =
        platformFilter === "all" || ticket.platformName === platformFilter;
      const statusMatch =
        statusFilter === "all" || ticket.status === statusFilter;
      return searchMatch && platformMatch && statusMatch;
    });
  }, [searchTerm, platformFilter, statusFilter, allTickets]);

  const totalPages = Math.ceil(filteredTickets.length / ITEMS_PER_PAGE);

  const paginatedTickets = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredTickets.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredTickets, currentPage]);

  // Renderização condicional para loading e erro
  if (isLoading) {
    return (
      <div className="p-8 text-center text-lg font-medium text-gray-500">
        Carregando tickets...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center text-lg font-medium text-red-600">
        {error}
      </div>
    );
  }

  // Renderização principal do dashboard
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Dashboard de Demandas</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Input
          placeholder="Pesquisar por ID, título..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
        />
        <Select
          value={platformFilter}
          onValueChange={(value) => {
            setPlatformFilter(value);
            setCurrentPage(1);
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Filtrar por plataforma" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as Plataformas</SelectItem>
            {platforms.map((p) => (
              <SelectItem key={p.id} value={p.name}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={statusFilter}
          onValueChange={(value) => {
            setStatusFilter(value);
            setCurrentPage(1);
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Filtrar por status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os Status</SelectItem>
            {Object.values(Status).map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {paginatedTickets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedTickets.map((ticket) => (
            <Link to={`/ticket/${ticket.id}`} key={ticket.id}>
              <TicketCard ticket={ticket} />
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center col-span-full py-16">
          <p className="text-gray-500">
            Nenhum ticket encontrado com os filtros aplicados.
          </p>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center items-center mt-8 space-x-2">
          <Button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            Anterior
          </Button>
          <span className="font-medium text-sm">
            Página {currentPage} de {totalPages}
          </span>
          <Button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
          >
            Próxima
          </Button>
        </div>
      )}
    </div>
  );
}
