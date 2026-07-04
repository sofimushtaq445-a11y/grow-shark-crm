import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../ui/table";
import { cn } from "../../lib/utils";

function MeetingTable({ meetings, onView, onEdit, onDelete, onConvert, alarms }) {
  const getStatusBadge = (status) => {
    switch (status) {
      case "Completed": return <Badge variant="success">Completed</Badge>;
      case "Cancelled": return <Badge className="bg-danger/10 text-danger">Cancelled</Badge>;
      case "Scheduled": return <Badge variant="info">Scheduled</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const isUpcoming = (meeting) => {
    if (meeting.status !== "Scheduled") return false;
    const dateStr = meeting.date || meeting.meetingDate;
    const timeStr = meeting.time || meeting.meetingTime;
    if (!dateStr || !timeStr) return false;
    const meetingTime = new Date(`${dateStr}T${timeStr}`);
    return meetingTime > new Date();
  };

  const getTimeUntil = (meeting) => {
    const dateStr = meeting.date || meeting.meetingDate;
    const timeStr = meeting.time || meeting.meetingTime;
    if (!dateStr || !timeStr) return null;
    const diff = new Date(`${dateStr}T${timeStr}`) - new Date();
    if (diff < 0) return null;
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m`;
    const hrs = Math.floor(mins / 60);
    const rem = mins % 60;
    if (hrs < 24) return `${hrs}h ${rem}m`;
    const days = Math.floor(hrs / 24);
    return `${days}d ${hrs % 24}h`;
  };

  return (
    <Card className="shadow-card border border-border rounded-xl overflow-hidden">
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 border-b border-border">
              {["Client", "Company", "Date", "Time", "Reminder", "Status", "Actions"].map((h) => (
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
            {meetings.length === 0 ? (
              <TableRow>
                <TableCell colSpan="7" className="text-center p-12 text-muted-foreground text-sm">
                  No meetings scheduled.
                </TableCell>
              </TableRow>
            ) : meetings.map((meeting) => {
              const upcoming = isUpcoming(meeting);
              const timeUntil = getTimeUntil(meeting);
              const alarmActive = alarms && alarms[meeting._id];
              return (
                <TableRow
                  key={meeting._id || meeting.id}
                  className={cn(
                    "hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors",
                    alarmActive && "bg-primary/5 dark:bg-primary/10"
                  )}
                >
                  <TableCell>
                    <span className="font-medium text-sm text-foreground">{meeting.client || meeting.clientName}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{meeting.company || "-"}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">
                      {meeting.date || (meeting.meetingDate ? new Date(meeting.meetingDate).toLocaleDateString() : "-")}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{meeting.time || meeting.meetingTime || "-"}</span>
                  </TableCell>
                  <TableCell>
                    {upcoming && timeUntil ? (
                      <div className="flex items-center gap-2">
                        {alarmActive && (
                          <span className="relative flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-success"></span>
                          </span>
                        )}
                        <span className={cn("text-xs font-semibold", alarmActive ? "text-success" : "text-muted-foreground")}>
                          {alarmActive ? "🔔 Set" : `⏱ ${timeUntil}`}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>{getStatusBadge(meeting.status)}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap justify-center gap-1.5">
                      <Button variant="ghost" size="sm" onClick={() => onView(meeting)} className="h-7 px-2.5 text-xs text-primary hover:bg-primary/10">View</Button>
                      <Button variant="ghost" size="sm" onClick={() => onEdit(meeting)} className="h-7 px-2.5 text-xs text-warning hover:bg-warning/10">Edit</Button>
                      <Button variant="ghost" size="sm" onClick={() => onConvert(meeting)} className="h-7 px-2.5 text-xs text-success hover:bg-success/10">Convert</Button>
                      <Button variant="ghost" size="sm" onClick={() => onDelete(meeting._id || meeting.id)} className="h-7 px-2.5 text-xs text-danger hover:bg-danger/10">Delete</Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export default MeetingTable;
