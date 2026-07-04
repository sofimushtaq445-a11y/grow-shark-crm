import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { getNotifications, markAllAsRead, markOneAsRead } from "../api/notificationApi";
import { FaBell, FaCheck, FaArrowRight } from "react-icons/fa";

function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const fetchNotifications = useCallback(async () => {
    try { const { data } = await getNotifications(); setNotifications(data.notifications || []); setUnread(data.unread || 0); } catch (e) {}
  }, []);

  useEffect(() => { fetchNotifications(); const i = setInterval(fetchNotifications, 15000); return () => clearInterval(i); }, [fetchNotifications]);
  useEffect(() => { const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }; document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h); }, []);

  const handleMarkAllRead = async () => { try { await markAllAsRead(); setNotifications((p) => p.map((n) => ({ ...n, readBy: ["current"] }))); setUnread(0); } catch (e) {} };
  const handleMarkOneRead = async (id) => { try { await markOneAsRead(id); setNotifications((p) => p.map((n) => n._id === id ? { ...n, readBy: ["current"] } : n)); setUnread((p) => Math.max(p - 1, 0)); } catch (e) {} };

  const typeIcons = { lead: "👥", project: "📋", meeting: "📅", ticket: "🎫", general: "🔔" };
  const typeColors = { lead: "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800", project: "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800", meeting: "bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-800", ticket: "bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 border border-orange-200 dark:border-orange-800", general: "bg-surface-variant text-muted-foreground border border-border" };

  const formatTime = (dateStr) => { const d = new Date(dateStr); const diff = Date.now() - d; const m = Math.floor(diff / 60000); const h = Math.floor(diff / 3600000); const dy = Math.floor(diff / 86400000); if (m < 1) return "Just now"; if (m < 60) return `${m}m ago`; if (h < 24) return `${h}h ago`; if (dy < 7) return `${dy}d ago`; return d.toLocaleDateString(); };

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} className="relative w-9 h-9 rounded-lg bg-surface-variant border border-border flex items-center justify-center text-muted-foreground hover:text-card-foreground hover:bg-surface transition-all">
        <FaBell className="text-xs" />
        {unread > 0 && <span className="absolute -top-1 -right-1 bg-danger text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">{unread > 9 ? "9+" : unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 top-11 w-[380px] bg-card rounded-xl shadow-elevation-3 border border-border z-50 overflow-hidden">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm text-card-foreground">Notifications</h3>
              {unread > 0 && <span className="bg-danger text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{unread}</span>}
            </div>
            {unread > 0 && <button onClick={handleMarkAllRead} className="text-xs text-primary font-medium hover:underline flex items-center gap-1"><FaCheck className="text-[9px]" /> Mark all read</button>}
          </div>
          <div className="max-h-[400px] overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-10 text-center"><FaBell className="text-2xl text-muted-foreground/30 mx-auto mb-2" /><p className="text-muted-foreground text-sm">No notifications.</p></div>
            ) : notifications.map((n) => {
              const isRead = (n.readBy || []).length > 0;
              return (
                <div key={n._id} onClick={() => !isRead && handleMarkOneRead(n._id)} className={`px-4 py-3 border-b border-border/50 transition-all cursor-pointer hover:bg-surface-variant ${!isRead ? "bg-primary/5 border-l-[3px] border-l-primary" : "border-l-[3px] border-l-transparent"}`}>
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0 ${typeColors[n.type] || typeColors.general}`}>{typeIcons[n.type] || "🔔"}</div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs leading-snug ${!isRead ? "font-semibold text-card-foreground" : "text-muted-foreground"}`}>{n.message}</p>
                      <div className="flex items-center gap-2 mt-1"><span className="text-[10px] text-muted-foreground">{n.fromUser?.name || "System"}</span><span className="text-muted-foreground/30">·</span><span className="text-[10px] text-muted-foreground">{formatTime(n.createdAt)}</span></div>
                    </div>
                    {!isRead && <button onClick={(e) => { e.stopPropagation(); handleMarkOneRead(n._id); }} className="w-5 h-5 rounded bg-primary/10 text-primary flex items-center justify-center hover:bg-primary/20 transition-all shrink-0"><FaCheck className="text-[7px]" /></button>}
                  </div>
                </div>
              );
            })}
          </div>
          {notifications.length > 0 && <div className="p-3 border-t border-border"><Link to="/notifications-page" onClick={() => setOpen(false)} className="flex items-center justify-center gap-2 text-sm text-primary font-medium hover:underline">See All <FaArrowRight className="text-[10px]" /></Link></div>}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
