import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";

function MeetingDetails({ meeting, onClose }) {
  if (!meeting) return null;

  const reminderLabels = { "1": "1 Min", "5": "5 Min", "10": "10 Min", "15": "15 Min", "20": "20 Min", "30": "30 Min", "60": "1 Hour", "120": "2 Hours", "1440": "1 Day" };

  const fields = [
    ["Client", meeting.client || meeting.clientName],
    ["Company", meeting.company || "-"],
    ["Phone", meeting.phone || "-"],
    ["Email", meeting.email || "-"],
    ["Date", meeting.date || (meeting.meetingDate ? new Date(meeting.meetingDate).toLocaleDateString() : "-")],
    ["Time", meeting.time || meeting.meetingTime || "-"],
    ["Type", meeting.type || meeting.meetingType],
    ["Status", meeting.status],
    ["Reminder", meeting.reminder ? `${reminderLabels[meeting.reminder] || meeting.reminder + " Min"} before` : "None"],
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
      <Card className="w-full max-w-2xl shadow-card border border-border rounded-xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-xl font-bold text-foreground">Meeting Details</CardTitle>
          <Button variant="outline" size="sm" onClick={onClose} className="border-border">
            Close
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {fields.map(([label, value]) => (
              <div key={label} className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground font-medium text-sm">{label}</span>
                <span className="font-semibold text-foreground text-sm">{value}</span>
              </div>
            ))}
          </div>
          <div className="mt-6">
            <h3 className="font-bold mb-2 text-sm text-foreground">Meeting Notes</h3>
            <div className="bg-muted rounded-xl p-4 text-sm text-foreground whitespace-pre-wrap">
              {meeting.notes || "No notes available."}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default MeetingDetails;
