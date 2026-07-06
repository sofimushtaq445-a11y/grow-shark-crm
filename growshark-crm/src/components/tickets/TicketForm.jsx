import { useState, useEffect } from "react";
import { getEmployees } from "../../api/employeeApi";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";

const emptyForm = {
  title: "",
  description: "",
  status: "To Do",
  priority: "Medium",
  type: "Task",
  assignee: "",
  dueDate: "",
  labels: "",
};

function TicketForm({ ticket, onSave, onClose }) {
  const [form, setForm] = useState(emptyForm);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    getEmployees().then(({ data }) => setUsers(data.employees || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (ticket) {
      setForm({
        title: ticket.title || "",
        description: ticket.description || "",
        status: ticket.status || "To Do",
        priority: ticket.priority || "Medium",
        type: ticket.type || "Task",
        assignee: ticket.assignee?._id || "",
        dueDate: ticket.dueDate ? new Date(ticket.dueDate).toISOString().split("T")[0] : "",
        labels: (ticket.labels || []).join(", "),
      });
    } else {
      setForm(emptyForm);
    }
  }, [ticket]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) { alert("Title is required."); return; }

    onSave({
      title: form.title.trim(),
      description: form.description.trim(),
      status: form.status,
      priority: form.priority,
      type: form.type,
      assignee: form.assignee || null,
      dueDate: form.dueDate || null,
      labels: form.labels ? form.labels.split(",").map((l) => l.trim()).filter(Boolean) : [],
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-lg shadow-card border border-border rounded-xl max-h-[90vh] flex flex-col overflow-hidden bg-card">
        <form onSubmit={handleSubmit} className="flex flex-col max-h-full">
          <CardHeader className="border-b border-border bg-card shrink-0 p-6 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-xl font-bold text-foreground">
              {ticket ? "Edit Ticket" : "Create Ticket"}
            </CardTitle>
            <button type="button" onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors p-1">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </CardHeader>
          
          <CardContent className="flex-1 overflow-y-auto p-6 space-y-4">
            <div>
              <Label className="mb-1.5 text-foreground">Title *</Label>
              <Input name="title" value={form.title} onChange={handleChange} placeholder="Ticket title" className="border-border bg-background h-11 text-base" required />
            </div>
            <div>
              <Label className="mb-1.5 text-foreground">Description</Label>
              <Textarea name="description" value={form.description} onChange={handleChange} rows={3} placeholder="Describe the task..." className="border-border bg-background text-base" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="mb-1.5 text-foreground">Status</Label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="flex h-11 w-full rounded-lg border border-border bg-background px-3 py-2 text-base text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all"
                >
                  <option>To Do</option>
                  <option>In Progress</option>
                  <option>In Review</option>
                  <option>Done</option>
                </select>
              </div>
              <div>
                <Label className="mb-1.5 text-foreground">Priority</Label>
                <select
                  name="priority"
                  value={form.priority}
                  onChange={handleChange}
                  className="flex h-11 w-full rounded-lg border border-border bg-background px-3 py-2 text-base text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all"
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                  <option>Critical</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="mb-1.5 text-foreground">Type</Label>
                <select
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                  className="flex h-11 w-full rounded-lg border border-border bg-background px-3 py-2 text-base text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all"
                >
                  <option>Bug</option>
                  <option>Feature</option>
                  <option>Task</option>
                  <option>Improvement</option>
                </select>
              </div>
              <div>
                <Label className="mb-1.5 text-foreground">Assignee</Label>
                <select
                  name="assignee"
                  value={form.assignee}
                  onChange={handleChange}
                  className="flex h-11 w-full rounded-lg border border-border bg-background px-3 py-2 text-base text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all"
                >
                  <option value="">Unassigned</option>
                  {users.map((u) => (
                    <option key={u._id} value={u._id}>{u.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <Label className="mb-1.5 text-foreground">Due Date</Label>
              <Input type="date" name="dueDate" value={form.dueDate} onChange={handleChange} className="border-border bg-background h-11 text-base" />
            </div>
            <div>
              <Label className="mb-1.5 text-foreground">Labels (comma separated)</Label>
              <Input name="labels" value={form.labels} onChange={handleChange} placeholder="e.g. frontend, urgent, v2" className="border-border bg-background h-11 text-base" />
            </div>
          </CardContent>

          <div className="flex justify-end gap-3 p-4 border-t border-border bg-card shrink-0">
            <Button type="button" variant="outline" onClick={onClose} className="border-border h-11 text-base px-5 font-semibold">
              Cancel
            </Button>
            <Button type="submit" variant="default" className="h-11 text-base px-5 font-semibold bg-primary hover:bg-primary/90 text-white">
              {ticket ? "Update Ticket" : "Create Ticket"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

export default TicketForm;
