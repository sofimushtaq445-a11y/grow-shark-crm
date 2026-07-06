import { useEffect, useState, useCallback } from "react";
import { useLocation } from "react-router-dom";
import MainLayout from "../layout/MainLayout";
import AddLeadModal from "../components/AddLeadModal";
import { motion, AnimatePresence } from "framer-motion";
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
  FaCalendarAlt,
  FaRupeeSign,
  FaFileAlt,
  FaUser,
  FaBriefcase,
  FaFilter,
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
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [expandedCards, setExpandedCards] = useState({});

  const [showLeadModal, setShowLeadModal] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [detailLead, setDetailLead] = useState(null);
  const [convertLead, setConvertLead] = useState(null);
  const [convertForm, setConvertForm] = useState({
    deadline: "",
    budget: "",
    advance: "",
    remaining: 0,
    requirements: "",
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
          advance: convertForm.advance,
          remaining: convertForm.remaining,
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
    if (detailEditForm.followUp) {
      const selectedDate = new Date(detailEditForm.followUp);
      selectedDate.setHours(0, 0, 0, 0);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        alert("Please put correct date");
        return;
      }
    }
    if (detailEditForm.phone && /[a-zA-Z]/.test(detailEditForm.phone)) {
      alert("Mobile number can only contain numbers.");
      return;
    }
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
          {/* Desktop Search + Filter Bar (hidden on mobile) */}
          <div className="hidden lg:grid lg:grid-cols-6 gap-3">
            <div className="lg:col-span-2">
              <Input
                type="text"
                placeholder="Search company, contact, service..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-11 text-base bg-background"
              />
            </div>
            <div>
              <select
                value={filterService}
                onChange={(e) => setFilterService(e.target.value)}
                className="w-full border border-border bg-background text-card-foreground rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all h-11"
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
                className="w-full border border-border bg-background text-card-foreground rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all h-11"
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
                className="w-full h-11 text-base bg-background"
              />
              <Input
                type="number"
                placeholder="Max ₹"
                value={filterBudgetMax}
                onChange={(e) => setFilterBudgetMax(e.target.value)}
                className="w-full h-11 text-base bg-background"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={sortField}
                onChange={(e) => setSortField(e.target.value)}
                className="flex-1 border border-border bg-background text-card-foreground rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all h-11"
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
                className="px-3 h-11 border-border bg-card text-foreground"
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
                  className="text-danger hover:bg-danger/10 h-11 border-danger/20"
                >
                  Clear
                </Button>
              )}
            </div>
          </div>

          {/* Mobile Search + Filter Trigger Row (visible on mobile) */}
          <div className="flex lg:hidden flex-col gap-3">
            <div className="flex gap-2 w-full">
              <div className="flex-1">
                <Input
                  type="text"
                  placeholder="Search leads..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full h-11 text-base bg-background"
                />
              </div>
              <Button
                variant={hasActiveFilters ? "default" : "outline"}
                className="h-11 px-3 gap-1.5 flex items-center justify-center min-w-[44px] border-border bg-card text-foreground"
                onClick={() => setShowMobileFilters(true)}
              >
                <FaFilter className="text-xs text-muted-foreground" />
                <span className="hidden xs:inline">Filters</span>
                {hasActiveFilters && (
                  <Badge variant="secondary" className="px-1.5 py-0 text-[10px] bg-primary text-white">
                    !
                  </Badge>
                )}
              </Button>
              <Button
                variant="outline"
                className="h-11 px-3 min-w-[44px] border-border bg-card text-foreground"
                onClick={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
              >
                {sortDir === "asc" ? <FaSortAmountUp /> : <FaSortAmountDown />}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Mobile Filter Drawer / Bottom Sheet */}
      <AnimatePresence>
        {showMobileFilters && (
          <div className="fixed inset-0 z-50 lg:hidden flex items-end justify-center bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0"
              onClick={() => setShowMobileFilters(false)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative w-full max-w-lg bg-card border-t border-border rounded-t-2xl p-6 shadow-elevation-4 z-10 flex flex-col max-h-[85vh] overflow-hidden"
            >
              {/* Drawer Handle */}
              <div className="flex justify-center mb-3">
                <div className="w-12 h-1.5 bg-muted rounded-full cursor-pointer" onClick={() => setShowMobileFilters(false)} />
              </div>
              
              <div className="flex items-center justify-between pb-3 border-b border-border mb-4">
                <h3 className="text-lg font-bold text-foreground">Filter & Sort Leads</h3>
                {hasActiveFilters && (
                  <button
                    onClick={() => {
                      clearFilters();
                      setShowMobileFilters(false);
                    }}
                    className="text-sm font-semibold text-danger hover:underline"
                  >
                    Clear All
                  </button>
                )}
              </div>

              <div className="space-y-4 overflow-y-auto flex-1 pb-6">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Service Type</label>
                  <select
                    value={filterService}
                    onChange={(e) => setFilterService(e.target.value)}
                    className="w-full border border-border bg-background text-card-foreground rounded-xl px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-primary/30 h-12"
                  >
                    <option value="">All Services</option>
                    <option value="Website">Website</option>
                    <option value="Software">Software</option>
                    <option value="SEO">SEO</option>
                    <option value="Marketing">Digital Marketing</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Status</label>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="w-full border border-border bg-background text-card-foreground rounded-xl px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-primary/30 h-12"
                  >
                    <option value="">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Follow-up">Follow-up</option>
                    <option value="Converted">Converted</option>
                    <option value="Not Interested">Not Interested</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Budget Range (₹)</label>
                  <div className="flex gap-3">
                    <Input
                      type="number"
                      placeholder="Min ₹"
                      value={filterBudgetMin}
                      onChange={(e) => setFilterBudgetMin(e.target.value)}
                      className="w-full h-12 text-base bg-background"
                    />
                    <Input
                      type="number"
                      placeholder="Max ₹"
                      value={filterBudgetMax}
                      onChange={(e) => setFilterBudgetMax(e.target.value)}
                      className="w-full h-12 text-base bg-background"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Sort Field</label>
                  <select
                    value={sortField}
                    onChange={(e) => setSortField(e.target.value)}
                    className="w-full border border-border bg-background text-card-foreground rounded-xl px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-primary/30 h-12"
                  >
                    <option value="company">Company</option>
                    <option value="budget">Budget</option>
                    <option value="dateAdded">Date Added</option>
                    <option value="status">Status</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-border mt-auto flex gap-3">
                <Button
                  className="w-full h-12 text-base font-semibold"
                  onClick={() => setShowMobileFilters(false)}
                >
                  Apply Filters
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Table & Cards List Container */}
      {loading ? (
        <div className="text-center py-16 text-muted-foreground text-base">
          <div className="inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-2"></div>
          <p>Loading leads...</p>
        </div>
      ) : filtered.length === 0 ? (
        <Card className="bg-card border-border shadow-card">
          <CardContent className="py-16 text-center text-muted-foreground">
            No items found.
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Desktop Table View (hidden on mobile) */}
          <div className="hidden lg:block">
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
                      <TableHead className="text-center font-semibold text-xs uppercase tracking-wider">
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
                          <TableCell className="font-medium text-card-foreground text-sm">
                            {item.company || "—"}
                          </TableCell>
                          <TableCell className="text-card-foreground text-sm">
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
                          <TableCell className="text-card-foreground text-sm">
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
                                          advance: "",
                                          remaining: 0,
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
          </div>

          {/* Mobile Card List View (hidden on desktop) */}
          <div className="lg:hidden space-y-3.5 pb-6">
            {filtered.map((item) => {
              const id = item._id || item.id;
              const isExpanded = !!expandedCards[id];
              const isLead = item._type === "lead";
              const svc = isLead
                ? item.serviceType || item.projectType || "Lead"
                : item.service;
              const sc = SERVICE_COLORS[svc] || null;
              const status = item.status || "Pending";

              const toggleCardExpand = (cardId) => {
                setExpandedCards(prev => ({
                  ...prev,
                  [cardId]: !prev[cardId]
                }));
              };

              return (
                <motion.div
                  key={id}
                  layout
                  className="bg-card border border-border rounded-xl p-4 shadow-card hover:shadow-elevation-1 transition-all active:scale-[0.99] cursor-pointer"
                  onClick={() => toggleCardExpand(id)}
                >
                  <div className="flex justify-between items-start">
                    <div className="min-w-0">
                      <h4 className="font-bold text-base text-card-foreground truncate">
                        {item.company || "—"}
                      </h4>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        {isLead ? item.contact || item.clientName || "—" : item.client || "—"}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      {sc ? (
                        <Badge className={cn("text-[10px] gap-1 px-2 py-0.5", sc.bg, sc.text)}>
                          {sc.icon}
                          {svc}
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="text-[10px] gap-1 px-2 py-0.5">
                          <FaUsers className="text-[8px]" />
                          Lead
                        </Badge>
                      )}
                      <Badge className={cn("text-[10px] px-2 py-0.5", LEAD_STATUS_COLORS[status] || "bg-gray-100 text-gray-600")}>
                        {status}
                      </Badge>
                    </div>
                  </div>

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="mt-4 pt-4 border-t border-border/60 space-y-3 cursor-default"
                        onClick={(e) => e.stopPropagation()} // prevent collapsing on clicking internal elements
                      >
                        <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
                          <div>
                            <span className="text-muted-foreground text-xs block font-medium">Budget</span>
                            <span className="font-semibold text-card-foreground">₹{Number(item.budget || 0).toLocaleString()}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground text-xs block font-medium">Follow-up / Deadline</span>
                            <span className="text-card-foreground font-medium">{item.followUp || item.deadline || "—"}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground text-xs block font-medium">Lead Source</span>
                            <span className="text-card-foreground">{isLead ? item.leadSource || "—" : "Direct"}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground text-xs block font-medium">Added On</span>
                            <span className="text-card-foreground">{item.dateAdded || "—"}</span>
                          </div>
                        </div>

                        {item.requirements && (
                          <div className="bg-surface-variant rounded-lg p-2.5 text-xs">
                            <span className="text-muted-foreground block font-medium mb-1">Requirements</span>
                            <p className="text-card-foreground whitespace-pre-wrap">{item.requirements}</p>
                          </div>
                        )}

                        <div className="flex justify-end gap-2 pt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-10 text-xs px-3 font-medium active:scale-95 transition-all border-border text-foreground"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRowClick(e, item);
                            }}
                          >
                            Details
                          </Button>

                          {isLead && item.status !== "Converted" && (
                            <Button
                              variant="default"
                              size="sm"
                              className="h-10 text-xs px-3 font-medium bg-success hover:bg-success/90 text-white active:scale-95 transition-all"
                              onClick={(e) => {
                                e.stopPropagation();
                                setConvertLead(item);
                                setConvertForm({
                                  deadline: "",
                                  budget: "",
                                  advance: "",
                                  remaining: 0,
                                  requirements: item.requirements || "",
                                  communicationLogs: [],
                                });
                              }}
                            >
                              Convert
                            </Button>
                          )}

                          <Button
                            variant="outline"
                            size="sm"
                            className="h-10 text-xs px-3 font-medium text-danger hover:bg-danger/10 border-danger/20 active:scale-95 transition-all"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (isLead) handleDeleteLead(item._id);
                              else handleDeleteSvc(item.id);
                            }}
                          >
                            Delete
                          </Button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </>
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
          <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto p-0 rounded-2xl overflow-hidden border border-border shadow-2xl bg-card transition-all">
            {/* Header Block with Logo & Branding */}
            <div className="relative p-6 pb-4 border-b border-border bg-gradient-to-r from-success/10 via-emerald-500/5 to-transparent flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src={logo} alt="GrowSharks Logo" className="h-10 w-auto object-contain" />
                <div>
                  <DialogTitle className="text-xl font-bold tracking-tight text-card-foreground">
                    Convert Lead
                  </DialogTitle>
                  <p className="text-xs text-muted-foreground mt-0.5 font-medium">
                    Converting <span className="font-semibold text-foreground">{convertLead.company}</span>
                  </p>
                </div>
              </div>
              
              <div className="bg-success/10 text-success p-2.5 rounded-xl border border-success/20">
                <FaExchangeAlt className="h-4 w-4 animate-pulse" />
              </div>
            </div>

            <div className="p-6 space-y-5">
              {/* Lead Summary Card (Glassmorphic look) */}
              <div className="bg-muted/50 rounded-xl p-4 border border-border/60 grid grid-cols-2 gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                    <FaUser className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Contact</p>
                    <p className="font-medium text-foreground truncate max-w-[140px]">
                      {convertLead.contact || convertLead.clientName}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-warning/10 text-warning">
                    <FaBriefcase className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Service</p>
                    <p className="font-medium text-foreground truncate max-w-[140px]">
                      {convertLead.serviceType || convertLead.projectType}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 col-span-2 border-t border-border/40 pt-2.5 mt-0.5">
                  <div className="p-1.5 rounded-lg bg-secondary/10 text-secondary">
                    <FaGlobe className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Lead Source</p>
                    <p className="font-medium text-foreground">
                      {convertLead.leadSource || "Direct / Organic"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Requirements Input */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <FaFileAlt className="text-muted-foreground h-3.5 w-3.5" /> Requirements
                </Label>
                <Textarea
                  value={convertForm.requirements}
                  onChange={(e) =>
                    setConvertForm({
                      ...convertForm,
                      requirements: e.target.value,
                    })
                  }
                  rows={3}
                  className="rounded-xl border-border focus-visible:ring-emerald-500/20 focus-visible:border-emerald-500 text-sm py-2 px-3 placeholder:text-muted-foreground bg-card text-foreground"
                  placeholder="Summarize project requirements and deliverables..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Deadline Input */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <FaCalendarAlt className="text-muted-foreground h-3.5 w-3.5" /> Project Deadline
                  </Label>
                  <Input
                    type="date"
                    value={convertForm.deadline}
                    onChange={(e) =>
                      setConvertForm({
                        ...convertForm,
                        deadline: e.target.value,
                      })
                    }
                    className="rounded-xl border-border focus-visible:ring-emerald-500/20 focus-visible:border-emerald-500 text-sm py-2 px-3 bg-card text-foreground"
                  />
                </div>

                {/* Budget Input */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <FaRupeeSign className="text-muted-foreground h-3.5 w-3.5" /> Total Budget
                  </Label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-semibold">₹</span>
                    <Input
                      type="number"
                      placeholder="e.g. 50000"
                      value={convertForm.budget}
                      onChange={(e) => {
                        const b = e.target.value;
                        const adv = convertForm.advance || "";
                        setConvertForm({
                          ...convertForm,
                          budget: b === "" ? "" : Number(b),
                          remaining: Math.max((Number(b) || 0) - (Number(adv) || 0), 0)
                        });
                      }}
                      className="pl-7 rounded-xl border-border focus-visible:ring-emerald-500/20 focus-visible:border-emerald-500 text-sm py-2 px-3 font-semibold text-card-foreground bg-card"
                    />
                  </div>
                </div>

                {/* Advance Payment Input */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <FaRupeeSign className="text-muted-foreground h-3.5 w-3.5" /> Advance Paid
                  </Label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-semibold">₹</span>
                    <Input
                      type="number"
                      placeholder="e.g. 10000"
                      value={convertForm.advance}
                      onChange={(e) => {
                        const adv = e.target.value;
                        const b = convertForm.budget || "";
                        setConvertForm({
                          ...convertForm,
                          advance: adv === "" ? "" : Number(adv),
                          remaining: Math.max((Number(b) || 0) - (Number(adv) || 0), 0)
                        });
                      }}
                      className="pl-7 rounded-xl border-border focus-visible:ring-emerald-500/20 focus-visible:border-emerald-500 text-sm py-2 px-3 font-semibold text-emerald-600 dark:text-emerald-400 bg-card"
                    />
                  </div>
                </div>

                {/* Unpaid / Remaining Output */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <FaRupeeSign className="text-muted-foreground h-3.5 w-3.5" /> Unpaid Balance
                  </Label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-semibold">₹</span>
                    <Input
                      type="text"
                      readOnly
                      value={Number(convertForm.remaining || 0).toLocaleString()}
                      className="pl-7 rounded-xl border-border text-sm py-2 px-3 font-semibold text-amber-600 dark:text-amber-400 bg-muted/30 opacity-80 cursor-not-allowed"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Footer with actions */}
            <div className="bg-muted/30 p-4 border-t border-border flex justify-end gap-2.5">
              <Button
                variant="outline"
                onClick={() => setConvertLead(null)}
                className="rounded-xl border-border hover:bg-muted/80 text-muted-foreground hover:text-foreground text-sm font-medium px-4 h-10 transition-colors"
              >
                Cancel
              </Button>
              <Button
                onClick={handleConvertSubmit}
                className="rounded-xl bg-success hover:bg-success/95 text-white font-medium text-sm px-5 h-10 transition-all shadow-md shadow-success/15 flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
              >
                Convert & Save Project
              </Button>
            </div>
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
      {/* Mobile Floating Action Button (FAB) */}
      <button
        onClick={() => {
          setEditingLead(null);
          setShowLeadModal(true);
        }}
        className="fixed bottom-20 right-4 z-30 lg:hidden w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center shadow-elevation-3 active:scale-95 hover:scale-105 transition-all hover:bg-primary/90"
        aria-label="Add Lead"
      >
        <FaPlus className="text-xl" />
      </button>
    </MainLayout>
  );
}

export default Leads;
