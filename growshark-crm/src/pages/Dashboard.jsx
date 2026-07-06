import { useEffect, useState, useMemo } from "react";
import MainLayout from "../layout/MainLayout";
import Header from "../components/Header";
import StatsCard from "../components/StatsCard";
import RecentProjects from "../components/dashboard/RecentProjects";
import Notifications from "../components/dashboard/Notifications";
import UpcomingDeadlines from "../components/dashboard/UpcomingDeadlines";
import { getLeads } from "../api/leadApi";
import { getTickets } from "../api/ticketApi";
import { getProjects } from "../api/projectApi";
import {
  XAxis, YAxis, Tooltip, CartesianGrid,
  ResponsiveContainer, Legend, AreaChart, Area,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Separator } from "../components/ui/separator";

const CATEGORY_COLORS = {
  Website: "#06B6D4",
  Software: "#F97316",
  SEO: "#14B8A6",
  Marketing: "#EC4899",
};

function useLocalStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

function buildMonthlyData(leads, projects) {
  const now = new Date();
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      label: d.toLocaleString("en-US", { month: "short", year: "2-digit" }),
    });
  }

  const countByMonth = (items, dateField) => {
    const map = {};
    months.forEach((m) => (map[m.key] = 0));
    items.forEach((item) => {
      const raw = item[dateField] || item.createdAt || item.created_at || "";
      if (!raw) return;
      const d = new Date(raw);
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (k in map) map[k]++;
    });
    return map;
  };

  const leadCounts = countByMonth(leads, "createdAt");
  const projectCounts = countByMonth(projects, "createdAt");

  return months.map((m) => ({
    name: m.label,
    Leads: leadCounts[m.key] || 0,
    Projects: projectCounts[m.key] || 0,
  }));
}

function compileAllProjects(allLeads, backendProjects, website, software, seo, marketing) {
  const convertedLeads = allLeads
    .filter((l) => l.status === "Converted")
    .map((l) => ({
      _id: l._id,
      client: l.contact || l.clientName || "Unknown",
      project: l.serviceType || l.service || l.projectType || "Project",
      serviceType: l.serviceType || l.service || l.projectType || "-",
      budget: l.convertedBudget || l.budget || 0,
      deadline: l.convertedDeadline || l.deadline || null,
      status: l.projectStatus || "In Progress",
      source: "lead",
      createdAt: l.convertedAt || l.updatedAt || l.createdAt,
    }));

  const mappedBackend = backendProjects.map((p) => ({
    _id: p._id,
    client: p.clientName || p.client || "Unknown",
    project: p.projectName || p.project || "Project",
    serviceType: p.type || "-",
    budget: p.budget || 0,
    deadline: p.deadline || null,
    status: p.status || "Pending",
    source: "backend",
    createdAt: p.createdAt,
  }));

  const localProjects = [];
  const STORAGE_KEYS = { Website: website, Software: software, SEO: seo, Marketing: marketing };
  Object.entries(STORAGE_KEYS).forEach(([service, list]) => {
    list.forEach((p) => {
      localProjects.push({
        _id: `svc-${service}-${p.id}`,
        client: p.client || "Unknown",
        project: p.project || "Project",
        serviceType: service,
        budget: Number(p.budget) || 0,
        deadline: p.deadline || null,
        status: p.status || "Thinking",
        source: "service",
        createdAt: p.createdAt || new Date(0).toISOString(),
      });
    });
  });

  return [...convertedLeads, ...mappedBackend, ...localProjects];
}

