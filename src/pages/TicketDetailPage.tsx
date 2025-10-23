import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { Status } from "../lib/mockedData";
import { ticketService } from "../services/ticketService";
import { socketService } from "../services/socketService";
import api from "../services/api";
import type { ApiTicket, ApiMessage } from "../types/api";

// Componentes da UI
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Separator } from "../components/ui/separator";
import { Input } from "../components/ui/input";
import { ArrowLeft, MessageSquare, Phone } from "lucide-react";
import { Badge } from "../components/ui/badge";
import { Label } from "../components/ui/label";
import { useToast } from "../hooks/use-toast";

const statusColors: Record<Status, string> = {
  [Status.PENDENTE]: "bg-yellow-500",
  [Status.EM_ANDAMENTO]: "bg-blue-500",
  [Status.EM_TESTES]: "bg-purple-500",
  [Status.ENTREGUE]: "bg-green-500",
  [Status.RECUSADO]: "bg-red-700",
  [Status.CANCELADO]: "bg-gray-600",
};

export function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();

  const [ticket, setTicket] = useState<ApiTicket | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Efeito para rolar o chat para o final
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [ticket?.messages]);

  // Efeito para buscar os dados iniciais do ticket
  useEffect(() => {
    if (!id) return;
    const fetchTicket = async () => {
      try {
        setIsLoading(true);
        setError("");
        const ticketData = await ticketService.getTicketById(id);
        setTicket(ticketData);
      } catch (err) {
        setError("Falha ao carregar detalhes do ticket.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchTicket();
  }, [id]);

  // Efeito para gerenciar a conexão WebSocket
  useEffect(() => {
    if (!id) return;
    socketService.connect();
    socketService.joinTicketRoom(id);

    socketService.onNewMessage((newMessageData: ApiMessage) => {
      setTicket((prevTicket) => {
        if (!prevTicket) return null;
        // Lógica para substituir a mensagem otimista pela real
        const existingMessage = prevTicket.messages.find((msg) =>
          msg.id.startsWith("optimistic-")
        );
        if (existingMessage && existingMessage.text === newMessageData.text) {
          // Substitui a otimista pela real vinda do servidor
          return {
            ...prevTicket,
            messages: prevTicket.messages.map((msg) =>
              msg.id === existingMessage.id ? newMessageData : msg
            ),
          };
        }
        // Adiciona uma mensagem de outro usuário
        return {
          ...prevTicket,
          messages: [...(prevTicket.messages || []), newMessageData],
        };
      });
    });

    return () => {
      socketService.leaveTicketRoom(id);
      socketService.offNewMessage();
      socketService.disconnect();
    };
  }, [id]);

  const handleStatusChange = async (newStatus: Status) => {
    if (!ticket) return;
    const originalTicket = { ...ticket };
    setTicket({ ...ticket, status: newStatus });
    try {
      await ticketService.updateStatus(ticket.id, newStatus);
    } catch (error) {
      setTicket(originalTicket);
      alert("Não foi possível atualizar o status.");
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !ticket) return;

    const optimisticMessage: ApiMessage = {
      id: `optimistic-${Date.now()}`,
      text: newMessage,
      createdAt: new Date().toISOString(),
      user: { id: "temp-user-id", email: "Você" }, // O backend vai preencher com o email real
    };

    // Atualização otimista da UI
    setTicket((prevTicket) => {
      if (!prevTicket) return null;
      return {
        ...prevTicket,
        messages: [...(prevTicket.messages || []), optimisticMessage],
      };
    });
    setNewMessage("");

    // Envio para o backend em segundo plano
    try {
      await api.post(`/tickets/${ticket.id}/messages`, {
        text: optimisticMessage.text,
      });
      toast({
        title: "✅ Mensagem Enviada",
        description: "Sua mensagem foi entregue com sucesso.",
        duration: 1500,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "❌ Erro ao Enviar",
        description: "Não foi possível enviar sua mensagem.",
        duration: 3000,
      });
      // Reverte a UI em caso de erro
      setTicket((prevTicket) => {
        if (!prevTicket) return null;
        return {
          ...prevTicket,
          messages: prevTicket.messages.filter(
            (msg) => msg.id !== optimisticMessage.id
          ),
        };
      });
    }
  };

  if (isLoading)
    return <div className="p-8 text-center text-lg">Carregando ticket...</div>;
  if (error)
    return <div className="p-8 text-center text-lg text-red-500">{error}</div>;
  if (!ticket)
    return (
      <div className="p-8 text-center text-lg">Ticket não encontrado.</div>
    );

  const whatsappLink = `https://wa.me/${ticket.contact}?text=Olá, ${ticket.requesterName}! Sobre o ticket #${ticket.id}: "${ticket.title}"`;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <Link
        to="/dashboard"
        className="flex items-center text-blue-600 mb-6 hover:underline"
      >
        <ArrowLeft className="w-4 h-4 mr-2" /> Voltar
      </Link>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold">{ticket.title}</h1>
        <Badge
          className={`${
            statusColors[ticket.status]
          } text-white text-base px-3 py-1`}
        >
          {ticket.status}
        </Badge>
      </div>
      <div className="text-sm text-gray-500 mb-6">
        <span>#{ticket.id}</span> &bull;{" "}
        <span>
          Plataforma: <strong>{ticket.platformName}</strong>
        </span>{" "}
        &bull;{" "}
        <span>
          Categoria: <strong>{ticket.category}</strong>
        </span>{" "}
        &bull;{" "}
        <span>
          Solicitante: <strong>{ticket.requesterName}</strong>
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Descrição</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{ticket.description}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <MessageSquare className="w-5 h-5 mr-2" /> Mensagens
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                ref={chatContainerRef}
                className="space-y-4 max-h-60 overflow-y-auto pr-2 mb-4 border rounded-md p-4 bg-slate-50 dark:bg-slate-900"
              >
                {!ticket.messages || ticket.messages.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center">
                    Nenhuma mensagem ainda.
                  </p>
                ) : (
                  ticket.messages.map((msg) => (
                    <div key={msg.id} className="flex flex-col items-start">
                      <div
                        className={`p-3 rounded-lg max-w-xs ${
                          msg.user.email === "Você"
                            ? "bg-blue-100 dark:bg-blue-900 self-end"
                            : "bg-gray-100 dark:bg-gray-800"
                        }`}
                      >
                        <p
                          className={`font-semibold text-sm ${
                            msg.user.email === "Você"
                              ? "text-blue-700 dark:text-blue-300"
                              : "text-gray-800 dark:text-gray-200"
                          }`}
                        >
                          {msg.user?.email || "Desconhecido"}
                        </p>
                        <p className="text-sm">{msg.text}</p>
                      </div>
                      <span
                        className={`text-xs text-gray-400 mt-1 ${
                          msg.user.email === "Você" ? "self-end" : ""
                        }`}
                      >
                        {new Date(msg.createdAt).toLocaleString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
              <Separator className="my-4" />
              <div className="flex space-x-2">
                <Input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Digite sua mensagem..."
                  onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                />
                <Button onClick={handleSendMessage}>Enviar</Button>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Ações</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Alterar Status</Label>
                <Select
                  value={ticket.status}
                  onValueChange={(value) => handleStatusChange(value as Status)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(Status).map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full"
              >
                <Button className="w-full bg-green-600 hover:bg-green-700">
                  <Phone className="w-4 h-4 mr-2" /> WhatsApp
                </Button>
              </a>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
