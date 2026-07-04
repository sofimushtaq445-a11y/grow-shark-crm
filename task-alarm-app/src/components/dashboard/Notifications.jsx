import { FaBell, FaMoneyBillWave, FaUserPlus } from "react-icons/fa";

function Notifications() {
  const leads = JSON.parse(localStorage.getItem("crm_leads")) || [];
  const payments = JSON.parse(localStorage.getItem("crm_payments")) || [];
  const meetings = JSON.parse(localStorage.getItem("crm_meetings")) || [];
  const items = [];
  if (leads.length > 0) { const l = leads[leads.length - 1]; items.push({ id: "lead", icon: <FaUserPlus className="text-primary" />, title: `New Lead: ${l.company || l.contact || "Unknown"}`, time: "Recently Added" }); }
  if (payments.length > 0) { const p = payments[payments.length - 1]; items.push({ id: "payment", icon: <FaMoneyBillWave className="text-success" />, title: `Payment from ${p.clientName || p.client}`, time: p.date || "Recent" }); }
  if (meetings.length > 0) { const m = meetings[meetings.length - 1]; items.push({ id: "meeting", icon: <FaBell className="text-warning" />, title: `Meeting with ${m.clientName || m.client}`, time: m.meetingDate || "Scheduled" }); }

  return (
    <div className="bg-card rounded-xl shadow-card border border-border">
      <div className="p-5 border-b border-border"><h2 className="text-base font-semibold text-card-foreground">Notifications</h2></div>
      {items.length === 0 ? <div className="p-8 text-center text-muted-foreground text-sm">No notifications.</div> : (
        <div className="divide-y divide-border">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-3 px-5 py-3 hover:bg-surface-variant transition-colors">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-surface-variant">{item.icon}</div>
              <div className="flex-1 min-w-0"><h3 className="font-medium text-sm text-card-foreground truncate">{item.title}</h3><p className="text-xs text-muted-foreground">{item.time}</p></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Notifications;
