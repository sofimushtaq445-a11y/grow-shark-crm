import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import logo from "../../assets/logo.png";

const REMINDER_OPTIONS = [
  { value: "1", label: "1 Min Before" },
  { value: "5", label: "5 Min Before" },
  { value: "10", label: "10 Min Before" },
  { value: "15", label: "15 Min Before" },
  { value: "20", label: "20 Min Before" },
  { value: "30", label: "30 Min Before" },
  { value: "60", label: "1 Hour Before" },
  { value: "120", label: "2 Hours Before" },
  { value: "1440", label: "1 Day Before" },
  { value: "custom", label: "Custom" },
];

const emptyForm = { client: "", company: "", phone: "", email: "", date: "", time: "", type: "Online", status: "Scheduled", reminder: "15", customReminder: "", notes: "" };

function MeetingForm({ meeting, onSave, onClose }) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (meeting) {
      const reminderVal = meeting.reminder || "15";
      const isCustom = !REMINDER_OPTIONS.some((o) => o.value === reminderVal);
      setForm({
        ...emptyForm, ...meeting,
        date: meeting.date || (meeting.meetingDate ? new Date(meeting.meetingDate).toISOString().split("T")[0] : ""),
        time: meeting.time || meeting.meetingTime || "",
        type: meeting.type || meeting.meetingType || "Online",
        reminder: isCustom ? "custom" : reminderVal,
        customReminder: isCustom ? reminderVal : "",
      });
    } else { setForm(emptyForm); }
  }, [meeting]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if ((!form.client && !form.clientName) || !form.company || !form.date || !form.time) { alert("Please fill all required fields."); return; }
    const reminderValue = form.reminder === "custom" ? (form.customReminder || "15") : form.reminder;
    onSave({ ...form, reminder: reminderValue, clientName: form.client || form.clientName, meetingDate: form.date, meetingTime: form.time, meetingType: form.type });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
      <Card className="w-full max-w-3xl shadow-card border border-border rounded-xl max-h-[90vh] flex flex-col overflow-hidden bg-card">
        <form onSubmit={handleSubmit} className="flex flex-col max-h-full">
          <CardHeader className="border-b border-border bg-card shrink-0 p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl overflow-hidden shadow-md border border-border bg-card p-1 flex-shrink-0">
                <img src={logo} alt="GrowSharks" className="w-full h-full object-cover rounded-lg" />
              </div>
              <div>
                <CardTitle className="text-xl font-bold text-foreground">
                  {meeting ? "Edit Meeting" : "Schedule New Meeting"}
                </CardTitle>
                <p className="text-xs text-muted-foreground">Set reminder to get notified before the meeting</p>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="flex-1 overflow-y-auto p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="mb-1.5 text-foreground">Client Name *</Label>
                <Input name="client" placeholder="Client Name" value={form.client} onChange={handleChange} className="border-border bg-background h-11 text-base" />
              </div>
              <div>
                <Label className="mb-1.5 text-foreground">Company *</Label>
                <Input name="company" placeholder="Company" value={form.company} onChange={handleChange} className="border-border bg-background h-11 text-base" />
              </div>
              <div>
                <Label className="mb-1.5 text-foreground">Phone</Label>
                <Input name="phone" placeholder="Phone" value={form.phone} onChange={handleChange} className="border-border bg-background h-11 text-base" />
              </div>
              <div>
                <Label className="mb-1.5 text-foreground">Email</Label>
                <Input type="email" name="email" placeholder="Email" value={form.email} onChange={handleChange} className="border-border bg-background h-11 text-base" />
              </div>
              <div>
                <Label className="mb-1.5 text-foreground">Date</Label>
                <Input type="date" name="date" value={form.date} onChange={handleChange} className="border-border bg-background h-11 text-base" />
              </div>
              <div>
                <Label className="mb-1.5 text-foreground">Time</Label>
                <Input type="time" name="time" value={form.time} onChange={handleChange} className="border-border bg-background h-11 text-base" />
              </div>
              <div>
                <Label className="mb-1.5 text-foreground">Type</Label>
                <select
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                  className="flex h-11 w-full rounded-lg border border-border bg-background px-3 py-2 text-base text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all"
                >
                  <option>Online</option>
                  <option>Offline</option>
                </select>
              </div>
              <div>
                <Label className="mb-1.5 text-foreground">Status</Label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="flex h-11 w-full rounded-lg border border-border bg-background px-3 py-2 text-base text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all"
                >
                  <option>Scheduled</option>
                  <option>Completed</option>
                  <option>Cancelled</option>
                </select>
              </div>
              <div>
                <Label className="mb-1.5 text-foreground">Reminder</Label>
                <select
                  name="reminder"
                  value={form.reminder}
                  onChange={handleChange}
                  className="flex h-11 w-full rounded-lg border border-border bg-background px-3 py-2 text-base text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all"
                >
                  {REMINDER_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
              {form.reminder === "custom" && (
                <div>
                  <Label className="mb-1.5 text-foreground">Custom Minutes Before</Label>
                  <Input type="number" name="customReminder" min="1" max="10080" value={form.customReminder} onChange={handleChange} placeholder="e.g. 45" className="border-border bg-background h-11 text-base" />
                </div>
              )}
              <div className="sm:col-span-2">
                <Label className="mb-1.5 text-foreground">Meeting Notes</Label>
                <Textarea name="notes" rows={3} placeholder="Meeting Notes..." value={form.notes} onChange={handleChange} className="border-border bg-background text-base" />
              </div>
            </div>
          </CardContent>

          <div className="flex justify-end gap-3 p-4 border-t border-border bg-card shrink-0">
            <Button type="button" variant="outline" onClick={onClose} className="border-border h-11 text-base px-5 font-semibold">
              Cancel
            </Button>
            <Button type="submit" variant="default" className="h-11 text-base px-5 font-semibold bg-primary hover:bg-primary/90 text-white">
              {meeting ? "Update Meeting" : "Save Meeting"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

export default MeetingForm;
