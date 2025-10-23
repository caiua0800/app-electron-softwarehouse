import type { ApiTicket } from "@/types/api"; // 1. Importa o tipo correto da API
import { Status } from "@/lib/mockedData";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface TicketCardProps {
  ticket: ApiTicket;
}

const statusColors: Record<Status, string> = {
  [Status.PENDENTE]: "bg-yellow-500 hover:bg-yellow-600",
  [Status.EM_ANDAMENTO]: "bg-blue-500 hover:bg-blue-600",
  [Status.EM_TESTES]: "bg-purple-500 hover:bg-purple-600",
  [Status.ENTREGUE]: "bg-green-500 hover:bg-green-600",
  [Status.RECUSADO]: "bg-red-700 hover:bg-red-800",
  [Status.CANCELADO]: "bg-gray-600 hover:bg-gray-700",
};

export function TicketCard({ ticket }: TicketCardProps) {
  return (
    <Card className="hover:shadow-lg hover:border-blue-500 transition-all cursor-pointer">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardDescription>
              #{ticket.id} - {ticket.platformName}
            </CardDescription>
            <CardTitle className="text-lg mt-1">{ticket.title}</CardTitle>
          </div>
          <Badge className={`${statusColors[ticket.status]} text-white`}>
            {ticket.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-600 line-clamp-2">
          {ticket.description}
        </p>
      </CardContent>
      <CardFooter>
        <p className="text-xs text-gray-500">
          Enviado por: {ticket.requesterName}
        </p>
      </CardFooter>
    </Card>
  );
}
