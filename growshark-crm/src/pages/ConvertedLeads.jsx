import { useEffect, useState, useMemo } from "react";
import MainLayout from "../layout/MainLayout";
import { getLeads } from "../api/leadApi";
import { FaSearch, FaSortAmountDown, FaSortAmountUp, FaFilter } from "react-icons/fa";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Label } from "../components/ui/label";
import { cn } from "../lib/utils";

function ConvertedLeads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState(null);

  const [search, setSearch] = useState("");
  const [filterService, setFilterService] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [sortField, setSortField] = useState("updatedAt");
  const [sortDir, setSortDir] = useState("desc");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => { fetchConverted(); }, []);

  const fetchConverted = async () => {
    setLoading(true);
    try {
      const { data } = await getLeads();
      setLeads((data.leads || []).filter((l) => l.status === "Converted"));
    } catch (error) {
      console.error("Failed to fetch converted leads:", error);
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    return leads.filter((lead) => {
      const term = search.toLowerCase();
      const matchSearch = !term ||
        (lead.company || "").toLowerCase().includes(term) ||
        (lead.contact || lead.clientName || "").toLowerCase().includes(term) ||
        (lead.service || lead.projectType || lead.serviceType || "").toLowerCase().includes(term);

      const svc = (lead.serviceType || lead.service || lead.projectType || "").toLowerCase();
      const matchService = !filterService || svc === filterService.toLowerCase();

      const budget = Number(lead.convertedBudget || lead.budget || 0);
      const matchBudgetMin = !budgetMin || budget >= Number(budgetMin);
      const matchBudgetMax = !budgetMax || budget <= Number(budgetMax);

      const convertedDate = lead.convertedAt || lead.updatedAt;
      const dateVal = convertedDate ? new Date(convertedDate) : null;
      const matchDateFrom = !dateFrom || (dateVal && dateVal >= new Date(dateFrom));
      const matchDateTo = !dateTo || (dateVal && dateVal <= new Date(dateTo + "T23:59:59"));

      return matchSearch && matchService && matchBudgetMin && matchBudgetMax && matchDateFrom && matchDateTo;
    }).sort((a, b) => {
      let aVal, bVal;
      switch (sortField) {
        case "company": aVal = (a.company || "").toLowerCase(); bVal = (b.company || "").toLowerCase(); break;
        case "budget": aVal = Number(a.convertedBudget || a.budget || 0); bVal = Number(b.convertedBudget || b.budget || 0); break;
        case "service": aVal = (a.serviceType || a.service || a.projectType || "").toLowerCase(); bVal = (b.serviceType || b.service || b.projectType || "").toLowerCase(); break;
        case "deadline": aVal = new Date(a.convertedDeadline || a.deadline || 0).getTime(); bVal = new Date(b.convertedDeadline || b.deadline || 0).getTime(); break;
        default: aVal = new Date(a.convertedAt || a.updatedAt || 0).getTime(); bVal = new Date(b.convertedAt || b.updatedAt || 0).getTime();
      }
      if (aVal < bVal) return sortDir === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [leads, search, filterService, dateFrom, dateTo, budgetMin, budgetMax, sortField, sortDir]);

  const kpis = useMemo(() => {
    const stats = {
      website: { count: 0, budget: 0 },
      software: { count: 0, budget: 0 },
      seo: { count: 0, budget: 0 },
      marketing: { count: 0, budget: 0 },
    };

    leads.forEach((l) => {
      const rawSvc = (l.serviceType || l.service || l.projectType || "").toLowerCase();
      const budget = Number(l.convertedBudget || l.budget || 0);

      if (rawSvc.includes("website") || rawSvc === "web") {
        stats.website.count++;
        stats.website.budget += budget;
      } else if (rawSvc.includes("software") || rawSvc === "app") {
        stats.software.count++;
        stats.software.budget += budget;
      } else if (rawSvc.includes("seo") || rawSvc === "search engine") {
        stats.seo.count++;
        stats.seo.budget += budget;
      } else if (rawSvc.includes("marketing") || rawSvc.includes("digital") || rawSvc === "social media") {
        stats.marketing.count++;
        stats.marketing.budget += budget;
      }
    });

    return stats;
  }, [leads]);

  const totalBudget = filtered.reduce((s, l) => s + Number(l.convertedBudget || l.budget || 0), 0);

  const toggleSort = (field) => {
    if (sortField === field) setSortDir((d) => d === "asc" ? "desc" : "asc");
    else { setSortField(field); setSortDir("desc"); }
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) return null;
    return sortDir === "asc" ? <FaSortAmountUp className="text-[9px]" /> : <FaSortAmountDown className="text-[9px]" />;
  };

  const thClass = "p-4 text-left text-xs font-semibold text-muted-foreground cursor-pointer hover:text-blue-600 transition-colors select-none whitespace-nowrap";

  return (
    <MainLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Converted Leads</h1>
          <p className="text-muted-foreground mt-1 text-sm">All leads converted into projects.</p>
        </div>
        <div className="flex gap-3 items-center">
          <Card className="px-4 py-2 shadow-sm">
            <span className="text-muted-foreground text-sm">Budget:</span>
            <span className="font-bold text-emerald-600 ml-1">₹{totalBudget.toLocaleString("en-IN")}</span>
          </Card>
          <Badge variant="default" className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-xl px-4 py-2 text-sm font-bold">
            {filtered.length} leads
          </Badge>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="bg-card border-border hover:shadow-card transition-all">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground text-xs sm:text-sm font-semibold">Website</span>
              <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 font-bold">{kpis.website.count} projects</Badge>
            </div>
            <div className="mt-3">
              <h3 className="text-xl sm:text-2xl font-bold text-card-foreground">₹{kpis.website.budget.toLocaleString("en-IN")}</h3>
              <p className="text-[10px] text-muted-foreground mt-1">Total revenue from website projects</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border hover:shadow-card transition-all">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground text-xs sm:text-sm font-semibold">Software</span>
              <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 font-bold">{kpis.software.count} projects</Badge>
            </div>
            <div className="mt-3">
              <h3 className="text-xl sm:text-2xl font-bold text-card-foreground">₹{kpis.software.budget.toLocaleString("en-IN")}</h3>
              <p className="text-[10px] text-muted-foreground mt-1">Total revenue from software projects</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border hover:shadow-card transition-all">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground text-xs sm:text-sm font-semibold">SEO</span>
              <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 font-bold">{kpis.seo.count} projects</Badge>
            </div>
            <div className="mt-3">
              <h3 className="text-xl sm:text-2xl font-bold text-card-foreground">₹{kpis.seo.budget.toLocaleString("en-IN")}</h3>
              <p className="text-[10px] text-muted-foreground mt-1">Total revenue from SEO optimization</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border hover:shadow-card transition-all">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground text-xs sm:text-sm font-semibold">Digital Marketing</span>
              <Badge className="bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 font-bold">{kpis.marketing.count} projects</Badge>
            </div>
            <div className="mt-3">
              <h3 className="text-xl sm:text-2xl font-bold text-card-foreground">₹{kpis.marketing.budget.toLocaleString("en-IN")}</h3>
              <p className="text-[10px] text-muted-foreground mt-1">Total revenue from marketing campaigns</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="p-4 mb-4">
        <CardContent className="p-0">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm" />
              <Input type="text" placeholder="Search company, contact, service..." value={search} onChange={(e) => setSearch(e.target.value)}
                className="pl-10" />
            </div>
            <select value={filterService} onChange={(e) => setFilterService(e.target.value)}
              className="border border-border bg-transparent dark:text-white rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-blue-500 transition-all">
              <option value="">All Services</option>
              <option value="Website">Website</option>
              <option value="Software">Software</option>
              <option value="SEO">SEO</option>
              <option value="Digital Marketing">Digital Marketing</option>
            </select>
            <select value={sortField} onChange={(e) => setSortField(e.target.value)}
              className="border border-border bg-transparent dark:text-white rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-blue-500 transition-all">
              <option value="updatedAt">Sort: Date</option>
              <option value="company">Sort: Company</option>
              <option value="budget">Sort: Budget</option>
              <option value="service">Sort: Service</option>
              <option value="deadline">Sort: Deadline</option>
            </select>
            <Button variant="outline" size="sm" onClick={() => setSortDir((d) => d === "asc" ? "desc" : "asc")}>
              {sortDir === "asc" ? <FaSortAmountUp /> : <FaSortAmountDown />}
            </Button>
            <Button variant={showFilters ? "default" : "outline"} size="sm" onClick={() => setShowFilters(!showFilters)}
              className={cn("flex items-center gap-1.5 font-medium", showFilters && "bg-blue-50 dark:bg-blue-900/30 border-blue-300 dark:border-blue-600 text-blue-600 dark:text-blue-400")}>
              <FaFilter /> Filters
            </Button>
          </div>

          {showFilters && (
            <div className="mt-3 pt-3 border-t border-border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <Label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Date From</Label>
                <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="text-xs" />
              </div>
              <div>
                <Label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Date To</Label>
                <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="text-xs" />
              </div>
              <div>
                <Label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Min Budget (₹)</Label>
                <Input type="number" min="0" value={budgetMin} onChange={(e) => setBudgetMin(e.target.value)} placeholder="0" className="text-xs" />
              </div>
              <div>
                <Label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Max Budget (₹)</Label>
                <Input type="number" min="0" value={budgetMax} onChange={(e) => setBudgetMax(e.target.value)} placeholder="No limit" className="text-xs" />
              </div>
              <div className="sm:col-span-2 lg:col-span-4">
                <button onClick={() => { setSearch(""); setFilterService(""); setDateFrom(""); setDateTo(""); setBudgetMin(""); setBudgetMax(""); setSortField("updatedAt"); setSortDir("desc"); }}
                  className="text-xs text-red-500 hover:text-red-600 font-medium">Clear all filters</button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading converted leads...</div>
      ) : filtered.length === 0 ? (
        <Card className="text-center py-16">
          <p className="text-muted-foreground text-sm">No converted leads match your filters.</p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-surface-variant">
                <TableRow>
                  <TableHead onClick={() => toggleSort("company")} className={thClass}><span className="flex items-center gap-1">Company <SortIcon field="company" /></span></TableHead>
                  <TableHead className={thClass}>Contact</TableHead>
                  <TableHead onClick={() => toggleSort("service")} className={thClass}><span className="flex items-center gap-1">Service <SortIcon field="service" /></span></TableHead>
                  <TableHead className={thClass}>Requirements</TableHead>
                  <TableHead onClick={() => toggleSort("deadline")} className={thClass}><span className="flex items-center gap-1">Deadline <SortIcon field="deadline" /></span></TableHead>
                  <TableHead onClick={() => toggleSort("budget")} className={thClass}><span className="flex items-center gap-1">Budget <SortIcon field="budget" /></span></TableHead>
                  <TableHead onClick={() => toggleSort("updatedAt")} className={thClass}><span className="flex items-center gap-1">Converted <SortIcon field="updatedAt" /></span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((lead) => (
                  <TableRow key={lead._id} onClick={() => setSelectedLead(lead)}
                    className="cursor-pointer hover:bg-surface-variant">
                    <TableCell className="p-4 font-semibold text-sm text-foreground">{lead.company || "-"}</TableCell>
                    <TableCell className="p-4 text-sm text-muted-foreground">{lead.contact || lead.clientName || "-"}</TableCell>
                    <TableCell className="p-4"><Badge variant="default" className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-[10px] font-semibold rounded-full">{lead.serviceType || lead.service || lead.projectType || "-"}</Badge></TableCell>
                    <TableCell className="p-4 text-sm text-muted-foreground max-w-[180px] truncate">{lead.requirements || "-"}</TableCell>
                    <TableCell className="p-4 text-sm text-muted-foreground whitespace-nowrap">{lead.convertedDeadline || lead.deadline ? new Date(lead.convertedDeadline || lead.deadline).toLocaleDateString() : "-"}</TableCell>
                    <TableCell className="p-4 text-sm font-semibold text-emerald-600 whitespace-nowrap">₹{Number(lead.convertedBudget || lead.budget || 0).toLocaleString("en-IN")}</TableCell>
                    <TableCell className="p-4 text-sm text-muted-foreground whitespace-nowrap">{lead.convertedAt || lead.updatedAt ? new Date(lead.convertedAt || lead.updatedAt).toLocaleDateString() : "-"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      {selectedLead && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border">
              <div>
                <CardTitle className="text-lg">Converted Lead Details</CardTitle>
                <p className="text-sm text-muted-foreground">{selectedLead.company} — {selectedLead.contact || selectedLead.clientName}</p>
              </div>
              <button onClick={() => setSelectedLead(null)} className="text-muted-foreground hover:text-slate-600 dark:hover:text-white p-2 rounded-lg hover:bg-surface-variant transition-all">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-5">
              <div className="space-y-2">
                {[
                  ["Company", selectedLead.company],
                  ["Contact", selectedLead.contact || selectedLead.clientName],
                  ["Phone", selectedLead.phone],
                  ["Email", selectedLead.email],
                  ["Service Type", selectedLead.serviceType || selectedLead.service || selectedLead.projectType],
                  ["Lead Source", selectedLead.leadSource || "—"],
                  ["Requirements", selectedLead.requirements || selectedLead.convertedRequirements || "—"],
                  ["Deadline", selectedLead.convertedDeadline ? new Date(selectedLead.convertedDeadline).toLocaleDateString() : (selectedLead.deadline ? new Date(selectedLead.deadline).toLocaleDateString() : "Not set")],
                  ["Budget", selectedLead.convertedBudget ? `₹${selectedLead.convertedBudget.toLocaleString()}` : (selectedLead.budget ? `₹${selectedLead.budget.toLocaleString()}` : "Not set")],
                  ["Advance Paid", selectedLead.convertedAdvance !== undefined ? `₹${selectedLead.convertedAdvance.toLocaleString()}` : "—"],
                  ["Unpaid Balance", selectedLead.convertedRemaining !== undefined ? `₹${selectedLead.convertedRemaining.toLocaleString()}` : "—"],
                  ["Status", selectedLead.status],
                  ["Converted Date", selectedLead.convertedAt ? new Date(selectedLead.convertedAt).toLocaleString() : (selectedLead.updatedAt ? new Date(selectedLead.updatedAt).toLocaleString() : "-")],
                ].map(([label, value]) => (
                  <div key={label} className="flex flex-col sm:flex-row sm:justify-between py-2 border-b border-gray-50 dark:border-slate-700/50 gap-1">
                    <span className="text-muted-foreground font-medium text-sm">{label}</span>
                    <span className="font-semibold text-foreground text-sm break-words max-w-[60%] text-right">{value || "-"}</span>
                  </div>
                ))}
              </div>
              {selectedLead.communicationLogs && selectedLead.communicationLogs.length > 0 && (
                <div className="mt-5">
                  <h3 className="text-sm font-semibold text-foreground mb-3">Communication Logs ({selectedLead.communicationLogs.length})</h3>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {selectedLead.communicationLogs.slice().reverse().map((log, i) => (
                      <div key={i} className="bg-surface-variant rounded-xl p-3 border border-border">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-muted-foreground">{log.date ? new Date(log.date).toLocaleDateString() : "—"}</span>
                          <Badge variant="default" className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-[10px] font-medium rounded-full">{log.type}</Badge>
                        </div>
                        <p className="text-sm text-foreground">{log.notes}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
            <div className="p-5 border-t border-border flex justify-end">
              <Button variant="outline" onClick={() => setSelectedLead(null)}>Close</Button>
            </div>
          </Card>
        </div>
      )}
    </MainLayout>
  );
}

export default ConvertedLeads;
