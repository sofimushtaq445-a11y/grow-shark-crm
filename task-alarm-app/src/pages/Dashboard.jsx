import { useEffect, useState, useMemo } from "react";
import MainLayout from "../layout/MainLayout";
import Header from "../components/Header";
import StatsCard from "../components/StatsCard";
import RecentProjects from "../components/dashboard/RecentProjects";
import Notifications from "../components/dashboard/Notifications";
import UpcomingDeadlines from "../components/dashboard/UpcomingDeadlines";
import { getLeads } from "../api/leadApi";
import { getTickets } from "../api/ticketApi";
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

function Dashboard() {
  const [leads, setLeads] = useState([]);
  const [tickets, setTickets] = useState([]);

  const website = useLocalStorage("website_projects");
  const software = useLocalStorage("software_projects");
  const seo = useLocalStorage("seo_projects");
  const marketing = useLocalStorage("marketing_projects");
  const meetings = useLocalStorage("crm_meetings");
  const payments = useLocalStorage("crm_payments");
  const communications = useLocalStorage("crm_communications");

  const allProjects = useMemo(
    () => [...website, ...software, ...seo, ...marketing],
    [website, software, seo, marketing]
  );

  const categories = useMemo(
    () => [
      { name: "Website", items: website, color: CATEGORY_COLORS.Website },
      { name: "Software", items: software, color: CATEGORY_COLORS.Software },
      { name: "SEO", items: seo, color: CATEGORY_COLORS.SEO },
      { name: "Marketing", items: marketing, color: CATEGORY_COLORS.Marketing },
    ],
    [website, software, seo, marketing]
  );

  const monthlyData = useMemo(
    () => buildMonthlyData(leads, allProjects),
    [leads, allProjects]
  );

  useEffect(() => {
    getLeads()
      .then(({ data }) => setLeads(data.leads || []))
      .catch(() => {});
    getTickets()
      .then(({ data }) => setTickets(data.tickets || []))
      .catch(() => {});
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
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
          <StatsCard title="Total Leads" value={leads.length} color="#3B82F6" />
          <StatsCard title="Total Projects" value={allProjects.length} color="#22C55E" />
          <StatsCard title="Meetings" value={meetings.length} color="#8B5CF6" />
          <StatsCard title="Payments" value={payments.length} color="#10B981" />
          <StatsCard title="Communications" value={communications.length} color="#6366F1" />
          <StatsCard title="Tickets" value={tickets.length} color="#EF4444" />
          <StatsCard title="Website" value={website.length} color="#06B6D4" />
          <StatsCard title="Software" value={software.length} color="#F97316" />
          <StatsCard title="SEO" value={seo.length} color="#14B8A6" />
          <StatsCard title="Marketing" value={marketing.length} color="#EC4899" />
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
              const pct = allProjects.length
                ? Math.round((cat.items.length / allProjects.length) * 100)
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
              const pct = allProjects.length
                ? (cat.items.length / allProjects.length) * 100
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
          <div className="w-full" style={{ height: 320 }}>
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
        <RecentProjects />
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
