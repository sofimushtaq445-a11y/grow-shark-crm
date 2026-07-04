import { useState } from "react";
import { updateTicketStatus } from "../../api/ticketApi";
import { FaGripVertical, FaCalendar } from "react-icons/fa";
import { Badge } from "../ui/badge";
import { cn } from "../../lib/utils";

const columns = [
  { key: "To Do", color: "border-border", headerBg: "bg-muted", dot: "bg-muted-foreground" },
  { key: "In Progress", color: "border-primary", headerBg: "bg-primary/10", dot: "bg-primary" },
  { key: "In Review", color: "border-warning", headerBg: "bg-warning/10", dot: "bg-warning" },
  { key: "Done", color: "border-success", headerBg: "bg-success/10", dot: "bg-success" },
];

const priorityColor = {
  Low: "bg-muted text-muted-foreground",
  Medium: "bg-primary/10 text-primary",
  High: "bg-warning/10 text-warning",
  Critical: "bg-danger/10 text-danger",
};

const typeColor = {
  Bug: "bg-danger/10 text-danger",
  Feature: "bg-primary/10 text-primary",
  Task: "bg-muted text-muted-foreground",
  Improvement: "bg-success/10 text-success",
};

function KanbanBoard({ tickets, onView, onRefresh }) {
  const [draggedTicket, setDraggedTicket] = useState(null);

  const handleDragStart = (e, ticket) => {
    setDraggedTicket(ticket);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = async (e, newStatus) => {
    e.preventDefault();
    if (!draggedTicket || draggedTicket.status === newStatus) {
      setDraggedTicket(null);
      return;
    }

    try {
      await updateTicketStatus(draggedTicket._id, { status: newStatus });
      onRefresh();
    } catch (error) {
      console.error("Failed to move ticket:", error);
    }
    setDraggedTicket(null);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
      {columns.map((col) => {
        const columnTickets = tickets.filter((t) => t.status === col.key);
        return (
          <div
            key={col.key}
            className={cn(
              "rounded-xl border-2 bg-background shadow-card flex flex-col max-h-[calc(100vh-280px)]",
              col.color
            )}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, col.key)}
          >
            <div className={cn("p-3 rounded-t-xl flex items-center justify-between sticky top-0 z-10", col.headerBg)}>
              <div className="flex items-center gap-2">
                <div className={cn("w-2.5 h-2.5 rounded-full", col.dot)} />
                <h3 className="font-semibold text-sm text-foreground">{col.key}</h3>
              </div>
              <Badge variant="secondary" className="text-xs px-2 py-0.5">
                {columnTickets.length}
              </Badge>
            </div>

            <div className="p-2 space-y-2 overflow-y-auto flex-1 min-h-[100px]">
              {columnTickets.length === 0 ? (
                <p className="text-center text-muted-foreground text-xs py-8">No tickets</p>
              ) : (
                columnTickets.map((ticket) => (
                  <div
                    key={ticket._id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, ticket)}
                    onClick={() => onView(ticket)}
                    className={cn(
                      "bg-card rounded-xl p-3 shadow-card border border-border cursor-pointer hover:shadow-card-hover hover:border-primary/30 transition-all",
                      draggedTicket?._id === ticket._id && "opacity-50 scale-95"
                    )}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Badge className={cn("text-[10px] px-2 py-0.5", typeColor[ticket.type])}>{ticket.type}</Badge>
                      <FaGripVertical className="text-muted-foreground text-xs" />
                    </div>
                    <h4 className="font-semibold text-sm text-foreground mb-2 line-clamp-2">{ticket.title}</h4>
                    {ticket.labels && ticket.labels.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-2">
                        {ticket.labels.slice(0, 3).map((label, i) => (
                          <span key={i} className="bg-primary/10 text-primary px-1.5 py-0.5 rounded text-[10px]">{label}</span>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <Badge className={cn("text-[10px] px-2 py-0.5", priorityColor[ticket.priority])}>{ticket.priority}</Badge>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        {ticket.assignee && (
                          <span className="flex items-center gap-1.5 text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-full font-medium">
                            <div className="w-3.5 h-3.5 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-[7px] font-bold text-white">
                              {ticket.assignee.name?.charAt(0)?.toUpperCase()}
                            </div>
                            {ticket.assignee.name?.split(" ")[0]}
                          </span>
                        )}
                        {ticket.dueDate && (
                          <span className="flex items-center gap-1 text-[10px]">
                            <FaCalendar className="text-[8px]" />
                            {new Date(ticket.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default KanbanBoard;
