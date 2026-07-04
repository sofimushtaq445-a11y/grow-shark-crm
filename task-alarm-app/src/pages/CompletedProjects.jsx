import { useEffect, useState, useCallback } from "react";
import MainLayout from "../layout/MainLayout";
import { getLeads } from "../api/leadApi";
import { getProjects } from "../api/projectApi";
import { FaCheckCircle, FaSearch, FaRupeeSign, FaUser } from "react-icons/fa";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";

function CompletedProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterService, setFilterService] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);

  const fetchAllProjects = useCallback(async () => {
    setLoading(true);
    try {
      const [leadsRes, projectsRes] = await Promise.allSettled([getLeads(), getProjects()]);
      const all = [];

      if (leadsRes.status === "fulfilled") {
        (leadsRes.value.data.leads || []).filter((l) => l.status === "Converted").forEach((l) => {
          all.push({
            _id: l._id, client: l.contact || l.clientName || "Unknown",
            project: l.serviceType || l.service || l.projectType || "Project",
            serviceType: l.serviceType || l.service || l.projectType || "-",
            budget: l.convertedBudget || l.budget || 0,
            deadline: l.convertedDeadline || l.deadline || null,
            status: "Completed", source: "lead",
            requirements: l.convertedRequirements || l.requirements || "",
            company: l.company || "", convertedDate: l.convertedAt || l.updatedAt || null,
            employee: l.employee || "",
          });
        });
      }

      if (projectsRes.status === "fulfilled") {
        (projectsRes.value.data.projects || []).filter((p) => p.status === "Completed").forEach((p) => {
          all.push({
            _id: p._id, client: p.clientName || p.client || "Unknown",
            project: p.projectName || p.project || "Project",
            serviceType: p.type || "-",
            budget: p.budget || 0, deadline: p.deadline || null,
            status: "Completed", source: "backend",
          });
        });
      }

      const STORAGE_KEYS = { Website: "website_projects", Software: "software_projects", SEO: "seo_projects", Marketing: "marketing_projects" };
      Object.entries(STORAGE_KEYS).forEach(([service, key]) => {
        try {
          (JSON.parse(localStorage.getItem(key)) || []).filter((p) => p.status === "Completed").forEach((p) => {
            all.push({
              _id: `svc-${service}-${p.id}`, client: p.client || "Unknown",
              project: p.project || "Project", serviceType: service,
              budget: Number(p.budget) || 0, deadline: p.deadline || null,
              status: "Completed", source: "service", employee: p.employee || "",
              requirements: p.requirements || "",
            });
          });
        } catch {}
      });

      setProjects(all);
    } catch (error) {
      console.error("Failed to fetch completed projects:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAllProjects(); }, [fetchAllProjects]);

  const filtered = projects.filter((p) => {
    const term = search.toLowerCase();
    const matchSearch = !term || (p.client || "").toLowerCase().includes(term) || (p.project || "").toLowerCase().includes(term) || (p.company || "").toLowerCase().includes(term);
    const matchService = !filterService || p.serviceType === filterService;
    return matchSearch && matchService;
  });

  const totalRevenue = filtered.reduce((sum, p) => sum + Number(p.budget || 0), 0);
  const serviceCounts = {};
  projects.forEach((p) => { serviceCounts[p.serviceType] = (serviceCounts[p.serviceType] || 0) + 1; });

  return (
    <MainLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Completed Projects</h1>
          <p className="text-muted-foreground mt-1 text-sm">All projects marked as completed across the organization.</p>
        </div>
        <div className="bg-success text-white px-5 py-2.5 rounded-lg shadow-card text-sm font-bold flex items-center gap-2">
          <FaRupeeSign /> Total Revenue: ₹{totalRevenue.toLocaleString("en-IN")}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <Card className="shadow-card hover:shadow-card-hover transition-all border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Completed</p>
            <p className="text-2xl font-bold text-foreground mt-1">{projects.length}</p>
          </CardContent>
        </Card>
        <Card className="shadow-card hover:shadow-card-hover transition-all border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Revenue</p>
            <p className="text-2xl font-bold text-success mt-1">₹{totalRevenue.toLocaleString("en-IN")}</p>
          </CardContent>
        </Card>
        {Object.entries(serviceCounts).slice(0, 2).map(([service, count]) => (
          <Card key={service} className="shadow-card hover:shadow-card-hover transition-all border-border">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">{service}</p>
              <p className="text-2xl font-bold text-primary mt-1">{count}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="shadow-card border-border p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm" />
            <Input
              type="text"
              placeholder="Search by client, project, or company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            value={filterService}
            onChange={(e) => setFilterService(e.target.value)}
            className="border border-border bg-background rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-primary transition-all"
          >
            <option value="">All Services</option>
            <option value="Website">Website</option>
            <option value="Software">Software</option>
            <option value="SEO">SEO</option>
            <option value="Marketing">Marketing</option>
          </select>
        </div>
      </Card>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading completed projects...</div>
      ) : filtered.length === 0 ? (
        <Card className="text-center py-16 border-border">
          <CardContent>
            <FaCheckCircle className="text-4xl text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground text-sm">No completed projects found.</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="shadow-card border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50 sticky top-0">
                <TableHead>Client</TableHead>
                <TableHead>Project</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Budget</TableHead>
                <TableHead>Completed Date</TableHead>
                <TableHead className="text-center">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((p) => (
                <TableRow
                  key={p._id}
                  className="hover:bg-gray-50 transition-colors cursor-pointer border-border"
                  onClick={() => setSelectedProject(p)}
                >
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-success/10 flex items-center justify-center">
                        <FaUser className="text-success text-xs" />
                      </div>
                      <div>
                        <p className="font-medium text-sm text-foreground">{p.client}</p>
                        {p.company && <p className="text-[10px] text-muted-foreground">{p.company}</p>}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{p.project}</TableCell>
                  <TableCell>
                    <Badge variant="success">{p.serviceType}</Badge>
                  </TableCell>
                  <TableCell className="text-sm font-semibold text-success">₹{Number(p.budget || 0).toLocaleString("en-IN")}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {p.convertedDate ? new Date(p.convertedDate).toLocaleDateString("en-IN") : "-"}
                  </TableCell>
                  <TableCell className="text-center">
                    <span className="text-xs text-primary font-medium hover:underline cursor-pointer">View</span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {selectedProject && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-card-hover border-border">
            <CardHeader className="flex flex-row justify-between items-center border-b border-border">
              <CardTitle className="text-lg font-bold text-foreground">Completed Project Details</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setSelectedProject(null)}>
                Close
              </Button>
            </CardHeader>
            <CardContent className="p-5 space-y-2">
              {[
                ["Client", selectedProject.client],
                ["Company", selectedProject.company || "—"],
                ["Project", selectedProject.project],
                ["Service Type", selectedProject.serviceType],
                ["Budget", `₹${Number(selectedProject.budget || 0).toLocaleString("en-IN")}`],
                ["Deadline", selectedProject.deadline ? new Date(selectedProject.deadline).toLocaleDateString() : "—"],
                ["Employee", selectedProject.employee || "—"],
                ["Completed", selectedProject.convertedDate ? new Date(selectedProject.convertedDate).toLocaleString() : "—"],
                ["Source", selectedProject.source],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between py-2.5 border-b border-border">
                  <span className="text-muted-foreground text-sm">{label}</span>
                  <span className="font-medium text-sm text-foreground max-w-[60%] text-right">{value || "—"}</span>
                </div>
              ))}
              {selectedProject.requirements && (
                <div className="mt-4">
                  <p className="text-xs font-semibold text-foreground mb-2">Requirements</p>
                  <p className="text-sm text-muted-foreground bg-gray-50 rounded-lg p-4 whitespace-pre-wrap border border-border">{selectedProject.requirements}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </MainLayout>
  );
}

export default CompletedProjects;
