import { useEffect, useState, useMemo } from "react";
import MainLayout from "../layout/MainLayout";
import { getLeads, updateLead } from "../api/leadApi";
import { getProjects, updateProject } from "../api/projectApi";
import API from "../api/api";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { cn } from "../lib/utils";
import { FaDownload } from "react-icons/fa";
import { downloadPaymentInvoice } from "../utils/invoicePdf";

function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => { fetchAllProjects(); }, []);

  const fetchAllProjects = async () => {
    setLoading(true);
    try {
      const [leadsRes, projectsRes] = await Promise.allSettled([
        getLeads(),
        getProjects(),
      ]);

      const convertedLeads = [];
      if (leadsRes.status === "fulfilled") {
        const allLeads = leadsRes.value.data.leads || [];
        allLeads
          .filter((l) => l.status === "Converted")
          .forEach((l) => {
            convertedLeads.push({
              _id: l._id,
              client: l.contact || l.clientName || "Unknown",
              project: l.serviceType || l.service || l.projectType || "Project",
              serviceType: l.serviceType || l.service || l.projectType || "-",
              budget: l.convertedBudget || l.budget || 0,
              deadline: l.convertedDeadline || l.deadline || null,
              status: l.projectStatus || "In Progress",
              source: "lead",
              requirements: l.convertedRequirements || l.requirements || "",
              phone: l.phone || "",
              email: l.email || "",
              company: l.company || "",
              convertedDate: l.convertedAt || l.updatedAt || null,
              employee: l.employee || "",
            });
          });
      }

      const backendProjects = [];
      if (projectsRes.status === "fulfilled") {
        (projectsRes.value.data.projects || []).forEach((p) => {
          backendProjects.push({
            _id: p._id,
            client: p.clientName || p.client || "Unknown",
            project: p.projectName || p.project || "Project",
            serviceType: p.type || "-",
            budget: p.budget || 0,
            advance: p.advance || 0,
            remaining: p.remaining || 0,
            deadline: p.deadline || null,
            status: p.status || "Pending",
            source: "backend",
            requirements: p.requirements || p.description || "",
            communicationLogs: p.communicationLogs || [],
          });
        });
      }

      let localProjects = [];
      try {
        const stored = JSON.parse(localStorage.getItem("projects_special") || "[]");
        localProjects = Array.isArray(stored) ? stored.map((p, i) => ({
          _id: p._id || `local-${i}`,
          client: p.client || p.clientName || "Unknown",
          project: p.project || p.projectName || "Project",
          serviceType: p.serviceType || p.type || "-",
          budget: p.budget || 0,
          deadline: p.deadline || null,
          status: p.status || "Pending",
          source: "local",
        })) : [];
      } catch {}

      const STORAGE_KEYS = { Website: "website_projects", Software: "software_projects", SEO: "seo_projects", Marketing: "marketing_projects" };
      let serviceProjects = [];
      Object.entries(STORAGE_KEYS).forEach(([service, key]) => {
        try {
          const data = JSON.parse(localStorage.getItem(key)) || [];
          data.forEach((p) => {
            serviceProjects.push({
              _id: `svc-${service}-${p.id}`,
              client: p.client || "Unknown",
              project: p.project || "Project",
              serviceType: service,
              budget: Number(p.budget) || 0,
              advance: Number(p.advance) || 0,
              remaining: Number(p.remaining) || 0,
              deadline: p.deadline || null,
              status: p.status || "Thinking",
              source: "service",
              employee: p.employee || "",
              requirements: p.requirements || "",
            });
          });
        } catch {}
      });

      setProjects([...convertedLeads, ...backendProjects, ...localProjects, ...serviceProjects]);
    } catch (error) {
      console.error("Failed to fetch projects:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (project, newStatus) => {
    try {
      if (project.source === "lead") {
        await updateLead(project._id, { projectStatus: newStatus });
      } else if (project.source === "backend") {
        await updateProject(project._id, { status: newStatus });
      } else {
        const stored = JSON.parse(localStorage.getItem("projects_special") || "[]");
        const idx = stored.findIndex((p) => p._id === project._id || `local-${stored.indexOf(p)}` === project._id);
        if (idx !== -1) {
          stored[idx].status = newStatus;
          localStorage.setItem("projects_special", JSON.stringify(stored));
        }
      }

      setProjects((prev) =>
        prev.map((p) => (p._id === project._id ? { ...p, status: newStatus } : p))
      );

      if (newStatus === "Completed") {
        const projectName = project.project || "Unknown Project";
        const userName = localStorage.getItem("crm_name") || "Team Member";
        const userRole = localStorage.getItem("crm_role") || "employee";

        API.post("/notifications", {
          message: `${userName} completed the project "${projectName}". It is now marked as done.`,
          type: "project",
          forRoles: userRole === "admin" ? ["cto", "marketing_manager"] : ["admin"],
          link: "/projects",
        }).catch(() => {});
      }
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update status");
    }
  };

  const handleDownloadInvoice = (project) => {
    const mockInvoice = {
      invoiceNo: `INV-${(project._id || "NEW").slice(-6).toUpperCase()}`,
      date: new Date().toISOString(),
      clientName: project.client || "Client",
      clientEmail: project.email || "",
      clientPhone: project.phone || "",
      clientAddress: project.company || "",
      projectName: project.project || "",
      serviceType: project.serviceType || "Service",
      items: [
        {
          service: project.serviceType || "Service",
          description: project.requirements || project.project || "Project Service Contract",
          quantity: 1,
          rate: project.budget || 0,
        }
      ],
      subtotal: project.budget || 0,
      discount: 0,
      discountAmount: 0,
      taxPercent: 18,
      taxAmount: Math.round((project.budget || 0) * 0.18),
      grandTotal: Math.round((project.budget || 0) * 1.18),
      notes: `Project Details:\n- Total Budget: ₹${(project.budget || 0).toLocaleString("en-IN")}\n- Advance Paid: ₹${(project.advance || 0).toLocaleString("en-IN")}\n- Remaining Due: ₹${(project.remaining || 0).toLocaleString("en-IN")}\n\nProject deadline: ${project.deadline ? new Date(project.deadline).toLocaleDateString() : "Not set"}.`,
    };

    downloadPaymentInvoice(mockInvoice);
  };

  const getDaysRemaining = (deadline) => {
    if (!deadline) return null;
    const diff = new Date(deadline) - new Date();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days;
  };

  const deadlineBadge = (deadline) => {
    const days = getDaysRemaining(deadline);
    if (days === null) return null;
    if (days < 0) {
      return <Badge className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 text-xs font-semibold rounded-full">Overdue ({Math.abs(days)}d)</Badge>;
    }
    if (days === 0) {
      return <Badge className="bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 text-xs font-semibold rounded-full">Due Today</Badge>;
    }
    if (days <= 7) {
      return <Badge className="bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 text-xs font-semibold rounded-full">{days}d left</Badge>;
    }
    return <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-xs font-semibold rounded-full">{days}d left</Badge>;
  };

  const statusColor = (s) => {
    if (s === "Completed") return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
    if (s === "In Progress") return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";
    return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400";
  };

  const sourceBadge = (source) => {
    if (source === "lead") return "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400";
    if (source === "backend") return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";
    return "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400";
  };

  const filtered = projects.filter((p) => {
    const term = search.toLowerCase();
    const matchesSearch = (p.client || "").toLowerCase().includes(term) || (p.project || "").toLowerCase().includes(term);
    const matchesStatus = statusFilter === "All" || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const projectStats = useMemo(() => {
    const stats = {
      totalCount: projects.length,
      totalBudget: projects.reduce((sum, p) => sum + (p.budget || 0), 0),
      pendingCount: projects.filter((p) => p.status === "Pending").length,
      pendingBudget: projects.filter((p) => p.status === "Pending").reduce((sum, p) => sum + (p.budget || 0), 0),
      inProgressCount: projects.filter((p) => p.status === "In Progress").length,
      inProgressBudget: projects.filter((p) => p.status === "In Progress").reduce((sum, p) => sum + (p.budget || 0), 0),
      completedCount: projects.filter((p) => p.status === "Completed").length,
      completedBudget: projects.filter((p) => p.status === "Completed").reduce((sum, p) => sum + (p.budget || 0), 0),
    };
    return stats;
  }, [projects]);

  return (
    <MainLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Projects</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Auto-populated from converted leads and backend projects.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="bg-card border-border hover:shadow-card transition-all">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground text-xs sm:text-sm font-semibold">Total Projects</span>
              <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 font-bold">{projectStats.totalCount}</Badge>
            </div>
            <div className="mt-3">
              <h3 className="text-xl sm:text-2xl font-bold text-card-foreground">₹{projectStats.totalBudget.toLocaleString("en-IN")}</h3>
              <p className="text-[10px] text-muted-foreground mt-1">Combined valuation of all projects</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border hover:shadow-card transition-all">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground text-xs sm:text-sm font-semibold">Pending Projects</span>
              <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 font-bold">{projectStats.pendingCount}</Badge>
            </div>
            <div className="mt-3">
              <h3 className="text-xl sm:text-2xl font-bold text-card-foreground">₹{projectStats.pendingBudget.toLocaleString("en-IN")}</h3>
              <p className="text-[10px] text-muted-foreground mt-1">Pending startup or allocation</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border hover:shadow-card transition-all">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground text-xs sm:text-sm font-semibold">In Progress</span>
              <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 font-bold">{projectStats.inProgressCount}</Badge>
            </div>
            <div className="mt-3">
              <h3 className="text-xl sm:text-2xl font-bold text-card-foreground">₹{projectStats.inProgressBudget.toLocaleString("en-IN")}</h3>
              <p className="text-[10px] text-muted-foreground mt-1">Active developments in engineering</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border hover:shadow-card transition-all">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground text-xs sm:text-sm font-semibold">Completed Revenue</span>
              <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 font-bold">{projectStats.completedCount} closed</Badge>
            </div>
            <div className="mt-3">
              <h3 className="text-xl sm:text-2xl font-bold text-card-foreground">₹{projectStats.completedBudget.toLocaleString("en-IN")}</h3>
              <p className="text-[10px] text-muted-foreground mt-1">Total revenue generated from closed items</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="p-4 mb-6 flex flex-col sm:flex-row gap-3">
        <Input
          type="text"
          placeholder="Search Client or Project..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-border bg-transparent dark:text-white rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm"
        >
          {["All", "Pending", "In Progress", "Completed"].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </Card>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading projects...</div>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-surface-variant">
                <TableRow>
                  {["Client", "Project", "Service Type", "Budget", "Deadline", "Status", "Actions"].map((h) => (
                    <TableHead key={h} className={cn("p-4 text-left text-xs font-semibold text-muted-foreground", h === "Actions" && "text-center")}>
                      {h}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan="7" className="text-center p-12 text-muted-foreground text-sm">
                      No projects found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((project) => (
                    <TableRow
                      key={project._id}
                      className="cursor-pointer hover:bg-surface-variant"
                      onClick={() => setSelectedProject(project)}
                    >
                      <TableCell className="p-4">
                        <div>
                          <span className="font-semibold text-sm text-foreground block">{project.client}</span>
                          {project.company && (
                            <span className="text-xs text-muted-foreground">{project.company}</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="p-4 text-sm text-muted-foreground">{project.project}</TableCell>
                      <TableCell className="p-4">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">{project.serviceType}</span>
                          <Badge className={cn("px-2 py-0.5 text-xs font-medium rounded-full", sourceBadge(project.source))}>
                            {project.source === "lead" ? "Lead" : project.source === "backend" ? "API" : "Local"}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="p-4 text-sm text-foreground">
                        {project.budget ? `₹${project.budget.toLocaleString()}` : "-"}
                      </TableCell>
                      <TableCell className="p-4 whitespace-nowrap">
                        <div className="flex flex-col gap-1">
                          <span className="text-sm text-muted-foreground">
                            {project.deadline ? new Date(project.deadline).toLocaleDateString() : "-"}
                          </span>
                          {deadlineBadge(project.deadline)}
                        </div>
                      </TableCell>
                      <TableCell className="p-4">
                        <Badge className={cn("px-3 py-1 text-xs font-semibold rounded-full", statusColor(project.status))}>
                          {project.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="p-4">
                        <div className="flex justify-center" onClick={(e) => e.stopPropagation()}>
                          <select
                            value={project.status}
                            onChange={(e) => handleStatusChange(project, e.target.value)}
                            className="border border-border bg-transparent dark:text-white rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-blue-500 transition-all"
                          >
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                          </select>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      {selectedProject && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
          <Card className="w-full max-w-lg shadow-2xl max-h-[80vh] overflow-y-auto p-6">
            <h2 className="text-xl font-bold mb-5 text-foreground">Project Details</h2>
            <div className="space-y-3">
              {[
                ["Client", selectedProject.client],
                ["Company", selectedProject.company || "-"],
                ["Project", selectedProject.project],
                ["Service Type", selectedProject.serviceType],
                ["Requirements", selectedProject.requirements || "-"],
                ["Budget", selectedProject.budget ? `₹${selectedProject.budget.toLocaleString("en-IN")}` : "-"],
                ["Advance Payment", selectedProject.advance ? `₹${selectedProject.advance.toLocaleString("en-IN")}` : "-"],
                ["Remaining Payment", selectedProject.remaining ? `₹${selectedProject.remaining.toLocaleString("en-IN")}` : "-"],
                ["Deadline", selectedProject.deadline ? new Date(selectedProject.deadline).toLocaleDateString() : "Not set"],
                ["Status", selectedProject.status],
                ["Source", selectedProject.source === "lead" ? "Converted Lead" : selectedProject.source === "backend" ? "Backend API" : "Local Storage"],
                ["Phone", selectedProject.phone || "-"],
                ["Email", selectedProject.email || "-"],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-col sm:flex-row sm:justify-between py-2 border-b border-border gap-1">
                  <span className="text-muted-foreground font-medium text-sm">{label}</span>
                  <span className="font-semibold text-foreground text-sm break-words">{value}</span>
                </div>
              ))}
            </div>

            {selectedProject.communicationLogs && selectedProject.communicationLogs.length > 0 && (
              <div className="mt-5 border-t border-border pt-4">
                <h3 className="text-sm font-bold text-foreground mb-3">Communication Logs</h3>
                <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
                  {selectedProject.communicationLogs.map((log, i) => (
                    <div key={i} className="bg-surface-variant p-2.5 rounded-lg border border-border text-xs">
                      <div className="flex justify-between text-muted-foreground font-semibold mb-1">
                        <span>{log.type}</span>
                        <span>{log.date ? new Date(log.date).toLocaleDateString() : ""}</span>
                      </div>
                      <p className="text-foreground leading-relaxed mt-1">{log.notes}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedProject.deadline && (
              <Card className="mt-4 p-3 bg-surface-variant">
                <p className="text-xs font-medium text-muted-foreground mb-2">Deadline Countdown</p>
                <div className="flex items-center gap-3">
                  {(() => {
                    const days = getDaysRemaining(selectedProject.deadline);
                    if (days === null) return <span className="text-sm text-muted-foreground">No deadline set</span>;
                    if (days < 0) return <span className="text-sm font-bold text-red-600 dark:text-red-400">Overdue by {Math.abs(days)} days</span>;
                    if (days === 0) return <span className="text-sm font-bold text-orange-600 dark:text-orange-400">Due today!</span>;
                    return <span className="text-sm font-bold text-blue-600 dark:text-blue-400">{days} days remaining</span>;
                  })()}
                </div>
              </Card>
            )}

            <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 mt-6">
              <Button 
                onClick={() => handleDownloadInvoice(selectedProject)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center justify-center gap-2 py-2 text-xs sm:text-sm w-full sm:w-auto"
              >
                <FaDownload className="text-xs" /> Download Invoice
              </Button>
              <Button variant="outline" onClick={() => setSelectedProject(null)} className="py-2 text-xs sm:text-sm w-full sm:w-auto">Close</Button>
            </div>
          </Card>
        </div>
      )}
    </MainLayout>
  );
}

export default Projects;
