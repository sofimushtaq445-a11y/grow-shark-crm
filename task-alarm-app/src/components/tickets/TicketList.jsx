import { FaUser, FaCalendar, FaTrash, FaEdit } from "react-icons/fa";
import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../ui/table";
import { cn } from "../../lib/utils";

const statusColor = {
  "To Do": "bg-muted text-muted-foreground",
  "In Progress": "bg-primary/10 text-primary",
  "In Review": "bg-warning/10 text-warning",
  "Done": "bg-success/10 text-success",
};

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

function TicketList({ tickets, onView, onEdit, onDelete }) {
  return (
    <Card className="shadow-card border border-border rounded-xl overflow-hidden">
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 border-b border-border">
              {["ID", "Title", "Type", "Priority", "Status", "Assignee", "Due Date", "Actions"].map((h) => (
                <TableHead
                  key={h}
                  className={cn(
                    "text-xs font-semibold uppercase tracking-wider",
                    h === "Actions" && "text-center"
                  )}
                >
                  {h}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {tickets.length === 0 ? (
              <TableRow>
                <TableCell colSpan="8" className="text-center p-12 text-muted-foreground text-sm">
                  No tickets found.
                </TableCell>
              </TableRow>
            ) : tickets.map((ticket, index) => (
              <TableRow
                key={ticket._id}
                className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors cursor-pointer"
                onClick={() => onView(ticket)}
              >
                <TableCell>
                  <span className="text-xs text-muted-foreground font-mono">#{index + 1}</span>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col gap-1">
                    <span className="font-semibold text-sm text-foreground">{ticket.title}</span>
                    {ticket.labels && ticket.labels.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {ticket.labels.slice(0, 3).map((label, i) => (
                          <span key={i} className="bg-primary/10 text-primary px-1.5 py-0.5 rounded text-[10px]">{label}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={cn("text-xs", typeColor[ticket.type])}>{ticket.type}</Badge>
                </TableCell>
                <TableCell>
                  <Badge className={cn("text-xs", priorityColor[ticket.priority])}>{ticket.priority}</Badge>
                </TableCell>
                <TableCell>
                  <Badge className={cn("text-xs", statusColor[ticket.status])}>{ticket.status}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <FaUser className="text-xs text-muted-foreground/60" />
                    {ticket.assignee?.name || <span className="text-muted-foreground/60 italic">Unassigned</span>}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <FaCalendar className="text-xs text-muted-foreground/60" />
                    {ticket.dueDate ? new Date(ticket.dueDate).toLocaleDateString() : "-"}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex justify-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(ticket)}
                      className="h-8 w-8 text-warning hover:bg-warning/10 hover:text-warning"
                    >
                      <FaEdit className="text-xs" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete(ticket._id)}
                      className="h-8 w-8 text-danger hover:bg-danger/10 hover:text-danger"
                    >
                      <FaTrash className="text-xs" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export default TicketList;
