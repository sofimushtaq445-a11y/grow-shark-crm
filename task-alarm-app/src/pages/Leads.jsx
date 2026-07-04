import { useEffect, useState, useCallback } from "react";
import { useLocation } from "react-router-dom";
import MainLayout from "../layout/MainLayout";
import AddLeadModal from "../components/AddLeadModal";
import {
  getLeads,
  createLead,
  updateLead,
  deleteLead,
  convertLead as convertLeadApi,
  addCommunicationLog,
  getLeadById,
} from "../api/leadApi";
import { createMeeting } from "../api/meetingApi";
import { addNotification } from "../utils/notifications";
import API from "../api/api";
import {
  FaGlobe,
  FaLaptopCode,
  FaSearch,
  FaBullhorn,
  FaPlus,
  FaEdit,
  FaTrash,
  FaUsers,
  FaSortAmountDown,
  FaSortAmountUp,
  FaExchangeAlt,
} from "react-icons/fa";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../components/ui/dialog";
import { cn } from "../lib/utils";
import logo from "../assets/logo.png";

const STORAGE_KEYS = {
  Website: "website_projects",
  Software: "software_projects",
  SEO: "seo_projects",
  Marketing: "marketing_projects",
};

const SERVICE_COLORS = {
  Website: {
    bg: "bg-cyan-100 dark:bg-cyan-900/30",
    text: "text-cyan-700 dark:text-cyan-400",
    icon: <FaGlobe />,
    card: "from-cyan-500 to-blue-600",
  },
  Software: {
    bg: "bg-orange-100 dark:bg-orange-900/30",
    text: "text-orange-700 dark:text-orange-400",
    icon: <FaLaptopCode />,
    card: "from-orange-500 to-red-600",
  },
  SEO: {
    bg: "bg-emerald-100 dark:bg-emerald-900/30",
    text: "text-emerald-700 dark:text-emerald-400",
    icon: <FaSearch />,
    card: "from-emerald-500 to-teal-600",
  },
  Marketing: {
    bg: "bg-pink-100 dark:bg-pink-900/30",
    text: "text-pink-700 dark:text-pink-400",
    icon: <FaBullhorn />,
    card: "from-pink-500 to-rose-600",
  },
};

