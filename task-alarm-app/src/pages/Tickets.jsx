import { useEffect, useState, useCallback } from "react";
import { useLocation } from "react-router-dom";
import MainLayout from "../layout/MainLayout";
import KanbanBoard from "../components/tickets/KanbanBoard";
import TicketList from "../components/tickets/TicketList";
import TicketForm from "../components/tickets/TicketForm";
import TicketDetails from "../components/tickets/TicketDetails";
import { getTickets, getTicketById, createTicket, updateTicket, deleteTicket, getTicketStats } from "../api/ticketApi";
import { FaColumns, FaList, FaPlus } from "react-icons/fa";

function Tickets() {
  const location = useLocation();
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState(null);
  const [view, setView] = useState("kanban");
  const [showForm, setShowForm] = useState(false);
  const [editingTicket, setEditingTicket] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterPriority, setFilterPriority] = useState("");
  const [filterType, setFilterType] = useState("");

  useEffect(() => { fetchStats(); }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const action = params.get("action");
    if (action === "create-ticket") {
      setEditingTicket(null);
      setShowForm(true);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [location.search]);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterStatus) params.status = filterStatus;
      if (filterPriority) params.priority = filterPriority;
      if (filterType) params.type = filterType;
      if (search) params.search = search;
      const { data } = await getTickets(params);
      setTickets(data.tickets || []);
    } catch (error) {
      console.error("Failed to fetch tickets:", error);
    } finally {
      setLoading(false);
    }
  }, [filterStatus, filterPriority, filterType, search]);

  const fetchStats = async () => {
    try {
      const { data } = await getTicketStats();
      setStats(data);
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    }
  };

  useEffect(() => { fetchTickets(); }, [fetchTickets]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchTickets();
  };

  const handleViewTicket = async (ticket) => {
    try {
      const { data } = await getTicketById(ticket._id);
      setSelectedTicket(data.ticket);
    } catch (error) {
      setSelectedTicket(ticket);
    }
  };

  const handleSave = async (ticketData) => {
    try {
      if (editingTicket) {
        await updateTicket(editingTicket._id, ticketData);
      } else {
        await createTicket(ticketData);
      }
      fetchTickets();
      fetchStats();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to save ticket");
    }
    setEditingTicket(null);
    setShowForm(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this ticket?")) return;
    try {
      await deleteTicket(id);
      fetchTickets();
      fetchStats();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete ticket");
    }
  };

  const statCards = stats ? [
    { label: "Total", value: stats.total, color: "bg-slate-600" },
    ...(stats.byStatus || []).map((s) => ({
      label: s._id,
      value: s.count,
      color: s._id === "To Do" ? "bg-slate-500" : s._id === "In Progress" ? "bg-blue-600" : s._id === "In Review" ? "bg-yellow-500" : "bg-green-600",
    })),
  ] : [];

  return (
    <MainLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Tickets</h1>
          <p className="text-muted-foreground mt-1 text-sm">Manage tasks and issues with Kanban or List view.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-surface-variant rounded-xl p-1">
            <button onClick={() => setView("kanban")} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${view === "kanban" ? "bg-card shadow text-blue-600 dark:text-blue-400" : "text-muted-foreground"}`}>
              <FaColumns /> Kanban
            </button>
            <button onClick={() => setView("list")} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${view === "list" ? "bg-card shadow text-blue-600 dark:text-blue-400" : "text-muted-foreground"}`}>
              <FaList /> List
            </button>
          </div>
          <button onClick={() => { setEditingTicket(null); setShowForm(true); }} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl shadow-lg transition-all text-sm flex items-center gap-2">
            <FaPlus /> New Ticket
          </button>
        </div>
      </div>

      {statCards.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
          {statCards.map((card) => (
            <div key={card.label} className={`${card.color} text-white rounded-xl p-3 shadow-sm`}>
              <p className="text-xs opacity-90">{card.label}</p>
              <p className="text-xl font-bold mt-1">{card.value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="bg-card rounded-xl shadow-sm border border-border p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <form onSubmit={handleSearch} className="flex-1">
            <input type="text" placeholder="Search tickets..." value={search} onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-border bg-transparent dark:text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" />
          </form>
          <div className="flex gap-2 flex-wrap">
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="border border-border bg-transparent dark:text-white rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-blue-500 transition-all">
              <option value="">All Status</option>
              <option>To Do</option><option>In Progress</option><option>In Review</option><option>Done</option>
            </select>
            <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="border border-border bg-transparent dark:text-white rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-blue-500 transition-all">
              <option value="">All Priority</option>
              <option>Low</option><option>Medium</option><option>High</option><option>Critical</option>
            </select>
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="border border-border bg-transparent dark:text-white rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-blue-500 transition-all">
              <option value="">All Types</option>
              <option>Bug</option><option>Feature</option><option>Task</option><option>Improvement</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-muted-foreground">Loading tickets...</div>
      ) : view === "kanban" ? (
        <KanbanBoard tickets={tickets} onView={handleViewTicket} onRefresh={fetchTickets} />
      ) : (
        <TicketList tickets={tickets} onView={handleViewTicket}
          onEdit={(t) => { setEditingTicket(t); setShowForm(true); }} onDelete={handleDelete} />
      )}

      {showForm && (
        <TicketForm ticket={editingTicket} onSave={handleSave}
          onClose={() => { setShowForm(false); setEditingTicket(null); }} />
      )}

      {selectedTicket && (
        <TicketDetails ticket={selectedTicket} onClose={() => setSelectedTicket(null)}
          onEdit={(t) => { setSelectedTicket(null); setEditingTicket(t); setShowForm(true); }} />
      )}
    </MainLayout>
  );
}

export default Tickets;
