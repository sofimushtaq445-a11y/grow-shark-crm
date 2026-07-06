import { useState, useEffect } from "react";
import MainLayout from "../layout/MainLayout";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { FaFileExcel, FaFilePdf, FaSearch } from "react-icons/fa";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Badge } from "../components/ui/badge";

import { getLeads } from "../api/leadApi";
import { getMeetings } from "../api/meetingApi";
import { getProjects } from "../api/projectApi";
import { getPayments } from "../api/paymentApi";

function Reports() {
  const [leads, setLeads] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [projects, setProjects] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Tabs: 'leads' | 'projects' | 'payments'
  const [activeTab, setActiveTab] = useState("leads");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const [leadsRes, meetingsRes, projectsRes, paymentsRes] = await Promise.all([
        getLeads(),
        getMeetings(),
        getProjects(),
        getPayments(),
      ]);

      const leadsList = leadsRes.data.leads || leadsRes.data || [];
      setLeads(leadsList);
      setMeetings(meetingsRes.data.meetings || meetingsRes.data || []);
      setPayments(paymentsRes.data.payments || paymentsRes.data || []);

      // Merging Projects logic exactly like Projects.jsx
      const convertedLeads = [];
      leadsList
        .filter((l) => l.status === "Converted")
        .forEach((l) => {
          convertedLeads.push({
            _id: l._id,
            client: l.contact || l.clientName || "Unknown",
            project: l.serviceType || l.service || l.projectType || "Project",
            serviceType: l.serviceType || l.service || l.projectType || "-",
            budget: l.convertedBudget || l.budget || 0,
            advance: 0,
            remaining: l.convertedBudget || l.budget || 0,
            deadline: l.convertedDeadline || l.deadline || null,
            status: l.projectStatus || "In Progress",
            source: "lead",
          });
        });

      const backendProjects = [];
      const bProjects = projectsRes.data.projects || projectsRes.data || [];
      bProjects.forEach((p) => {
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
        });
      });

      let localProjects = [];
      try {
        const stored = JSON.parse(localStorage.getItem("projects_special") || "[]");
        localProjects = Array.isArray(stored) ? stored.map((p, i) => ({
          _id: p._id || `local-${i}`,
          client: p.client || p.clientName || "Unknown",
          project: p.project || p.projectName || "Project",
          serviceType: p.serviceType || p.type || "-",
          budget: p.budget || 0,
          advance: 0,
          remaining: p.budget || 0,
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
            });
          });
        } catch {}
      });

      setProjects([...convertedLeads, ...backendProjects, ...localProjects, ...serviceProjects]);
    } catch (error) {
      console.error("Failed to load report data:", error);
    } finally {
      setLoading(false);
    }
  };

  const totalRevenue = payments.reduce((sum, p) => sum + Number(p.paid || p.total || 0), 0);
  const pendingAmount = payments.reduce((sum, p) => sum + Number(p.remaining || 0), 0);
  const completedPayments = payments.filter((p) => p.status === "Paid").length;
  const pendingPayments = payments.filter((p) => p.status !== "Paid").length;

  const exportExcel = () => {
    const wb = XLSX.utils.book_new();

    // 1. Summary Sheet
    const summaryData = [
      { Metric: "Total Leads", Value: leads.length },
      { Metric: "Total Meetings Scheduled", Value: meetings.length },
      { Metric: "Total Projects", Value: projects.length },
      { Metric: "Total Payments Recorded", Value: payments.length },
      { Metric: "Total Revenue Generated (INR)", Value: totalRevenue },
      { Metric: "Total Outstanding Amount (INR)", Value: pendingAmount },
      { Metric: "Completed Payments Count", Value: completedPayments },
      { Metric: "Pending Payments Count", Value: pendingPayments },
    ];
    const wsSummary = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, wsSummary, "Summary Overview");

    // 2. Leads Sheet
    const leadsData = leads.map(l => ({
      "Lead ID": l.leadId || l._id,
      "Client Name": l.clientName || l.contact || "",
      "Company": l.company || "",
      "Email": l.email || "",
      "Phone": l.phone || "",
      "Service Type": l.serviceType || "",
      "Source": l.leadSource || "",
      "Budget (INR)": l.budget || 0,
      "Status": l.status || "New",
      "Follow Up Date": l.followUp || "",
      "Created At": new Date(l.createdAt).toLocaleDateString("en-IN")
    }));
    const wsLeads = XLSX.utils.json_to_sheet(leadsData);
    XLSX.utils.book_append_sheet(wb, wsLeads, "Leads Report");

    // 3. Projects Sheet
    const projectsData = projects.map(p => ({
      "Client Name": p.client || "",
      "Project Name": p.project || "",
      "Service Type": p.service || "",
      "Budget (INR)": p.budget || 0,
      "Advance Paid (INR)": p.advance || 0,
      "Outstanding (INR)": p.remaining || 0,
      "Status": p.status || "Active",
      "Created At": new Date(p.createdAt).toLocaleDateString("en-IN")
    }));
    const wsProjects = XLSX.utils.json_to_sheet(projectsData);
    XLSX.utils.book_append_sheet(wb, wsProjects, "Projects Report");

    // 4. Payments Sheet
    const paymentsData = payments.map(pay => ({
      "Invoice No": pay.invoiceNo || "",
      "Client Name": pay.clientName || "",
      "Total Amount (INR)": pay.total || 0,
      "Paid Amount (INR)": pay.paid || 0,
      "Remaining Amount (INR)": pay.remaining || 0,
      "Status": pay.status || "Unpaid",
      "Date": new Date(pay.date).toLocaleDateString("en-IN")
    }));
    const wsPayments = XLSX.utils.json_to_sheet(paymentsData);
    XLSX.utils.book_append_sheet(wb, wsPayments, "Payments Report");

    const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8" }), "GrowSharks_CRM_Detailed_Report.xlsx");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20); 
    doc.setTextColor(27, 59, 90);
    doc.setFont(undefined, "bold");
    doc.text("GrowSharks CRM Analytics Report", 14, 20);

    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.setFont(undefined, "normal");
    doc.text(`Generated on: ${new Date().toLocaleString("en-IN")}`, 14, 25);

    autoTable(doc, { 
      startY: 32, 
      head: [["Overview Metrics", "Value"]], 
      body: [
        ["Total Leads", leads.length], 
        ["Meetings Scheduled", meetings.length], 
        ["Projects Initiated", projects.length], 
        ["Payments Tracked", payments.length], 
        ["Total Revenue (INR)", `₹${totalRevenue.toLocaleString("en-IN")}`], 
        ["Outstanding Pending (INR)", `₹${pendingAmount.toLocaleString("en-IN")}`], 
        ["Completed Payments", completedPayments], 
        ["Pending Payments", pendingPayments]
      ], 
      styles: { halign: "left", fontSize: 10, cellPadding: 5 }, 
      headStyles: { fillColor: [27, 59, 90], fontStyle: "bold" } 
    });

    doc.save("GrowSharks_CRM_Analytics_Report.pdf");
  };

  const cards = [
    { title: "Total Leads", value: leads.length, className: "bg-blue-600 text-white" },
    { title: "Meetings", value: meetings.length, className: "bg-purple-600 text-white" },
    { title: "Projects", value: projects.length, className: "bg-emerald-600 text-white" },
    { title: "Payments", value: payments.length, className: "bg-amber-600 text-white" },
    { title: "Revenue", value: `₹${totalRevenue.toLocaleString("en-IN")}`, className: "bg-emerald-600 text-white" },
    { title: "Pending", value: `₹${pendingAmount.toLocaleString("en-IN")}`, className: "bg-red-600 text-white" },
    { title: "Completed P.", value: completedPayments, className: "bg-sky-600 text-white" },
    { title: "Pending P.", value: pendingPayments, className: "bg-orange-500 text-white" },
  ];

  // Search Filter
  const getFilteredData = () => {
    const term = searchTerm.toLowerCase().trim();
    if (activeTab === "leads") {
      return leads.filter(l => 
        (l.clientName || l.contact || "").toLowerCase().includes(term) ||
        (l.company || "").toLowerCase().includes(term) ||
        (l.status || "").toLowerCase().includes(term) ||
        (l.serviceType || "").toLowerCase().includes(term)
      );
    } else if (activeTab === "projects") {
      return projects.filter(p => 
        (p.client || "").toLowerCase().includes(term) ||
        (p.project || "").toLowerCase().includes(term) ||
        (p.status || "").toLowerCase().includes(term) ||
        (p.service || "").toLowerCase().includes(term)
      );
    } else {
      return payments.filter(pay => 
        (pay.invoiceNo || "").toLowerCase().includes(term) ||
        (pay.clientName || "").toLowerCase().includes(term) ||
        (pay.status || "").toLowerCase().includes(term)
      );
    }
  };

  const filteredItems = getFilteredData();

  return (
    <MainLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Reports & Analytics</h1>
          <p className="text-muted-foreground mt-1 text-sm">Download spreadsheet and PDF logs based on live CRM data.</p>
        </div>
        {!loading && (
          <div className="flex gap-3">
            <Button onClick={exportExcel} className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg flex items-center gap-2 h-11 px-5 rounded-xl font-semibold">
              <FaFileExcel /> Export Excel
            </Button>
            <Button onClick={exportPDF} className="bg-red-600 hover:bg-red-700 text-white shadow-lg flex items-center gap-2 h-11 px-5 rounded-xl font-semibold">
              <FaFilePdf /> Export PDF
            </Button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="text-center py-20 text-muted-foreground text-sm font-semibold">
          Fetching reports database records...
        </div>
      ) : (
        <div className="space-y-8">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {cards.map((card) => (
              <Card key={card.title} className={`${card.className} border-none shadow-md hover:scale-[1.02] transition-all duration-200 rounded-2xl`}>
                <CardContent className="p-5">
                  <p className="text-xs opacity-90 font-medium uppercase tracking-wider">{card.title}</p>
                  <p className="text-xl sm:text-2xl font-extrabold mt-2">{card.value}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Interactive Reports Table Viewer */}
          <Card className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              {/* Tab Selector */}
              <div className="flex bg-surface-variant p-1 rounded-xl gap-1 shrink-0">
                {["leads", "projects", "payments"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => { setActiveTab(tab); setSearchTerm(""); }}
                    className={`px-4 py-2 text-xs font-semibold rounded-lg capitalize transition-all ${
                      activeTab === tab 
                        ? "bg-white text-blue-600 shadow-sm dark:bg-slate-800 dark:text-blue-400" 
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {tab} ({tab === "leads" ? leads.length : tab === "projects" ? projects.length : payments.length})
                  </button>
                ))}
              </div>

              {/* Search Bar */}
              <div className="relative w-full sm:max-w-xs">
                <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground text-xs" />
                <Input
                  type="text"
                  placeholder={`Search ${activeTab}...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 text-xs h-9 border-border bg-background"
                />
              </div>
            </div>

            {/* Table Area */}
            <div className="overflow-x-auto">
              {filteredItems.length === 0 ? (
                <div className="text-center py-10 text-xs text-muted-foreground">
                  No matching record entries found.
                </div>
              ) : activeTab === "leads" ? (
                <Table>
                  <TableHeader className="bg-surface-variant">
                    <TableRow>
                      <TableHead className="p-4 text-xs font-bold text-muted-foreground">Client Name</TableHead>
                      <TableHead className="p-4 text-xs font-bold text-muted-foreground">Company</TableHead>
                      <TableHead className="p-4 text-xs font-bold text-muted-foreground">Email</TableHead>
                      <TableHead className="p-4 text-xs font-bold text-muted-foreground">Service Type</TableHead>
                      <TableHead className="p-4 text-xs font-bold text-muted-foreground">Budget</TableHead>
                      <TableHead className="p-4 text-xs font-bold text-muted-foreground">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredItems.map((item) => (
                      <TableRow key={item._id}>
                        <TableCell className="p-4 font-semibold text-xs text-foreground">{item.clientName || item.contact}</TableCell>
                        <TableCell className="p-4 text-xs text-muted-foreground">{item.company || "—"}</TableCell>
                        <TableCell className="p-4 text-xs text-muted-foreground">{item.email || "—"}</TableCell>
                        <TableCell className="p-4 text-xs text-muted-foreground">{item.serviceType || "—"}</TableCell>
                        <TableCell className="p-4 font-medium text-xs text-foreground">₹{(item.budget || 0).toLocaleString("en-IN")}</TableCell>
                        <TableCell className="p-4">
                          <Badge className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                            {item.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : activeTab === "projects" ? (
                <Table>
                  <TableHeader className="bg-surface-variant">
                    <TableRow>
                      <TableHead className="p-4 text-xs font-bold text-muted-foreground">Client</TableHead>
                      <TableHead className="p-4 text-xs font-bold text-muted-foreground">Project Name</TableHead>
                      <TableHead className="p-4 text-xs font-bold text-muted-foreground">Service</TableHead>
                      <TableHead className="p-4 text-xs font-bold text-muted-foreground">Budget</TableHead>
                      <TableHead className="p-4 text-xs font-bold text-muted-foreground">Advance</TableHead>
                      <TableHead className="p-4 text-xs font-bold text-muted-foreground">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredItems.map((item) => (
                      <TableRow key={item._id}>
                        <TableCell className="p-4 font-semibold text-xs text-foreground">{item.client}</TableCell>
                        <TableCell className="p-4 text-xs text-muted-foreground">{item.project}</TableCell>
                        <TableCell className="p-4 text-xs text-muted-foreground">{item.service}</TableCell>
                        <TableCell className="p-4 font-medium text-xs text-foreground">₹{(item.budget || 0).toLocaleString("en-IN")}</TableCell>
                        <TableCell className="p-4 font-medium text-xs text-muted-foreground">₹{(item.advance || 0).toLocaleString("en-IN")}</TableCell>
                        <TableCell className="p-4">
                          <Badge className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                            {item.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <Table>
                  <TableHeader className="bg-surface-variant">
                    <TableRow>
                      <TableHead className="p-4 text-xs font-bold text-muted-foreground">Invoice No</TableHead>
                      <TableHead className="p-4 text-xs font-bold text-muted-foreground">Client Name</TableHead>
                      <TableHead className="p-4 text-xs font-bold text-muted-foreground">Total Amount</TableHead>
                      <TableHead className="p-4 text-xs font-bold text-muted-foreground">Paid</TableHead>
                      <TableHead className="p-4 text-xs font-bold text-muted-foreground">Remaining</TableHead>
                      <TableHead className="p-4 text-xs font-bold text-muted-foreground">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredItems.map((item) => (
                      <TableRow key={item._id}>
                        <TableCell className="p-4 font-semibold text-xs text-blue-600 dark:text-blue-400">{item.invoiceNo}</TableCell>
                        <TableCell className="p-4 font-semibold text-xs text-foreground">{item.clientName}</TableCell>
                        <TableCell className="p-4 font-medium text-xs text-foreground">₹{(item.total || 0).toLocaleString("en-IN")}</TableCell>
                        <TableCell className="p-4 font-medium text-xs text-emerald-600">₹{(item.paid || 0).toLocaleString("en-IN")}</TableCell>
                        <TableCell className="p-4 font-medium text-xs text-red-500">₹{(item.remaining || 0).toLocaleString("en-IN")}</TableCell>
                        <TableCell className="p-4">
                          <Badge className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            item.status === "Paid" ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                              : item.status === "Partial" ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                                : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                          }`}>
                            {item.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          </Card>
        </div>
      )}
    </MainLayout>
  );
}

export default Reports;