const LEAD_STATUS_COLORS = {
  New: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  Pending:
    "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  "Follow-up":
    "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  Converted:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  "Not Interested":
    "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

const LEAD_TABS = [
  { key: "all", label: "All" },
  { key: "Pending", label: "Pending" },
  { key: "Follow-up", label: "Follow-up" },
  { key: "Converted", label: "Converted" },
  { key: "Not Interested", label: "Not Interested" },
];

function Leads() {
  const location = useLocation();
  const [leads, setLeads] = useState([]);
  const [svcProjects, setSvcProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [filterService, setFilterService] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterBudgetMin, setFilterBudgetMin] = useState("");
  const [filterBudgetMax, setFilterBudgetMax] = useState("");
  const [sortField, setSortField] = useState("company");
  const [sortDir, setSortDir] = useState("asc");

  const [showLeadModal, setShowLeadModal] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [detailLead, setDetailLead] = useState(null);
  const [convertLead, setConvertLead] = useState(null);
  const [convertForm, setConvertForm] = useState({
    deadline: "",
    budget: "",
    requirements: "",
    communicationLogs: [],
  });


  const [showSvcForm, setShowSvcForm] = useState(false);
  const [editingSvc, setEditingSvc] = useState(null);
  const [selectedSvc, setSelectedSvc] = useState(null);
  const [svcForm, setSvcForm] = useState({
    client: "",
    company: "",
    project: "",
    employee: "",
    service: "Website",
    status: "Thinking",
    budget: "",
    advance: "",
    remaining: "",
    deadline: "",
    requirements: "",
    communicationLogs: [],
  });

  const [detailShowLogForm, setDetailShowLogForm] = useState(false);
  const [detailLogForm, setDetailLogForm] = useState({
    date: new Date().toISOString().split("T")[0],
    type: "Call",
    notes: "",
  });

  const [isDetailEditing, setIsDetailEditing] = useState(false);
  const [detailEditForm, setDetailEditForm] = useState({
    company: "",
    contact: "",
    phone: "",
    email: "",
    serviceType: "Website",
    leadSource: "Direct",
    referrerName: "",
    status: "New",
    budget: "",
    followUp: "",
    requirements: "",
  });

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getLeads();
      setLeads(data.leads || data || []);
    } catch (error) {
      console.error("Failed to fetch leads:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeads();
    loadSvcProjects();
  }, [fetchLeads]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const action = params.get("action");
    if (action === "add-lead") {
      setEditingLead(null);
      setShowLeadModal(true);
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (action === "add-project") {
      setEditingSvc(null);
      setSvcForm({
        client: "",
        company: "",
        project: "",
        employee: "",
        service: "Website",
        status: "Thinking",
        budget: "",
        advance: "",
        remaining: "",
        deadline: "",
        requirements: "",
        communicationLogs: [],
      });
      setShowSvcForm(true);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [location.search]);

  const loadSvcProjects = () => {
    const all = [];
    Object.entries(STORAGE_KEYS).forEach(([service, key]) => {
      const data = JSON.parse(localStorage.getItem(key)) || [];
      data.forEach((p) => all.push({ ...p, service }));
    });
    setSvcProjects(all);
  };

  const saveSvcProjects = (updated) => {
    const grouped = { Website: [], Software: [], SEO: [], Marketing: [] };
    updated.forEach((p) => {
      if (grouped[p.service]) grouped[p.service].push(p);
    });
    Object.entries(grouped).forEach(([service, items]) => {
      localStorage.setItem(STORAGE_KEYS[service], JSON.stringify(items));
    });
    setSvcProjects(updated);
  };

  const handleSaveLead = async (leadData) => {
    try {
      if (editingLead) {
        await updateLead(editingLead._id, {
          clientName: leadData.contact,
          contact: leadData.contact,
          company: leadData.company,
          email: leadData.email,
          phone: leadData.phone,
          serviceType: leadData.serviceType,
          projectType: leadData.serviceType,
          requirements: leadData.requirements,
          status: leadData.status,
          followUp: leadData.followUp,
          leadSource: leadData.leadSource,
          referrerName: leadData.referrerName,
          dateAdded: leadData.dateAdded,
          communicationLogs: leadData.communicationLogs,
        });
        addNotification("Lead Updated", `${leadData.company} updated.`);
      } else {
        await createLead({
          clientName: leadData.contact,
          contact: leadData.contact,
          company: leadData.company,
          email: leadData.email,
          phone: leadData.phone,
          serviceType: leadData.serviceType,
          projectType: leadData.serviceType,
          requirements: leadData.requirements,
          status: leadData.status,
          followUp: leadData.followUp,
          leadSource: leadData.leadSource,
          referrerName: leadData.referrerName,
          dateAdded: leadData.dateAdded,
          communicationLogs: leadData.communicationLogs,
        });
        addNotification("New Lead", `${leadData.company} added.`);
      }
      fetchLeads();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to save lead");
    }
    setEditingLead(null);
    setShowLeadModal(false);
  };

  const handleDeleteLead = async (id) => {
    if (!window.confirm("Delete this lead?")) return;
    try {
      await deleteLead(id);
      fetchLeads();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete");
    }
  };

  const handleConvertSubmit = async () => {
    if (!convertLead) return;
    try {
      await Promise.all([
        convertLeadApi(convertLead._id, {
          deadline: convertForm.deadline,
          budget: convertForm.budget,
          requirements: convertForm.requirements,
        }),
        createMeeting({
          clientName:
            convertLead.contact || convertLead.clientName || "Unknown",
          company: convertLead.company || "",
          meetingDate:
            convertForm.deadline || new Date().toISOString().split("T")[0],
          meetingTime: "12:00",
          meetingType: "Online",
          status: "Scheduled",
          notes: `Converted from lead. Requirements: ${convertLead.requirements || ""}. Budget: ${convertForm.budget || "N/A"}.`,
        }),
      ]);
      addNotification("Lead Converted", `${convertLead.company} converted.`);
      setConvertLead(null);
      fetchLeads();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to convert");
    }
  };

  const handleDetailLogSubmit = async () => {
    if (!detailLead || !detailLogForm.notes.trim()) {
      alert("Please fill in notes.");
      return;
    }
    try {
      await addCommunicationLog(detailLead._id, detailLogForm);
      addNotification("Log Added", `Log added for ${detailLead.company}.`);
      setDetailShowLogForm(false);
      setDetailLogForm({
        date: new Date().toISOString().split("T")[0],
        type: "Call",
        notes: "",
      });
      fetchLeads();
      try {
        const { data } = await getLeadById(detailLead._id);
        setDetailLead(data.lead || data);
      } catch {
        const { data } = await getLeads();
        const updatedLeads = data.leads || data || [];
        const updated = updatedLeads.find((l) => l._id === detailLead._id);
        if (updated) setDetailLead(updated);
      }
    } catch (error) {
      alert(error.response?.data?.message || "Failed to add log");
    }
  };

  const handleRowClick = async (e, item) => {
    if (
      e.target.closest("button") ||
      e.target.closest("a") ||
      e.target.closest("select") ||
      e.target.closest("input")
    ) {
      return;
    }
    const isLead = item._type === "lead";
    if (isLead) {
      setIsDetailEditing(false);
      try {
        const { data } = await getLeadById(item._id);
        const lead = data.lead || data;
        setDetailLead(lead);
        setDetailEditForm({
          company: lead.company || "",
          contact: lead.contact || lead.clientName || "",
          phone: lead.phone || "",
          email: lead.email || "",
          serviceType: lead.serviceType || lead.projectType || "Website",
          leadSource: lead.leadSource || "Direct",
          referrerName: lead.referrerName || "",
          status: lead.status || "New",
          budget: lead.budget || "",
          followUp: lead.followUp || "",
          requirements: lead.requirements || "",
        });
      } catch {
        setDetailLead(item);
        setDetailEditForm({
          company: item.company || "",
          contact: item.contact || item.clientName || "",
          phone: item.phone || "",
          email: item.email || "",
          serviceType: item.serviceType || item.projectType || "Website",
          leadSource: item.leadSource || "Direct",
          referrerName: item.referrerName || "",
          status: item.status || "New",
          budget: item.budget || "",
          followUp: item.followUp || "",
          requirements: item.requirements || "",
        });
      }
      setDetailShowLogForm(false);
    } else {
      setSelectedSvc(item);
    }
  };

  const handleDetailSave = async () => {
    try {
      await updateLead(detailLead._id, {
        clientName: detailEditForm.contact,
        contact: detailEditForm.contact,
        company: detailEditForm.company,
        email: detailEditForm.email,
        phone: detailEditForm.phone,
        serviceType: detailEditForm.serviceType,
        projectType: detailEditForm.serviceType,
        requirements: detailEditForm.requirements,
        status: detailEditForm.status,
        followUp: detailEditForm.followUp,
        leadSource: detailEditForm.leadSource,
        referrerName: detailEditForm.referrerName,
        budget: detailEditForm.budget,
        communicationLogs: detailLead.communicationLogs, // preserve logs
      });
      addNotification("Lead Updated", `${detailEditForm.company} updated.`);
      fetchLeads();
      const { data } = await getLeadById(detailLead._id);
      setDetailLead(data.lead || data);
      setIsDetailEditing(false);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update lead details");
    }
  };

  const handleSaveSvc = () => {
    if (!svcForm.client.trim() || !svcForm.project.trim()) {
      alert("Client Name and Project are required.");
      return;
    }
    const svcData = {
      ...svcForm,
      budget: Number(svcForm.budget) || 0,
      advance: Number(svcForm.advance) || 0,
      remaining: Number(svcForm.remaining) || 0,
    };

    if (editingSvc) {
      saveSvcProjects(
        svcProjects.map((p) =>
          p.id === editingSvc.id ? { ...p, ...svcData } : p
        )
      );
    } else {
      saveSvcProjects([...svcProjects, { ...svcData, id: Date.now() }]);

      API.post("/notifications", {
        message: `New ${svcData.service} project added: ${svcData.project} (${svcData.client})`,
        type: "project",
        forRoles: ["cto", "marketing_manager"],
        link: "/projects",
      }).catch(() => {});
    }

    if (svcData.communicationLogs && svcData.communicationLogs.length > 0) {
      const existing =
        JSON.parse(localStorage.getItem("crm_communications")) || [];
      const newLogs = svcData.communicationLogs.map((log) => ({
        id: Date.now() + Math.random(),
        client: svcData.client,
        type: log.type || "Note",
        date: log.date || new Date().toISOString().split("T")[0],
        notes: log.notes || "",
      }));
      localStorage.setItem(
        "crm_communications",
        JSON.stringify([...newLogs, ...existing])
      );
    }

    setEditingSvc(null);
    setShowSvcForm(false);
  };

  const handleDeleteSvc = (id) => {
    if (!window.confirm("Delete this project?")) return;
    saveSvcProjects(svcProjects.filter((p) => p.id !== id));
  };

  const allItems = [
    ...leads.map((l) => ({
      ...l,
      _type: "lead",
      _sortDate: l.dateAdded || l.createdAt,
    })),
    ...svcProjects.map((p) => ({
      ...p,
      _type: "service",
      _sortDate: p.deadline || "",
    })),
  ];

  const filtered = allItems
    .filter((item) => {
      const term = search.toLowerCase();
      const matchSearch =
        !term ||
        (item.company || "").toLowerCase().includes(term) ||
        (item.contact || item.client || "").toLowerCase().includes(term) ||
        (
          item.project ||
          item.projectType ||
          item.serviceType ||
          item.service ||
          ""
        )
          .toLowerCase()
          .includes(term);

      let matchTab = true;
      if (activeTab !== "all") {
        if (item._type === "lead") {
          matchTab = item.status === activeTab;
        } else {
          matchTab = false;
        }
      }

      let matchService = true;
      if (filterService) {
        if (item._type === "lead") {
          matchService =
            (item.serviceType || item.projectType || "").toLowerCase() ===
            filterService.toLowerCase();
        } else {
          matchService = item.service === filterService;
        }
      }

      let matchStatus = true;
      if (filterStatus) {
        matchStatus = item.status === filterStatus;
      }

      const budget = Number(item.budget) || 0;
      const matchBudgetMin = !filterBudgetMin || budget >= Number(filterBudgetMin);
      const matchBudgetMax = !filterBudgetMax || budget <= Number(filterBudgetMax);

      return (
        matchSearch &&
        matchTab &&
        matchService &&
        matchStatus &&
        matchBudgetMin &&
        matchBudgetMax
      );
    })
    .sort((a, b) => {
      let aVal = a[sortField] || a._sortDate || "";
      let bVal = b[sortField] || b._sortDate || "";
      if (sortField === "budget") {
        aVal = Number(aVal) || 0;
        bVal = Number(bVal) || 0;
      }
      if (sortField === "dateAdded") {
        aVal = a.dateAdded || a.createdAt || "";
        bVal = b.dateAdded || b.createdAt || "";
      }
      if (typeof aVal === "string") aVal = aVal.toLowerCase();
      if (typeof bVal === "string") bVal = bVal.toLowerCase();
      if (aVal < bVal) return sortDir === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

  const tabCounts = {
    all: leads.length + svcProjects.length,
    Pending: leads.filter((l) => l.status === "Pending").length,
    "Follow-up": leads.filter((l) => l.status === "Follow-up").length,
    Converted: leads.filter((l) => l.status === "Converted").length,
    "Not Interested": leads.filter((l) => l.status === "Not Interested").length,
  };

  const totalBudget = leads.reduce(
    (sum, l) => sum + (Number(l.budget) || 0),
    0
  );
  const svcCounts = { Website: 0, Software: 0, SEO: 0, Marketing: 0 };
  svcProjects.forEach((p) => {
    if (svcCounts[p.service] !== undefined) svcCounts[p.service]++;
  });

  const clearFilters = () => {
    setSearch("");
    setFilterService("");
    setFilterStatus("");
    setFilterBudgetMin("");
    setFilterBudgetMax("");
    setSortField("company");
    setSortDir("asc");
    setActiveTab("all");
  };

  const hasActiveFilters =
    search ||
    filterService ||
    filterStatus ||
    filterBudgetMin ||
    filterBudgetMax;

  return (
    <MainLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-card-foreground">
            Leads
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Manage all leads, track communication, and convert into projects.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => {
              setEditingLead(null);
              setShowLeadModal(true);
            }}
          >
            <FaPlus className="mr-2" /> Add Lead
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 mb-6">
        <Card className="bg-card border-border shadow-card">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Total Leads</p>
            <p className="text-2xl font-bold text-primary">
              {leads.length}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border shadow-card">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Pending</p>
            <p className="text-2xl font-bold text-warning">
              {tabCounts.Pending}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border shadow-card">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Follow-up</p>
            <p className="text-2xl font-bold text-purple-600">
              {tabCounts["Follow-up"]}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border shadow-card">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Converted</p>
            <p className="text-2xl font-bold text-success">
              {tabCounts.Converted}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border shadow-card">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Not Interested</p>
            <p className="text-2xl font-bold text-danger">
              {tabCounts["Not Interested"]}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border shadow-card">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Total Budget</p>
            <p className="text-2xl font-bold text-success">
              ₹{totalBudget.toLocaleString()}
            </p>
          </CardContent>
        </Card>
        {Object.entries(svcCounts).map(([service, count]) => (
          <Card
            key={service}
            className="bg-card border-border shadow-card"
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-1">
                <span className={cn("text-sm", SERVICE_COLORS[service].text)}>
                  {SERVICE_COLORS[service].icon}
                </span>
                <p className="text-xs text-muted-foreground">{service}</p>
              </div>
              <p className="text-2xl font-bold text-card-foreground">
                {count}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <Card className="mb-4 bg-card border-border shadow-card">
        <CardContent className="p-3">
          <div className="flex flex-wrap gap-2">
            {LEAD_TABS.map((tab) => (
              <Button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                variant={activeTab === tab.key ? "default" : "outline"}
                size="sm"
                className="rounded-lg"
              >
                {tab.label}
                <Badge
                  variant={activeTab === tab.key ? "secondary" : "outline"}
                  className="ml-1.5 text-[10px]"
                >
                  {tabCounts[tab.key] || 0}
                </Badge>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Search + Filter Bar */}
      <Card className="mb-6 bg-card border-border shadow-card">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <div className="lg:col-span-2">
              <Input
                type="text"
                placeholder="Search company, contact, service..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full"
              />
            </div>
            <div>
              <select
                value={filterService}
                onChange={(e) => setFilterService(e.target.value)}
                className="w-full border border-border bg-transparent text-card-foreground rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
              >
                <option value="">All Services</option>
                <option value="Website">Website</option>
                <option value="Software">Software</option>
                <option value="SEO">SEO</option>
                <option value="Marketing">Digital Marketing</option>
              </select>
            </div>
            <div>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full border border-border bg-transparent text-card-foreground rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
              >
                <option value="">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Follow-up">Follow-up</option>
                <option value="Converted">Converted</option>
                <option value="Not Interested">Not Interested</option>
              </select>
            </div>
            <div className="flex gap-2">
              <Input
                type="number"
                placeholder="Min ₹"
                value={filterBudgetMin}
                onChange={(e) => setFilterBudgetMin(e.target.value)}
                className="w-full"
              />
              <Input
                type="number"
                placeholder="Max ₹"
                value={filterBudgetMax}
                onChange={(e) => setFilterBudgetMax(e.target.value)}
                className="w-full"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={sortField}
                onChange={(e) => setSortField(e.target.value)}
                className="flex-1 border border-border bg-transparent text-card-foreground rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
              >
                <option value="company">Company</option>
                <option value="budget">Budget</option>
                <option value="dateAdded">Date Added</option>
                <option value="status">Status</option>
              </select>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
                className="px-3"
              >
                {sortDir === "asc" ? (
                  <FaSortAmountUp />
                ) : (
                  <FaSortAmountDown />
                )}
              </Button>
              {hasActiveFilters && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearFilters}
                  className="text-danger hover:bg-danger/10"
                >
                  Clear
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      {loading ? (
        <div className="text-center py-16 text-muted-foreground">
          Loading...
        </div>
      ) : filtered.length === 0 ? (
        <Card className="bg-card border-border shadow-card">
          <CardContent className="py-16 text-center text-muted-foreground">
            No items found.
          </CardContent>
        </Card>
      ) : (
        <Card className="bg-card border-border shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="sticky top-0 bg-card z-10">
                  <TableHead className="font-semibold">Company</TableHead>
                  <TableHead className="font-semibold">Contact</TableHead>
                  <TableHead className="font-semibold">Service Type</TableHead>
                  <TableHead className="font-semibold">Source</TableHead>
                  <TableHead className="font-semibold">Status</TableHead>
                  <TableHead className="font-semibold">Budget</TableHead>
                  <TableHead className="font-semibold">Follow-up</TableHead>
                  <TableHead className="text-center font-semibold">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((item) => {
                  const isLead = item._type === "lead";
                  const svc = isLead
                    ? item.serviceType || item.projectType || "Lead"
                    : item.service;
                  const sc = SERVICE_COLORS[svc] || null;
                  const status = item.status || "Pending";

                  return (
                    <TableRow
                      key={item._id || item.id}
                      className="hover:bg-surface-variant transition-colors cursor-pointer"
                      onClick={(e) => handleRowClick(e, item)}
                    >
                      <TableCell className="font-medium text-card-foreground">
                        {item.company || "—"}
                      </TableCell>
                      <TableCell className="text-card-foreground">
                        {isLead
                          ? item.contact || item.clientName || "—"
                          : item.client || "—"}
                      </TableCell>
                      <TableCell>
                        {sc ? (
                          <Badge
                            className={cn(
                              "text-[10px] gap-1",
                              sc.bg,
                              sc.text
                            )}
                          >
                            {sc.icon}
                            {svc}
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="text-[10px] gap-1">
                            <FaUsers className="text-[8px]" />
                            Lead
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {isLead ? item.leadSource || "—" : "Direct"}
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={cn(
                            "text-[10px]",
                            LEAD_STATUS_COLORS[status] ||
                              "bg-gray-100 text-gray-600"
                          )}
                        >
                          {status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-card-foreground">
                        ₹{Number(item.budget || 0).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {item.followUp || item.deadline || "—"}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-center gap-1">
                          {isLead ? (
                            <>
                              {item.status !== "Converted" && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setConvertLead(item);
                                    setConvertForm({
                                      deadline: "",
                                      budget: "",
                                      requirements: item.requirements || "",
                                      communicationLogs: [],
                                    });
                                  }}
                                  className="h-8 w-8 text-success hover:bg-success/10"
                                  title="Convert"
                                >
                                  <FaExchangeAlt className="text-xs" />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteLead(item._id);
                                }}
                                className="h-8 w-8 text-danger hover:bg-danger/10"
                                title="Delete"
                              >
                                <FaTrash className="text-xs" />
                              </Button>
                            </>
                          ) : (
                            <>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteSvc(item.id);
                                }}
                                className="h-8 w-8 text-danger hover:bg-danger/10"
                                title="Delete"
                              >
                                <FaTrash className="text-xs" />
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      {/* Add/Edit Lead Modal */}
      {showLeadModal && (
        <AddLeadModal
          isOpen={showLeadModal}
          lead={editingLead}
          onClose={() => {
            setShowLeadModal(false);
            setEditingLead(null);
          }}
          onSave={handleSaveLead}
        />
      )}

      {/* Lead Detail Dialog */}
      {detailLead && (
        <Dialog
          open={!!detailLead}
          onOpenChange={(open) => {
            if (!open) {
              setDetailLead(null);
              setDetailShowLogForm(false);
            }
          }}
        >
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader className="text-center">
              <div className="flex justify-center mb-2">
                <img
                  src={logo}
                  alt="GrowSharks"
                  className="h-12 w-auto"
                />
              </div>
              <DialogTitle className="text-xl">
                {isDetailEditing ? "Edit Lead Details" : detailLead.company}
              </DialogTitle>
              <DialogDescription>
                {isDetailEditing ? "Modify lead details below." : "Lead Details"}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 mt-4">
              {isDetailEditing ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs mb-1">Company Name</Label>
                      <Input
                        value={detailEditForm.company}
                        onChange={(e) =>
                          setDetailEditForm({
                            ...detailEditForm,
                            company: e.target.value,
                          })
                        }
                        className="text-sm font-medium"
                      />
                    </div>
                    <div>
                      <Label className="text-xs mb-1">Contact Name</Label>
                      <Input
                        value={detailEditForm.contact}
                        onChange={(e) =>
                          setDetailEditForm({
                            ...detailEditForm,
                            contact: e.target.value,
                          })
                        }
                        className="text-sm font-medium"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs mb-1">Phone</Label>
                      <Input
                        value={detailEditForm.phone}
                        onChange={(e) =>
                          setDetailEditForm({
                            ...detailEditForm,
                            phone: e.target.value,
                          })
                        }
                        className="text-sm font-medium"
                      />
                    </div>
                    <div>
                      <Label className="text-xs mb-1">Email</Label>
                      <Input
                        type="email"
                        value={detailEditForm.email}
                        onChange={(e) =>
                          setDetailEditForm({
                            ...detailEditForm,
                            email: e.target.value,
                          })
                        }
                        className="text-sm font-medium"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs mb-1">Service Type</Label>
                      <select
                        value={detailEditForm.serviceType}
                        onChange={(e) =>
                          setDetailEditForm({
                            ...detailEditForm,
                            serviceType: e.target.value,
                          })
                        }
                        className="w-full border border-border bg-background text-card-foreground rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all font-medium"
                      >
                        <option>Website</option>
                        <option>Software</option>
                        <option>SEO</option>
                        <option>Marketing</option>
                      </select>
                    </div>
                    <div>
                      <Label className="text-xs mb-1">Status</Label>
                      <select
                        value={detailEditForm.status}
                        onChange={(e) =>
                          setDetailEditForm({
                            ...detailEditForm,
                            status: e.target.value,
                          })
                        }
                        className="w-full border border-border bg-background text-card-foreground rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all font-medium"
                      >
                        <option>New</option>
                        <option>Pending</option>
                        <option>Follow-up</option>
                        <option>Converted</option>
                        <option>Not Interested</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs mb-1">Lead Source</Label>
                      <select
                        value={detailEditForm.leadSource}
                        onChange={(e) =>
                          setDetailEditForm({
                            ...detailEditForm,
                            leadSource: e.target.value,
                          })
                        }
                        className="w-full border border-border bg-background text-card-foreground rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all font-medium"
                      >
                        <option>Direct</option>
                        <option>Website</option>
                        <option>Referral</option>
                        <option>Social Media</option>
                        <option>Cold Call</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <div>
                      <Label className="text-xs mb-1">Follow-up Date</Label>
                      <Input
                        type="date"
                        value={detailEditForm.followUp}
                        onChange={(e) =>
                          setDetailEditForm({
                            ...detailEditForm,
                            followUp: e.target.value,
                          })
                        }
                        className="text-sm font-medium"
                      />
                    </div>
                  </div>

                  {detailEditForm.leadSource === "Referral" && (
                    <div>
                      <Label className="text-xs mb-1">Referrer Name</Label>
                      <Input
                        value={detailEditForm.referrerName}
                        onChange={(e) =>
                          setDetailEditForm({
                            ...detailEditForm,
                            referrerName: e.target.value,
                          })
                        }
                        className="text-sm font-medium"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs mb-1">Budget (₹)</Label>
                      <Input
                        type="number"
                        value={detailEditForm.budget}
                        onChange={(e) =>
                          setDetailEditForm({
                            ...detailEditForm,
                            budget: e.target.value,
                          })
                        }
                        className="text-sm font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <Label className="text-xs mb-1">Requirements</Label>
                    <Textarea
                      value={detailEditForm.requirements}
                      onChange={(e) =>
                        setDetailEditForm({
                          ...detailEditForm,
                          requirements: e.target.value,
                        })
                      }
                      rows={3}
                      className="text-sm font-medium"
                    />
                  </div>
                </div>
              ) : (
                <>
                  {[
                    ["Contact", detailLead.contact || detailLead.clientName],
                    ["Phone", detailLead.phone],
                    ["Email", detailLead.email],
                    [
                      "Service Type",
                      detailLead.serviceType || detailLead.projectType,
                    ],
                    ["Source", detailLead.leadSource || "—"],
                    ["Referrer", detailLead.referrerName || "—"],
                    ["Status", detailLead.status],
                    ["Follow-up", detailLead.followUp || "—"],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="flex justify-between py-2 border-b border-border/50"
                    >
                      <span className="text-muted-foreground text-sm">{label}</span>
                      <span className="font-medium text-sm text-card-foreground text-right max-w-[60%]">
                        {label === "Status" ? (
                          <Badge
                            className={cn(
                              "text-[10px]",
                              LEAD_STATUS_COLORS[value] ||
                                "bg-gray-100 text-gray-600"
                            )}
                          >
                            {value}
                          </Badge>
                        ) : (
                          value || "—"
                        )}
                      </span>
                    </div>
                  ))}

                  {detailLead.requirements && (
                    <div className="mt-3">
                      <p className="text-xs font-semibold text-card-foreground mb-1">
                        Requirements
                      </p>
                      <p className="text-sm text-muted-foreground bg-surface-variant rounded-lg p-3 whitespace-pre-wrap">
                        {detailLead.requirements}
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>

              <div className="mt-4">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-semibold text-card-foreground">
                    Communication Logs ({detailLead.communicationLogs?.length || 0})
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setDetailShowLogForm(!detailShowLogForm);
                      setDetailLogForm({
                        date: new Date().toISOString().split("T")[0],
                        type: "Call",
                        notes: "",
                      });
                    }}
                  >
                    <FaPlus className="mr-1 text-xs" /> Add
                  </Button>
                </div>

                {detailShowLogForm && (
                  <Card className="mb-3 bg-surface-variant border-border">
                    <CardContent className="p-3 space-y-2">
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <Label className="text-xs mb-1">Date</Label>
                          <Input
                            type="date"
                            value={detailLogForm.date}
                            onChange={(e) =>
                              setDetailLogForm({
                                ...detailLogForm,
                                date: e.target.value,
                              })
                            }
                            className="text-xs"
                          />
                        </div>
                        <div className="flex-1">
                          <Label className="text-xs mb-1">Type</Label>
                          <select
                            value={detailLogForm.type}
                            onChange={(e) =>
                              setDetailLogForm({
                                ...detailLogForm,
                                type: e.target.value,
                              })
                            }
                            className="w-full border border-border bg-transparent text-card-foreground rounded-lg px-2 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                          >
                            <option>Call</option>
                            <option>Email</option>
                            <option>WhatsApp</option>
                            <option>Meeting</option>
                            <option>Note</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <Label className="text-xs mb-1">Notes</Label>
                        <Textarea
                          placeholder="Enter notes..."
                          rows={2}
                          value={detailLogForm.notes}
                          onChange={(e) =>
                            setDetailLogForm({
                              ...detailLogForm,
                              notes: e.target.value,
                            })
                          }
                          className="text-xs"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setDetailShowLogForm(false)}
                        >
                          Cancel
                        </Button>
                        <Button size="sm" onClick={handleDetailLogSubmit}>
                          Save Log
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {detailLead.communicationLogs?.length > 0 ? (
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {detailLead.communicationLogs
                      .slice()
                      .reverse()
                      .map((log, i) => (
                        <div
                          key={i}
                          className="bg-surface-variant rounded-lg p-3 text-xs"
                        >
                          <div className="flex justify-between mb-1">
                            <span className="text-muted-foreground">
                              {log.date}
                            </span>
                            <Badge variant="secondary" className="text-[10px]">
                              {log.type}
                            </Badge>
                          </div>
                          <p className="text-card-foreground">{log.notes}</p>
                        </div>
                      ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground text-center py-4">
                    No communication logs yet.
                  </p>
                )}
              </div>

            <DialogFooter className="mt-4 flex justify-between items-center">
              {isDetailEditing ? (
                <>
                  <Button
                    variant="outline"
                    onClick={() => setIsDetailEditing(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleDetailSave}
                    className="bg-success hover:bg-success/90 text-white"
                  >
                    Save Details
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setDetailLead(null);
                      setDetailShowLogForm(false);
                    }}
                  >
                    Close
                  </Button>
                  <Button
                    onClick={() => setIsDetailEditing(true)}
                    className="bg-warning hover:bg-warning/90 text-white"
                  >
                    <FaEdit className="mr-1" /> Edit Details
                  </Button>
                </>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Conversion Dialog */}
      {convertLead && (
        <Dialog
          open={!!convertLead}
          onOpenChange={(open) => {
            if (!open) setConvertLead(null);
          }}
        >
          <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Convert Lead</DialogTitle>
              <DialogDescription>
                Converting <strong>{convertLead.company}</strong>
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <div className="bg-surface-variant rounded-lg p-3 space-y-1">
                <p className="text-xs text-muted-foreground">
                  Contact:{" "}
                  <span className="font-medium text-card-foreground">
                    {convertLead.contact || convertLead.clientName}
                  </span>
                </p>
                <p className="text-xs text-muted-foreground">
                  Service:{" "}
                  <span className="font-medium text-card-foreground">
                    {convertLead.serviceType || convertLead.projectType}
                  </span>
                </p>
                <p className="text-xs text-muted-foreground">
                  Source:{" "}
                  <span className="font-medium text-card-foreground">
                    {convertLead.leadSource || "—"}
                  </span>
                </p>
              </div>

              <div>
                <Label className="mb-1">Requirements</Label>
                <Textarea
                  value={convertForm.requirements}
                  onChange={(e) =>
                    setConvertForm({
                      ...convertForm,
                      requirements: e.target.value,
                    })
                  }
                  rows={3}
                  placeholder="Enter or update requirements..."
                />
              </div>
              <div>
                <Label className="mb-1">Deadline</Label>
                <Input
                  type="date"
                  value={convertForm.deadline}
                  onChange={(e) =>
                    setConvertForm({
                      ...convertForm,
                      deadline: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <Label className="mb-1">Budget</Label>
                <Input
                  type="text"
                  placeholder="e.g. 50000"
                  value={convertForm.budget}
                  onChange={(e) =>
                    setConvertForm({ ...convertForm, budget: e.target.value })
                  }
                />
              </div>
            </div>
            <DialogFooter className="mt-4">
              <Button
                variant="outline"
                onClick={() => setConvertLead(null)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleConvertSubmit}
                className="bg-success hover:bg-success/90 text-white"
              >
                Convert & Save
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Add/Edit Project Dialog */}
      {showSvcForm && (
        <Dialog
          open={showSvcForm}
          onOpenChange={(open) => {
            if (!open) {
              setShowSvcForm(false);
              setEditingSvc(null);
            }
          }}
        >
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingSvc ? "Edit" : "New"} Project
              </DialogTitle>
            </DialogHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveSvc();
              }}
              className="space-y-4 mt-2"
            >
              <div>
                <Label className="mb-1">Service Type *</Label>
                <select
                  name="service"
                  value={svcForm.service}
                  onChange={(e) =>
                    setSvcForm({ ...svcForm, service: e.target.value })
                  }
                  className="w-full border border-border bg-transparent text-card-foreground rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                >
                  <option>Website</option>
                  <option>Software</option>
                  <option>SEO</option>
                  <option>Marketing</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="mb-1">Client Name *</Label>
                  <Input
                    name="client"
                    value={svcForm.client}
                    onChange={(e) =>
                      setSvcForm({ ...svcForm, client: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <Label className="mb-1">Company Name</Label>
                  <Input
                    name="company"
                    value={svcForm.company}
                    onChange={(e) =>
                      setSvcForm({ ...svcForm, company: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="mb-1">Project *</Label>
                  <Input
                    name="project"
                    value={svcForm.project}
                    onChange={(e) =>
                      setSvcForm({ ...svcForm, project: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <Label className="mb-1">Assigned Employee</Label>
                  <Input
                    name="employee"
                    value={svcForm.employee}
                    onChange={(e) =>
                      setSvcForm({ ...svcForm, employee: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label className="mb-1">Budget</Label>
                  <Input
                    type="number"
                    name="budget"
                    value={svcForm.budget}
                    onChange={(e) => {
                      const v = e.target.value;
                      const adv = Number(svcForm.advance) || 0;
                      setSvcForm({
                        ...svcForm,
                        budget: v,
                        remaining: Math.max(Number(v) - adv, 0),
                      });
                    }}
                  />
                </div>
                <div>
                  <Label className="mb-1">Advance</Label>
                  <Input
                    type="number"
                    name="advance"
                    value={svcForm.advance}
                    onChange={(e) => {
                      const v = e.target.value;
                      const bud = Number(svcForm.budget) || 0;
                      setSvcForm({
                        ...svcForm,
                        advance: v,
                        remaining: Math.max(bud - Number(v), 0),
                      });
                    }}
                  />
                </div>
                <div>
                  <Label className="mb-1">Remaining</Label>
                  <Input
                    type="number"
                    value={svcForm.remaining}
                    readOnly
                    className="opacity-70"
                  />
                </div>
              </div>
              <div>
                <Label className="mb-1">Deadline</Label>
                <Input
                  type="date"
                  name="deadline"
                  value={svcForm.deadline}
                  onChange={(e) =>
                    setSvcForm({ ...svcForm, deadline: e.target.value })
                  }
                />
              </div>
              <div>
                <Label className="mb-1">Requirements</Label>
                <Textarea
                  name="requirements"
                  value={svcForm.requirements}
                  onChange={(e) =>
                    setSvcForm({
                      ...svcForm,
                      requirements: e.target.value,
                    })
                  }
                  rows={3}
                  placeholder="Describe project requirements..."
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Communication Logs</Label>
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    onClick={() =>
                      setSvcForm({
                        ...svcForm,
                        communicationLogs: [
                          ...(svcForm.communicationLogs || []),
                          {
                            date: new Date().toISOString().split("T")[0],
                            type: "Note",
                            notes: "",
                          },
                        ],
                      })
                    }
                  >
                    + Add Log
                  </Button>
                </div>
                {(svcForm.communicationLogs || []).length > 0 ? (
                  <div className="max-h-40 overflow-y-auto space-y-2 border border-border rounded-lg p-3">
                    {svcForm.communicationLogs.map((log, i) => (
                      <div
                        key={i}
                        className="bg-surface-variant rounded-lg p-3 space-y-2"
                      >
                        <div className="flex gap-2">
                          <Input
                            type="date"
                            value={log.date}
                            onChange={(e) => {
                              const updated = [...svcForm.communicationLogs];
                              updated[i] = {
                                ...updated[i],
                                date: e.target.value,
                              };
                              setSvcForm({
                                ...svcForm,
                                communicationLogs: updated,
                              });
                            }}
                            className="flex-1 text-xs"
                          />
                          <select
                            value={log.type}
                            onChange={(e) => {
                              const updated = [...svcForm.communicationLogs];
                              updated[i] = {
                                ...updated[i],
                                type: e.target.value,
                              };
                              setSvcForm({
                                ...svcForm,
                                communicationLogs: updated,
                              });
                            }}
                            className="border border-border bg-transparent text-card-foreground rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                          >
                            <option>Call</option>
                            <option>Email</option>
                            <option>Meeting</option>
                            <option>Note</option>
                            <option>Other</option>
                          </select>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              const updated =
                                svcForm.communicationLogs.filter(
                                  (_, j) => j !== i
                                );
                              setSvcForm({
                                ...svcForm,
                                communicationLogs: updated,
                              });
                            }}
                            className="text-danger hover:text-danger/80 text-xs px-1"
                          >
                            Remove
                          </Button>
                        </div>
                        <Input
                          type="text"
                          placeholder="Communication notes..."
                          value={log.notes}
                          onChange={(e) => {
                            const updated = [...svcForm.communicationLogs];
                            updated[i] = {
                              ...updated[i],
                              notes: e.target.value,
                            };
                            setSvcForm({
                              ...svcForm,
                              communicationLogs: updated,
                            });
                          }}
                          className="text-xs"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    No communication logs yet.
                  </p>
                )}
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowSvcForm(false);
                    setEditingSvc(null);
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {editingSvc ? "Update" : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}

      {/* Project Detail Dialog */}
      {selectedSvc && (
        <Dialog
          open={!!selectedSvc}
          onOpenChange={(open) => {
            if (!open) setSelectedSvc(null);
          }}
        >
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader className="flex flex-row items-center justify-between">
              <DialogTitle>Project Details</DialogTitle>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSelectedSvc(null);
                    setEditingSvc(selectedSvc);
                    setSvcForm({
                      client: "",
                      company: "",
                      project: "",
                      employee: "",
                      service: "Website",
                      status: "Thinking",
                      budget: "",
                      advance: "",
                      remaining: "",
                      deadline: "",
                      requirements: "",
                      communicationLogs: [],
                      ...selectedSvc,
                    });
                    setShowSvcForm(true);
                  }}
                  className="text-primary"
                >
                  <FaEdit className="mr-1" /> Edit
                </Button>
              </div>
            </DialogHeader>
            <div className="space-y-2 mt-4">
              {[
                ["Service", selectedSvc.service],
                ["Status", selectedSvc.status],
                ["Client", selectedSvc.client],
                ["Company", selectedSvc.company || "—"],
                ["Project", selectedSvc.project],
                ["Employee", selectedSvc.employee || "Unassigned"],
                [
                  "Budget",
                  `₹${Number(selectedSvc.budget || 0).toLocaleString()}`,
                ],
                [
                  "Advance",
                  `₹${Number(selectedSvc.advance || 0).toLocaleString()}`,
                ],
                [
                  "Remaining",
                  `₹${Number(selectedSvc.remaining || 0).toLocaleString()}`,
                ],
                ["Deadline", selectedSvc.deadline || "Not set"],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between py-2 border-b border-border/50"
                >
                  <span className="text-muted-foreground text-sm">
                    {label}
                  </span>
                  <span className="font-medium text-sm text-card-foreground">
                    {value}
                  </span>
                </div>
              ))}
              {selectedSvc.requirements && (
                <div className="mt-4">
                  <p className="text-xs font-semibold text-card-foreground mb-1">
                    Requirements
                  </p>
                  <p className="text-sm text-muted-foreground bg-surface-variant rounded-lg p-3 whitespace-pre-wrap">
                    {selectedSvc.requirements}
                  </p>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setSelectedSvc(null)}
              >
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </MainLayout>
  );
}

export default Leads;
