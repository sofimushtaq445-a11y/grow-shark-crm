import { useEffect, useState, useCallback } from "react";
import MainLayout from "../layout/MainLayout";
import { getNotifications, markAllAsRead, markOneAsRead, deleteNotification } from "../api/notificationApi";
import { FaBell, FaCheck, FaSearch, FaTrash, FaCheckDouble } from "react-icons/fa";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { cn } from "../lib/utils";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterRead, setFilterRead] = useState("all");

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getNotifications();
      setNotifications(data.notifications || []);
      setUnread(data.unread || 0);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  const handleMarkAllRead = async () => {
    try {
      await markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, readBy: ["current"] })));
      setUnread(0);
    } catch (error) {}
  };

  const handleMarkOneRead = async (id) => {
    try {
      await markOneAsRead(id);
      setNotifications((prev) => prev.map((n) => n._id === id ? { ...n, readBy: ["current"] } : n));
      setUnread((prev) => Math.max(prev - 1, 0));
    } catch (error) {}
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this notification?")) return;
    try {
      await deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
    } catch (error) {}
  };

  const filtered = notifications.filter((n) => {
    const matchSearch = !search || (n.message || "").toLowerCase().includes(search.toLowerCase()) || (n.fromUser?.name || "").toLowerCase().includes(search.toLowerCase());
    const matchType = !filterType || n.type === filterType;
    const isRead = (n.readBy || []).length > 0;
    const matchRead = filterRead === "all" || (filterRead === "unread" && !isRead) || (filterRead === "read" && isRead);
    return matchSearch && matchType && matchRead;
  });

  const typeIcons = { lead: "👥", project: "📋", meeting: "📅", ticket: "🎫", general: "🔔" };
  const typeColors = {
    lead: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    project: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    meeting: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    ticket: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
    general: "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300",
  };

  const formatTime = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  return (
    <MainLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Notifications</h1>
          <p className="text-muted-foreground mt-1 text-sm">View all notifications and stay updated.</p>
        </div>
        <div className="flex gap-2">
          {unread > 0 && (
            <Button onClick={handleMarkAllRead} className="shadow-lg flex items-center gap-2">
              <FaCheckDouble /> Mark All Read ({unread})
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Total", value: notifications.length, color: "bg-slate-600" },
          { label: "Unread", value: unread, color: "bg-blue-600" },
          { label: "Leads", value: notifications.filter((n) => n.type === "lead").length, color: "bg-indigo-500" },
          { label: "Projects", value: notifications.filter((n) => n.type === "project").length, color: "bg-emerald-600" },
        ].map((card) => (
          <div key={card.label} className={cn("text-white rounded-xl p-4 shadow-sm", card.color)}>
            <p className="text-xs opacity-90">{card.label}</p>
            <p className="text-2xl font-bold mt-1">{card.value}</p>
          </div>
        ))}
      </div>

      <Card className="p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm" />
            <Input type="text" placeholder="Search notifications..." value={search} onChange={(e) => setSearch(e.target.value)}
              className="pl-10" />
          </div>
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)}
            className="border border-border bg-transparent dark:text-white rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-blue-500 transition-all">
            <option value="">All Types</option>
            <option value="lead">Lead</option>
            <option value="project">Project</option>
            <option value="meeting">Meeting</option>
            <option value="ticket">Ticket</option>
            <option value="general">General</option>
          </select>
          <select value={filterRead} onChange={(e) => setFilterRead(e.target.value)}
            className="border border-border bg-transparent dark:text-white rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-blue-500 transition-all">
            <option value="all">All</option>
            <option value="unread">Unread</option>
            <option value="read">Read</option>
          </select>
        </div>
      </Card>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading notifications...</div>
      ) : filtered.length === 0 ? (
        <Card className="text-center py-16">
          <FaBell className="text-4xl text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground text-sm">No notifications found.</p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          {filtered.map((n) => {
            const isRead = (n.readBy || []).length > 0;
            return (
              <div key={n._id}
                onClick={() => !isRead && handleMarkOneRead(n._id)}
                  className={cn(
                    "flex items-start gap-4 p-5 border-b border-border transition-all cursor-pointer hover:bg-surface-variant",
                    !isRead ? "bg-blue-50/60 dark:bg-blue-900/10 border-l-[3px] border-l-blue-500" : "border-l-[3px] border-l-transparent"
                  )}>
                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0", typeColors[n.type] || typeColors.general)}>
                  {typeIcons[n.type] || "🔔"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cn("text-sm leading-relaxed", !isRead ? "font-semibold text-foreground" : "text-muted-foreground")}>
                    {n.message}
                  </p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-xs font-medium text-muted-foreground">{n.fromUser?.name || "System"}</span>
                    <span className="text-muted-foreground">•</span>
                    <span className="text-xs text-muted-foreground">{formatTime(n.createdAt)}</span>
                    <span className="text-muted-foreground">•</span>
                    <Badge className={cn("text-[10px] font-semibold rounded-full", typeColors[n.type])}>
                      {(n.type || "general").charAt(0).toUpperCase() + (n.type || "general").slice(1)}
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {!isRead && (
                    <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); handleMarkOneRead(n._id); }}
                      className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center hover:bg-blue-200 p-0" title="Mark as read">
                      <FaCheck className="text-xs" />
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); handleDelete(n._id); }}
                    className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-500 flex items-center justify-center hover:bg-red-100 dark:hover:bg-red-900/40 p-0" title="Delete">
                    <FaTrash className="text-xs" />
                  </Button>
                </div>
              </div>
            );
          })}
        </Card>
      )}
    </MainLayout>
  );
}

export default Notifications;
