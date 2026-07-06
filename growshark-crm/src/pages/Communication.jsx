import { useEffect, useState } from "react";
import MainLayout from "../layout/MainLayout";
import { FaPhone, FaEnvelope, FaComments, FaSms, FaCalendarCheck } from "react-icons/fa";
import { getLeads } from "../api/leadApi";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Textarea } from "../components/ui/textarea";
import { cn } from "../lib/utils";
import logo from "../assets/logo.png";

function Communication() {
  const [communications, setCommunications] = useState(() => {
    const saved = localStorage.getItem("crm_communications");
    return saved ? JSON.parse(saved) : [];
  });
  const [leadLogs, setLeadLogs] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCommunication, setEditingCommunication] = useState(null);
  const [search, setSearch] = useState("");
  const [formData, setFormData] = useState({ client: "", type: "Call", date: "", notes: "" });

  useEffect(() => {
    getLeads().then((res) => {
      const leads = res.data || res;
      const extracted = [];
      (Array.isArray(leads) ? leads : []).forEach((lead) => {
        if (Array.isArray(lead.communicationLogs)) {
          lead.communicationLogs.forEach((log, i) => {
            extracted.push({
              id: `lead-${lead._id || lead.id}-${i}`,
              client: lead.company || lead.name || "Unknown",
              type: log.type || "Call",
              date: log.date || "",
              notes: log.notes || "",
              source: "lead",
            });
          });
        }
      });
      setLeadLogs(extracted);
    }).catch(() => {});
  }, []);

  useEffect(() => { localStorage.setItem("crm_communications", JSON.stringify(communications)); }, [communications]);
  useEffect(() => { setFormData(editingCommunication || { client: "", type: "Call", date: "", notes: "" }); }, [editingCommunication]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSave = () => {
    if (!formData.client || !formData.date) { alert("Please fill all required fields."); return; }
    if (editingCommunication && !String(editingCommunication.id).startsWith("lead-")) {
      setCommunications((prev) => prev.map((item) => item.id === editingCommunication.id ? { ...formData, id: editingCommunication.id } : item));
    } else {
      setCommunications((prev) => [...prev, { id: Date.now(), ...formData }]);
    }
    setEditingCommunication(null); setFormData({ client: "", type: "Call", date: "", notes: "" }); setIsModalOpen(false);
  };

  const handleDelete = (id) => {
    if (!window.confirm("Delete this communication?")) return;
    setCommunications((prev) => prev.filter((item) => item.id !== id));
  };

  const merged = [
    ...leadLogs.sort((a, b) => (b.date || "").localeCompare(a.date || "")),
    ...communications.sort((a, b) => (b.date || "").localeCompare(a.date || "")),
  ];

  const filteredCommunications = merged.filter((item) =>
    item.client.toLowerCase().includes(search.toLowerCase()) || item.type.toLowerCase().includes(search.toLowerCase())
  );

  const typeIcons = { Call: <FaPhone className="text-green-500" />, Email: <FaEnvelope className="text-blue-500" />, WhatsApp: <FaComments className="text-emerald-500" />, SMS: <FaSms className="text-purple-500" />, Meeting: <FaCalendarCheck className="text-orange-500" /> };

  return (
    <MainLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Communication</h1>
          <p className="text-muted-foreground mt-1 text-sm">Track calls, emails and client conversations.</p>
        </div>
        <Button onClick={() => { setEditingCommunication(null); setIsModalOpen(true); }} className="shadow-lg whitespace-nowrap">+ Add Communication</Button>
      </div>

      <Card className="p-4 mb-6">
        <Input type="text" placeholder="Search Client or Type..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-surface-variant">
              <TableRow>
                {["Client", "Type", "Date", "Notes", "Actions"].map(h => (
                  <TableHead key={h} className={cn("p-4 text-left text-xs font-semibold text-muted-foreground", h === "Actions" && "text-center")}>{h}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCommunications.length === 0 ? (
                <TableRow><TableCell colSpan="5" className="text-center p-12 text-muted-foreground text-sm">No communication history found.</TableCell></TableRow>
              ) : filteredCommunications.map((item, index) => (
                <TableRow key={`${item.id}-${index}`}>
                  <TableCell className="p-4 font-medium text-sm text-foreground">
                    {item.client}
                    {item.source === "lead" && (
                      <Badge className="ml-2 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-[10px] font-semibold px-2 py-0.5 rounded-full">From Lead</Badge>
                    )}
                  </TableCell>
                  <TableCell className="p-4"><div className="flex items-center gap-2 text-sm">{typeIcons[item.type]} {item.type}</div></TableCell>
                  <TableCell className="p-4 text-sm text-muted-foreground">{item.date}</TableCell>
                  <TableCell className="p-4 text-sm text-muted-foreground max-w-[200px] truncate">{item.notes}</TableCell>
                  <TableCell className="p-4"><div className="flex justify-center gap-2">
                    {item.source !== "lead" && (
                      <>
                        <Button variant="ghost" size="sm" onClick={() => { setEditingCommunication(item); setIsModalOpen(true); }} className="bg-yellow-50 hover:bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 px-3 py-1.5 text-xs font-medium">Edit</Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(item.id)} className="bg-red-50 hover:bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 px-3 py-1.5 text-xs font-medium">Delete</Button>
                      </>
                    )}
                  </div></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg shadow-2xl p-6">
            {/* Header Block with Logo & Branding */}
            <div className="flex items-center gap-3 pb-4 border-b border-border mb-5">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-slate-800 flex items-center justify-center p-2 shadow-sm border border-blue-100 dark:border-slate-700">
                <img src={logo} alt="GrowSharks Logo" className="h-10 w-auto object-contain" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  {editingCommunication ? "Edit" : "Add"} Communication
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">GrowSharks client touchpoints</p>
              </div>
            </div>
            <div className="space-y-4">
              <Input name="client" placeholder="Client Name" value={formData.client} onChange={handleChange} />
              <select name="type" value={formData.type} onChange={handleChange} className="w-full border border-border bg-transparent dark:text-white p-3 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm">
                <option>Call</option><option>Email</option><option>WhatsApp</option><option>SMS</option><option>Meeting</option>
              </select>
              <Input type="date" name="date" value={formData.date} onChange={handleChange} />
              <Textarea name="notes" placeholder="Notes" value={formData.notes} onChange={handleChange} rows={3} />
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" onClick={() => { setIsModalOpen(false); setEditingCommunication(null); }}>Cancel</Button>
                <Button onClick={handleSave}>{editingCommunication ? "Update" : "Save"}</Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </MainLayout>
  );
}

export default Communication;
