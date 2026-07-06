function RecentProjects({ projects = [] }) {
  let all = [];
  if (projects && projects.length > 0) {
    all = projects.map(p => ({
      client: p.client,
      project: p.project,
      service: p.serviceType,
      status: p.status,
      createdAt: p.createdAt
    }));
  } else {
    const website = JSON.parse(localStorage.getItem("website_projects")) || [];
    const software = JSON.parse(localStorage.getItem("software_projects")) || [];
    const seo = JSON.parse(localStorage.getItem("seo_projects")) || [];
    const marketing = JSON.parse(localStorage.getItem("marketing_projects")) || [];
    all = [
      ...website.map((p) => ({ ...p, service: "Website", createdAt: p.createdAt || new Date(0).toISOString() })),
      ...software.map((p) => ({ ...p, service: "Software", createdAt: p.createdAt || new Date(0).toISOString() })),
      ...seo.map((p) => ({ ...p, service: "SEO", createdAt: p.createdAt || new Date(0).toISOString() })),
      ...marketing.map((p) => ({ ...p, service: "Marketing", createdAt: p.createdAt || new Date(0).toISOString() }))
    ];
  }

  const recent = [...all]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 8);

  const statusColor = (s) => {
    switch (s?.toLowerCase()) {
      case "completed":
        return "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800";
      case "in progress":
        return "bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800";
      default:
        return "bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800";
    }
  };

  return (
    <div className="bg-card rounded-xl shadow-card border border-border">
      <div className="p-5 border-b border-border">
        <h2 className="text-base font-semibold text-card-foreground">Recent Projects</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-surface-variant sticky top-0">
            <tr className="border-b border-border">
              <th className="p-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Client</th>
              <th className="p-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Project</th>
              <th className="p-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden sm:table-cell">Service</th>
              <th className="p-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody>
            {recent.length === 0 ? (
              <tr>
                <td colSpan="4" className="text-center p-8 text-muted-foreground text-sm">
                  No recent projects.
                </td>
              </tr>
            ) : (
              recent.map((item, i) => (
                <tr key={`${item.service}-${item.id || i}`} className="border-b border-border/50 hover:bg-surface-variant transition-colors">
                  <td className="p-3 text-sm font-medium text-card-foreground">{item.client}</td>
                  <td className="p-3 text-sm text-muted-foreground">{item.project}</td>
                  <td className="p-3 text-sm text-muted-foreground hidden sm:table-cell">{item.service}</td>
                  <td className="p-3">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${statusColor(item.status)}`}>
                      {item.status || "Pending"}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default RecentProjects;