function Dashboard() {
  const [leads, setLeads] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [projects, setProjects] = useState([]);

  const website = useLocalStorage("website_projects");
  const software = useLocalStorage("software_projects");
  const seo = useLocalStorage("seo_projects");
  const marketing = useLocalStorage("marketing_projects");
  const meetings = useLocalStorage("crm_meetings");
  const payments = useLocalStorage("crm_payments");
  const communications = useLocalStorage("crm_communications");

  const websiteProjects = useMemo(() => projects.filter(p => p.serviceType?.toLowerCase() === "website"), [projects]);
  const softwareProjects = useMemo(() => projects.filter(p => p.serviceType?.toLowerCase() === "software"), [projects]);
  const seoProjects = useMemo(() => projects.filter(p => p.serviceType?.toLowerCase() === "seo"), [projects]);
  const marketingProjects = useMemo(() => projects.filter(p => p.serviceType?.toLowerCase() === "marketing"), [projects]);

  const categories = useMemo(
    () => [
      { name: "Website", items: websiteProjects, color: CATEGORY_COLORS.Website },
      { name: "Software", items: softwareProjects, color: CATEGORY_COLORS.Software },
      { name: "SEO", items: seoProjects, color: CATEGORY_COLORS.SEO },
      { name: "Marketing", items: marketingProjects, color: CATEGORY_COLORS.Marketing },
    ],
    [websiteProjects, softwareProjects, seoProjects, marketingProjects]
  );

  const monthlyData = useMemo(
    () => buildMonthlyData(leads, projects),
    [leads, projects]
  );

  useEffect(() => {
    Promise.allSettled([getLeads(), getTickets(), getProjects()])
      .then(([leadsRes, ticketsRes, projectsRes]) => {
        const leadsData = leadsRes.status === "fulfilled" ? (leadsRes.value.data.leads || []) : [];
        const ticketsData = ticketsRes.status === "fulfilled" ? (ticketsRes.value.data.tickets || []) : [];
        const projectsData = projectsRes.status === "fulfilled" ? (projectsRes.value.data.projects || []) : [];

        setLeads(leadsData);
        setTickets(ticketsData);

        const compiled = compileAllProjects(leadsData, projectsData, website, software, seo, marketing);
        setProjects(compiled);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <MainLayout>
      <Header />

      <div className="mt-6">
        <Separator className="my-6" />

        <div>
          <h2 className="text-lg font-bold text-foreground mb-4">
            Production Overview
          </h2>
        <div className="grid grid-cols-1 min-[340px]:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          <StatsCard title="Total Leads" value={leads.length} color="#3B82F6" />
          <StatsCard title="Total Projects" value={projects.length} color="#22C55E" />
          <StatsCard title="Meetings" value={meetings.length} color="#8B5CF6" />
          <StatsCard title="Payments" value={payments.length} color="#10B981" />
          <StatsCard title="Communications" value={communications.length} color="#6366F1" />
          <StatsCard title="Tickets" value={tickets.length} color="#EF4444" />
          <StatsCard title="Website" value={websiteProjects.length} color="#06B6D4" />
          <StatsCard title="Software" value={softwareProjects.length} color="#F97316" />
          <StatsCard title="SEO" value={seoProjects.length} color="#14B8A6" />
          <StatsCard title="Marketing" value={marketingProjects.length} color="#EC4899" />
        </div>
      </div>

      <Separator className="my-6" />

      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="text-base font-bold text-foreground">
            Category Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((cat) => {
              const pct = projects.length
                ? Math.round((cat.items.length / projects.length) * 100)
                : 0;
              return (
                <div
                  key={cat.name}
                  className="bg-surface-variant rounded-xl p-4"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-foreground">
                      {cat.name}
                    </span>
                    <Badge
                      variant="outline"
                      className="text-xs font-bold px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: `${cat.color}20`,
                        color: cat.color,
                        borderColor: `${cat.color}40`,
                      }}
                    >
                      {cat.items.length}
                    </Badge>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2.5 mb-1.5">
                    <div
                      className="h-2.5 rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: cat.color,
                      }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {pct}% of total projects
                  </p>
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex h-5 rounded-full overflow-hidden">
            {categories.map((cat) => {
              const pct = projects.length
                ? (cat.items.length / projects.length) * 100
                : 0;
              return (
                <div
                  key={cat.name}
                  className="h-full transition-all duration-500"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: cat.color,
                  }}
                />
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Separator className="my-6" />

      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="text-base font-bold text-foreground">
            Monthly Productivity Trend
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-full h-[250px] sm:h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="leadGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="projectGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22C55E" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                  axisLine={{ stroke: "#e2e8f0" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                  axisLine={{ stroke: "#e2e8f0" }}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "none",
                    borderRadius: "12px",
                    color: "#f1f5f9",
                    fontSize: 13,
                  }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="Leads"
                  stroke="#3B82F6"
                  fill="url(#leadGrad)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="Projects"
                  stroke="#22C55E"
                  fill="url(#projectGrad)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Separator className="my-6" />

      <div className="grid lg:grid-cols-2 gap-6">
        <RecentProjects projects={projects} />
        <Notifications />
      </div>

      <div className="mt-6">
        <UpcomingDeadlines />
      </div>
      </div>
    </MainLayout>
  );
}

export default Dashboard;
