import { FaExclamationTriangle, FaCalendarCheck } from "react-icons/fa";

function UpcomingDeadlines() {
  const website = JSON.parse(localStorage.getItem("website_projects")) || [];
  const software = JSON.parse(localStorage.getItem("software_projects")) || [];
  const seo = JSON.parse(localStorage.getItem("seo_projects")) || [];
  const marketing = JSON.parse(localStorage.getItem("marketing_projects")) || [];
  const all = [...website, ...software, ...seo, ...marketing];
  const today = new Date();
  const deadlines = all.filter((p) => p.deadline).map((p) => ({ id: p.id, project: p.project, client: p.client, daysLeft: Math.ceil((new Date(p.deadline) - today) / 86400000) })).filter((i) => i.daysLeft >= 0).sort((a, b) => a.daysLeft - b.daysLeft).slice(0, 8);

  return (
    <div className="bg-card rounded-xl shadow-card border border-border">
      <div className="p-5 border-b border-border"><h2 className="text-base font-semibold text-card-foreground">Upcoming Deadlines</h2></div>
      {deadlines.length === 0 ? <div className="p-8 text-center text-muted-foreground text-sm"><FaCalendarCheck className="text-2xl mx-auto mb-2 text-muted-foreground/30" />No upcoming deadlines.</div> : (
        <div className="divide-y divide-border">
          {deadlines.map((item, i) => (
            <div key={`${item.id || i}`} className="flex justify-between items-center px-5 py-3 hover:bg-surface-variant transition-colors">
              <div className="min-w-0"><h3 className="font-medium text-sm text-card-foreground truncate">{item.project}</h3><p className="text-xs text-muted-foreground">{item.client}</p></div>
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${item.daysLeft <= 3 ? "bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800" : item.daysLeft <= 7 ? "bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800" : "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800"}`}>
                {item.daysLeft <= 3 && <FaExclamationTriangle className="text-[10px]" />}{item.daysLeft}d
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default UpcomingDeadlines;
