import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import MainLayout from "../layout/MainLayout";
import MeetingForm from "../components/meetings/MeetingForm";
import MeetingTable from "../components/meetings/MeetingTable";
import MeetingDetails from "../components/meetings/MeetingDetails";
import { getMeetings, createMeeting, updateMeeting, deleteMeeting } from "../api/meetingApi";
import { getLeads, createLead, updateLead } from "../api/leadApi";
import { createProject } from "../api/projectApi";
import useMeetingAlarms from "../hooks/useMeetingAlarms";
import { downloadPaymentInvoice } from "../utils/invoicePdf";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Label } from "../components/ui/label";
import { cn } from "../lib/utils";
import { FaCalendarAlt, FaPhoneAlt, FaCheckCircle, FaTimesCircle, FaClock, FaExclamationTriangle, FaUser, FaPhone, FaCogs } from "react-icons/fa";
import logo from "../assets/logo.png";

function Meetings() {
  const location = useLocation();
  const [meetings, setMeetings] = useState([]);
  const [followups, setFollowups] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [editingMeeting, setEditingMeeting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchFollowups, setSearchFollowups] = useState("");
  const [convertingLead, setConvertingLead] = useState(null);
  const [conversionForm, setConversionForm] = useState({ requirements: "", deadline: "", budget: "" });
  const [showFollowupForm, setShowFollowupForm] = useState(false);
  const [followupForm, setFollowupForm] = useState({ company: "", contact: "", phone: "", email: "", service: "Website", followUp: "" });
  const [convertingMeeting, setConvertingMeeting] = useState(null);
  const [meetingConversionForm, setMeetingConversionForm] = useState({ clientName: "", company: "", type: "Website", deadline: "", requirements: "", budget: "", advance: "", remaining: 0, logType: "Meeting", logDate: new Date().toISOString().split("T")[0], logNotes: "" });

  const { activeAlarms, dismissAlarm } = useMeetingAlarms(meetings);

  useEffect(() => { fetchAll(); }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const action = params.get("action");
    if (action === "schedule-meeting") {
      setEditingMeeting(null);
      setShowForm(true);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [location.search]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [meetRes, leadRes] = await Promise.allSettled([getMeetings(), getLeads()]);
      if (meetRes.status === "fulfilled") setMeetings(meetRes.value.data.meetings || []);
      if (leadRes.status === "fulfilled") setFollowups((leadRes.value.data.leads || []).filter((l) => l.status === "Follow-up"));
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  const saveMeeting = async (meeting) => {
    try {
      if (editingMeeting) { await updateMeeting(editingMeeting._id, meeting); }
      else { await createMeeting(meeting); }
      fetchAll();
    } catch (error) { alert(error.response?.data?.message || "Failed to save meeting"); }
    setEditingMeeting(null);
    setShowForm(false);
  };

  const handleDeleteMeeting = async (id) => {
    if (!window.confirm("Delete this meeting?")) return;
    try { await deleteMeeting(id); fetchAll(); }
    catch (error) { alert(error.response?.data?.message || "Failed to delete meeting"); }
  };

  const convertMeeting = (meeting) => {
    setConvertingMeeting(meeting);
    setMeetingConversionForm({
      clientName: meeting.client || meeting.clientName || "Unknown",
      company: meeting.company || "",
      type: "Website",
      deadline: "",
      requirements: meeting.notes || "",
      budget: "",
      advance: "",
      remaining: 0,
      logType: "Meeting",
      logDate: new Date().toISOString().split("T")[0],
      logNotes: `Meeting conducted on ${meeting.date || meeting.meetingDate || new Date().toLocaleDateString()}`
    });
  };

  const handleMeetingConversionSubmit = async (e) => {
    e.preventDefault();
    if (!meetingConversionForm.clientName || !meetingConversionForm.type || !meetingConversionForm.deadline || !meetingConversionForm.budget) {
      alert("Please fill all required fields.");
      return;
    }

    const budgetVal = Number(meetingConversionForm.budget) || 0;
    const advanceVal = Number(meetingConversionForm.advance) || 0;
    const remainingVal = budgetVal - advanceVal;

    const logs = [];
    if (meetingConversionForm.logNotes) {
      logs.push({
        type: meetingConversionForm.logType,
        date: meetingConversionForm.logDate,
        notes: meetingConversionForm.logNotes,
      });
    }

    try {
      const { data } = await createProject({
        clientName: meetingConversionForm.clientName,
        company: meetingConversionForm.company,
        projectName: `${meetingConversionForm.type} Project`,
        type: meetingConversionForm.type,
        status: "In Progress",
        budget: budgetVal,
        advance: advanceVal,
        remaining: remainingVal,
        deadline: meetingConversionForm.deadline,
        description: meetingConversionForm.requirements,
        requirements: meetingConversionForm.requirements,
        communicationLogs: logs,
      });

      const projectId = data?.project?._id || data?._id || Date.now().toString();
      const mockInvoice = {
        invoiceNo: `INV-${projectId.slice(-6).toUpperCase()}`,
        date: new Date().toISOString(),
        clientName: meetingConversionForm.clientName || "Client",
        clientEmail: "",
        clientPhone: "",
        clientAddress: meetingConversionForm.company || "",
        projectName: `${meetingConversionForm.type} Project`,
        serviceType: meetingConversionForm.type || "Service",
        items: [
          {
            service: meetingConversionForm.type || "Service",
            description: meetingConversionForm.requirements || "Project Service Contract",
            quantity: 1,
            rate: budgetVal || 0,
          }
        ],
        subtotal: budgetVal || 0,
        discount: 0,
        discountAmount: 0,
        taxPercent: 18,
        taxAmount: Math.round(budgetVal * 0.18),
        grandTotal: Math.round(budgetVal * 1.18),
        notes: `Project Details:\n- Total Budget: ₹${budgetVal.toLocaleString("en-IN")}\n- Advance Paid: ₹${advanceVal.toLocaleString("en-IN")}\n- Remaining Due: ₹${remainingVal.toLocaleString("en-IN")}`,
      };
      
      try {
        downloadPaymentInvoice(mockInvoice);
      } catch (pdfErr) {
        console.error("PDF generation failed:", pdfErr);
      }

      if (convertingMeeting._id) {
        await updateMeeting(convertingMeeting._id, { status: "Completed" });
      }

      alert("Meeting successfully converted to Project!");
      setConvertingMeeting(null);
      fetchAll();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to convert meeting");
    }
  };

  const handleConvert = async () => {
    if (!conversionForm.requirements || !conversionForm.deadline || !conversionForm.budget) { alert("Please fill all conversion fields."); return; }
    try {
      await updateLead(convertingLead._id, { status: "Converted", requirements: conversionForm.requirements, convertedDeadline: conversionForm.deadline, convertedBudget: Number(conversionForm.budget), budget: Number(conversionForm.budget), convertedAt: new Date().toISOString() });
      await createMeeting({ clientName: convertingLead.contact || convertingLead.clientName || "Unknown", company: convertingLead.company || "", meetingDate: new Date().toISOString().split("T")[0], meetingTime: "12:00", meetingType: "Online", status: "Scheduled", notes: `Converted from follow-up. Requirements: ${conversionForm.requirements}` });
      setConvertingLead(null);
      setConversionForm({ requirements: "", deadline: "", budget: "" });
      fetchAll();
    } catch (error) { alert(error.response?.data?.message || "Failed to convert lead"); }
  };

  const handleMarkAsPending = async (lead) => {
    try { await updateLead(lead._id, { status: "Pending" }); fetchAll(); }
    catch (error) { alert(error.response?.data?.message || "Failed to update status"); }
  };

  const handleMarkAsNotInterested = async (lead) => {
    try { await updateLead(lead._id, { status: "Not Interested" }); fetchAll(); }
    catch (error) { alert(error.response?.data?.message || "Failed to update status"); }
  };

  const isOverdue = (followUp) => {
    if (!followUp) return false;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const fuDate = new Date(followUp); fuDate.setHours(0, 0, 0, 0);
    return fuDate <= today;
  };

  const handleAddFollowup = async (e) => {
    e.preventDefault();
    if (!followupForm.company || !followupForm.contact) { alert("Company and Contact are required."); return; }
    if (followupForm.followUp) {
      const selectedDate = new Date(followupForm.followUp);
      selectedDate.setHours(0, 0, 0, 0);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        alert("Please put correct date");
        return;
      }
    }
    if (followupForm.phone && /[a-zA-Z]/.test(followupForm.phone)) {
      alert("Mobile number can only contain numbers.");
      return;
    }
    try {
      await createLead({
        company: followupForm.company, contact: followupForm.contact, clientName: followupForm.contact,
        phone: followupForm.phone, email: followupForm.email, serviceType: followupForm.service,
        projectType: followupForm.service, status: "Follow-up", followUp: followupForm.followUp,
        leadSource: "Direct", dateAdded: new Date().toISOString(),
      });
      setShowFollowupForm(false);
      setFollowupForm({ company: "", contact: "", phone: "", email: "", service: "Website", followUp: "" });
      fetchAll();
    } catch (error) { alert(error.response?.data?.message || "Failed to add follow-up"); }
  };

  const filteredFollowups = followups.filter((lead) => {
    const term = searchFollowups.toLowerCase();
    return (lead.company || "").toLowerCase().includes(term) || (lead.contact || lead.clientName || "").toLowerCase().includes(term) || (lead.phone || "").toLowerCase().includes(term);
  });

  const alarmEntries = Object.entries(activeAlarms);
  const overdueCount = followups.filter((l) => isOverdue(l.followUp)).length;

  return (
    <MainLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Meetings & Follow-ups</h1>
          <p className="text-muted-foreground mt-1 text-sm">Manage meetings with alarms and track lead follow-ups.</p>
        </div>
      </div>

      <Tabs defaultValue="meetings" className="w-full">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <TabsList>
            <TabsTrigger value="meetings" className="gap-2">
              <FaCalendarAlt /> Meetings <Badge variant="secondary" className="ml-1">{meetings.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="followups" className="gap-2">
              <FaPhoneAlt /> Follow-ups <Badge variant="secondary" className="ml-1">{followups.length}</Badge>
              {overdueCount > 0 && <Badge variant="destructive" className="ml-1">{overdueCount}</Badge>}
            </TabsTrigger>
          </TabsList>
        </div>

        {alarmEntries.length > 0 && alarmEntries.map(([meetingId, info]) => (
          <div key={meetingId} className="mb-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-2xl p-4 shadow-lg flex items-center justify-between animate-pulse">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🔔</span>
              <div>
                <p className="font-bold text-sm">Meeting Alert: {info.clientName}</p>
                <p className="text-xs opacity-90">Meeting starts in {info.reminderMin} minute{info.reminderMin !== 1 ? "s" : ""}!</p>
              </div>
            </div>
            <Button variant="secondary" size="sm" onClick={() => dismissAlarm(meetingId)} className="bg-white/20 hover:bg-white/30 text-white border-0">Dismiss</Button>
          </div>
        ))}

        <TabsContent value="meetings">
          <div className="flex justify-end mb-4">
            <Button onClick={() => { setEditingMeeting(null); setShowForm(true); }}>+ Schedule Meeting</Button>
          </div>
          {loading ? (
            <div className="text-center py-12 text-gray-400 dark:text-slate-500">Loading...</div>
          ) : (
            <MeetingTable meetings={meetings} onView={setSelectedMeeting}
              onEdit={(m) => { setEditingMeeting(m); setShowForm(true); }}
              onDelete={handleDeleteMeeting} onConvert={convertMeeting} alarms={activeAlarms} />
          )}
        </TabsContent>

        <TabsContent value="followups">
          <div className="flex justify-end mb-4">
            <Button onClick={() => { setShowFollowupForm(true); }} className="bg-purple-600 hover:bg-purple-700">+ Add Follow-up</Button>
          </div>

          <Card className="mb-6">
            <CardContent className="pt-6">
              <Input
                type="text"
                placeholder="Search by company, contact or phone..."
                value={searchFollowups}
                onChange={(e) => setSearchFollowups(e.target.value)}
              />
            </CardContent>
          </Card>

          {loading ? (
            <div className="text-center py-12 text-gray-400 dark:text-slate-500">Loading...</div>
          ) : filteredFollowups.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <FaCheckCircle className="text-3xl text-gray-300 dark:text-slate-600 mx-auto mb-3" />
                <p className="text-gray-400 dark:text-slate-500 text-sm">No follow-up leads found.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredFollowups.map((lead) => {
                const overdue = isOverdue(lead.followUp);
                return (
                  <Card key={lead._id} className={cn("transition-all hover:shadow-md", overdue ? "border-red-300 dark:border-red-700" : "")}>
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center"><FaUser className="text-blue-600 dark:text-blue-400 text-sm" /></div>
                          <div>
                            <h3 className="font-semibold text-slate-800 dark:text-white text-sm">{lead.contact || lead.clientName || "Unknown"}</h3>
                            <p className="text-xs text-gray-500 dark:text-slate-400">{lead.company || "-"}</p>
                          </div>
                        </div>
                        {overdue && <span className="relative flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span></span>}
                      </div>
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-slate-400"><FaCogs className="text-gray-400 dark:text-slate-500" /><span>{lead.service || lead.projectType || "Not specified"}</span></div>
                        <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-slate-400"><FaPhone className="text-gray-400 dark:text-slate-500" /><span>{lead.phone || "No phone"}</span></div>
                        <div className={cn("flex items-center gap-2 text-xs", overdue ? "text-red-600 dark:text-red-400 font-semibold" : "text-gray-600 dark:text-slate-400")}>
                          <FaClock className={overdue ? "text-red-500" : "text-gray-400 dark:text-slate-500"} />
                          <span>Follow-up: {lead.followUp ? new Date(lead.followUp).toLocaleDateString() : "Not set"}</span>
                          {overdue && <FaExclamationTriangle className="text-red-500 ml-1" />}
                        </div>
                      </div>
                      {overdue && <Badge variant="destructive" className="w-full justify-center mb-4">Overdue / Due Today</Badge>}
                      <div className="flex flex-wrap gap-2">
                        <Button variant="outline" size="sm" className="flex-1 text-green-600 border-green-200 hover:bg-green-50 dark:border-green-800 dark:hover:bg-green-900/20" onClick={() => { setConvertingLead(lead); setConversionForm({ requirements: "", deadline: "", budget: "" }); }}>
                          <FaCheckCircle className="mr-1" /> Convert
                        </Button>
                        <Button variant="outline" size="sm" className="flex-1 text-yellow-600 border-yellow-200 hover:bg-yellow-50 dark:border-yellow-800 dark:hover:bg-yellow-900/20" onClick={() => handleMarkAsPending(lead)}>
                          Pending
                        </Button>
                        <Button variant="outline" size="sm" className="flex-1 text-red-600 border-red-200 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-900/20" onClick={() => handleMarkAsNotInterested(lead)}>
                          <FaTimesCircle className="mr-1" /> Not Interested
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {showForm && <MeetingForm meeting={editingMeeting} onSave={saveMeeting} onClose={() => { setShowForm(false); setEditingMeeting(null); }} />}
      {selectedMeeting && <MeetingDetails meeting={selectedMeeting} onClose={() => setSelectedMeeting(null)} />}

      {convertingMeeting && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
          <Card className="w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl overflow-hidden shadow-md border border-border bg-card p-1 flex-shrink-0">
                  <img src={logo} alt="GrowSharks" className="w-full h-full object-cover rounded-lg" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-foreground">Convert Meeting to Project</CardTitle>
                  <p className="text-xs text-muted-foreground">Setup project settings, financial values and initial logs</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleMeetingConversionSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="conv-client">Client Name *</Label>
                    <Input
                      id="conv-client"
                      value={meetingConversionForm.clientName}
                      onChange={(e) => setMeetingConversionForm({ ...meetingConversionForm, clientName: e.target.value })}
                      required
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="conv-company">Company Name</Label>
                    <Input
                      id="conv-company"
                      value={meetingConversionForm.company}
                      onChange={(e) => setMeetingConversionForm({ ...meetingConversionForm, company: e.target.value })}
                      placeholder="Company"
                      className="mt-1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="conv-type">Service Type *</Label>
                    <select
                      id="conv-type"
                      value={meetingConversionForm.type}
                      onChange={(e) => setMeetingConversionForm({ ...meetingConversionForm, type: e.target.value })}
                      className="w-full border border-border bg-background text-foreground rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring mt-1"
                    >
                      <option>Website</option>
                      <option>Software</option>
                      <option>SEO</option>
                      <option>Marketing</option>
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="conv-deadline">Project Deadline *</Label>
                    <Input
                      id="conv-deadline"
                      type="date"
                      value={meetingConversionForm.deadline}
                      onChange={(e) => setMeetingConversionForm({ ...meetingConversionForm, deadline: e.target.value })}
                      required
                      className="mt-1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="conv-budget">Total Budget (₹) *</Label>
                    <Input
                      id="conv-budget"
                      type="number"
                      placeholder="Budget"
                      value={meetingConversionForm.budget}
                      onChange={(e) => {
                        const val = e.target.value;
                        setMeetingConversionForm({
                          ...meetingConversionForm,
                          budget: val,
                          remaining: (Number(val) || 0) - (Number(meetingConversionForm.advance) || 0)
                        });
                      }}
                      required
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="conv-advance">Advance Payment (₹)</Label>
                    <Input
                      id="conv-advance"
                      type="number"
                      placeholder="Advance"
                      value={meetingConversionForm.advance}
                      onChange={(e) => {
                        const val = e.target.value;
                        setMeetingConversionForm({
                          ...meetingConversionForm,
                          advance: val,
                          remaining: (Number(meetingConversionForm.budget) || 0) - (Number(val) || 0)
                        });
                      }}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="conv-remaining">Remaining Balance (₹)</Label>
                    <Input
                      id="conv-remaining"
                      type="text"
                      value={`₹ ${meetingConversionForm.remaining.toLocaleString("en-IN")}`}
                      disabled
                      className="mt-1 bg-muted border-border cursor-not-allowed font-semibold text-primary"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="conv-requirements">Project Requirements</Label>
                  <textarea
                    id="conv-requirements"
                    rows={3}
                    placeholder="Describe the requirements and scope..."
                    value={meetingConversionForm.requirements}
                    onChange={(e) => setMeetingConversionForm({ ...meetingConversionForm, requirements: e.target.value })}
                    className="w-full border border-border bg-background text-foreground p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-sm resize-none mt-1"
                  />
                </div>

                <div className="border-t border-border pt-4 mt-2">
                  <h3 className="text-sm font-bold text-foreground mb-3">Add Initial Communication Log</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="conv-log-type">Log Type</Label>
                      <select
                        id="conv-log-type"
                        value={meetingConversionForm.logType}
                        onChange={(e) => setMeetingConversionForm({ ...meetingConversionForm, logType: e.target.value })}
                        className="w-full border border-border bg-background text-foreground rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring mt-1"
                      >
                        <option>Meeting</option>
                        <option>Call</option>
                        <option>Email</option>
                        <option>WhatsApp</option>
                        <option>SMS</option>
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="conv-log-date">Log Date</Label>
                      <Input
                        id="conv-log-date"
                        type="date"
                        value={meetingConversionForm.logDate}
                        onChange={(e) => setMeetingConversionForm({ ...meetingConversionForm, logDate: e.target.value })}
                        className="mt-1"
                      />
                    </div>
                  </div>
                  <div className="mt-3">
                    <Label htmlFor="conv-log-notes">Log Summary / Notes</Label>
                    <textarea
                      id="conv-log-notes"
                      rows={2}
                      placeholder="Notes about the discussion..."
                      value={meetingConversionForm.logNotes}
                      onChange={(e) => setMeetingConversionForm({ ...meetingConversionForm, logNotes: e.target.value })}
                      className="w-full border border-border bg-background text-foreground p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-sm resize-none mt-1"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={() => setConvertingMeeting(null)}>Cancel</Button>
                  <Button type="submit" className="bg-green-600 hover:bg-green-700">Convert & Save Project</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {convertingLead && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
          <Card className="w-full max-w-lg shadow-2xl">
            <CardHeader>
              <CardTitle>Convert Lead</CardTitle>
              <p className="text-sm text-gray-500 dark:text-slate-400">Converting: {convertingLead.company} ({convertingLead.contact || convertingLead.clientName})</p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="requirements">Requirements</Label>
                  <textarea id="requirements" rows={3} placeholder="Describe the project requirements..." value={conversionForm.requirements} onChange={(e) => setConversionForm({ ...conversionForm, requirements: e.target.value })} className="w-full border border-gray-200 dark:border-slate-600 bg-transparent dark:text-white p-3 rounded-xl focus:outline-none focus:border-blue-500 transition-all text-sm resize-none mt-1" />
                </div>
                <div>
                  <Label htmlFor="deadline">Deadline</Label>
                  <Input id="deadline" type="date" value={conversionForm.deadline} onChange={(e) => setConversionForm({ ...conversionForm, deadline: e.target.value })} className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="budget">Budget</Label>
                  <Input id="budget" type="number" placeholder="Budget amount" value={conversionForm.budget} onChange={(e) => setConversionForm({ ...conversionForm, budget: e.target.value })} className="mt-1" />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <Button variant="outline" onClick={() => { setConvertingLead(null); setConversionForm({ requirements: "", deadline: "", budget: "" }); }}>Cancel</Button>
                  <Button className="bg-green-600 hover:bg-green-700" onClick={handleConvert}>Convert & Save</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {showFollowupForm && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
          <Card className="w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>Add Follow-up Lead</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddFollowup} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div><Label htmlFor="fu-company">Company *</Label><Input id="fu-company" value={followupForm.company} onChange={(e) => setFollowupForm({ ...followupForm, company: e.target.value })} placeholder="Company name" required className="mt-1" /></div>
                  <div><Label htmlFor="fu-contact">Contact *</Label><Input id="fu-contact" value={followupForm.contact} onChange={(e) => setFollowupForm({ ...followupForm, contact: e.target.value })} placeholder="Contact name" required className="mt-1" /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label htmlFor="fu-phone">Phone</Label><Input id="fu-phone" value={followupForm.phone} onChange={(e) => setFollowupForm({ ...followupForm, phone: e.target.value })} placeholder="Phone number" className="mt-1" /></div>
                  <div><Label htmlFor="fu-email">Email</Label><Input id="fu-email" type="email" value={followupForm.email} onChange={(e) => setFollowupForm({ ...followupForm, email: e.target.value })} placeholder="Email address" className="mt-1" /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="fu-service">Service Type</Label>
                    <select id="fu-service" value={followupForm.service} onChange={(e) => setFollowupForm({ ...followupForm, service: e.target.value })} className="w-full border border-gray-200 dark:border-slate-600 bg-transparent dark:text-white rounded-xl p-3 text-sm focus:outline-none focus:border-blue-500 transition-all mt-1">
                      <option>Website</option>
                      <option>Software</option>
                      <option>SEO</option>
                      <option>Digital Marketing</option>
                    </select>
                  </div>
                  <div><Label htmlFor="fu-followup">Follow-up Date *</Label><Input id="fu-followup" type="date" value={followupForm.followUp} onChange={(e) => setFollowupForm({ ...followupForm, followUp: e.target.value })} required className="mt-1" /></div>
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={() => setShowFollowupForm(false)}>Cancel</Button>
                  <Button type="submit" className="bg-purple-600 hover:bg-purple-700">Add Follow-up</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </MainLayout>
  );
}

export default Meetings;
