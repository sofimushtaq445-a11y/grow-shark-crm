import { useState, useEffect } from "react";

const LEAD_SOURCES = ["Direct", "Website", "Referral", "Social Media", "Cold Call", "Other"];
const SERVICE_TYPES = ["Website", "Software", "SEO", "Digital Marketing"];
const STATUS_OPTIONS = ["Pending", "Follow-up", "Converted", "Not Interested"];
const LOG_TYPES = ["Call", "Email", "WhatsApp", "Meeting", "Other"];

const todayStr = () => new Date().toISOString().split("T")[0];

function emptyForm() {
  return {
    contact: "",
    company: "",
    phone: "",
    email: "",
    leadSource: "Direct",
    referrerName: "",
    dateAdded: todayStr(),
    serviceType: "Website",
    status: "Pending",
    followUp: "",
    requirements: "",
    communicationLogs: [],
  };
}

function AddLeadModal({ isOpen, onClose, onSave, lead }) {
  const [formData, setFormData] = useState(emptyForm());
  const [showLogForm, setShowLogForm] = useState(false);
  const [newLog, setNewLog] = useState({ date: todayStr(), type: "Call", notes: "" });
  const [logSaved, setLogSaved] = useState(false);

  useEffect(() => {
    if (lead) {
      setFormData({ ...emptyForm(), ...lead });
    } else {
      setFormData(emptyForm());
    }
    setShowLogForm(false);
    setNewLog({ date: todayStr(), type: "Call", notes: "" });
  }, [lead, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddLog = () => {
    if (!newLog.notes.trim()) return;
    setFormData({
      ...formData,
      communicationLogs: [
        ...formData.communicationLogs,
        { ...newLog, id: Date.now() },
      ],
    });
    setNewLog({ date: todayStr(), type: "Call", notes: "" });
    setLogSaved(true);
    setTimeout(() => {
      setLogSaved(false);
      setShowLogForm(false);
    }, 1000);
  };

  const handleRemoveLog = (id) => {
    setFormData({
      ...formData,
      communicationLogs: formData.communicationLogs.filter((l) => l.id !== id),
    });
  };

  const handleSave = () => {
    if (!formData.contact || !formData.company || !formData.phone) {
      alert("Please fill all required fields.");
      return;
    }
    onSave({ id: lead ? lead.id : Date.now(), ...formData });
    onClose();
  };

  const inputClass =
    "w-full border border-gray-200 dark:border-slate-600 rounded-xl p-3 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all";

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-100 dark:border-slate-700">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            {lead ? "Edit Lead" : "Add New Lead"}
          </h2>
          <p className="text-gray-500 dark:text-slate-400 text-sm mt-1">
            {lead ? "Update lead information below." : "Fill in the details to add a new lead."}
          </p>
        </div>

        <div className="p-6">
          <div className="grid md:grid-cols-2 gap-4">
            {/* Client Name */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Client Name *
              </label>
              <input
                name="contact"
                placeholder="Enter client name"
                value={formData.contact}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            {/* Company Name */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Company Name *
              </label>
              <input
                name="company"
                placeholder="Enter company name"
                value={formData.company}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Phone Number *
              </label>
              <input
                name="phone"
                placeholder="Enter phone number"
                value={formData.phone}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            {/* Email Address */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Email Address
              </label>
              <input
                name="email"
                type="email"
                placeholder="Enter email address"
                value={formData.email}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            {/* Lead Source */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Lead Source
              </label>
              <select
                name="leadSource"
                value={formData.leadSource}
                onChange={handleChange}
                className={inputClass}
              >
                {LEAD_SOURCES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Referrer Name (conditional) */}
            {formData.leadSource === "Referral" && (
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Referrer Name
                </label>
                <input
                  name="referrerName"
                  placeholder="Enter referrer name"
                  value={formData.referrerName}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            )}

            {/* Date Added */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Date Added
              </label>
              <input
                type="date"
                name="dateAdded"
                value={formData.dateAdded}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            {/* Service Type */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Service Type
              </label>
              <select
                name="serviceType"
                value={formData.serviceType}
                onChange={handleChange}
                className={inputClass}
              >
                {SERVICE_TYPES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className={inputClass}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Follow Up Date */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Follow Up Date
              </label>
              <input
                type="date"
                name="followUp"
                value={formData.followUp}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            {/* Requirements */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Requirements
              </label>
              <textarea
                name="requirements"
                placeholder="Describe client requirements..."
                rows={3}
                value={formData.requirements}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            {/* Communication Logs */}
            <div className="md:col-span-2">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Communication Logs
                </label>
                <button
                  type="button"
                  onClick={() => setShowLogForm(!showLogForm)}
                  className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {showLogForm ? "Cancel" : "+ Add Log Entry"}
                </button>
              </div>

              {/* Existing logs */}
              {formData.communicationLogs.length > 0 && (
                <div className="max-h-48 overflow-y-auto border border-gray-200 dark:border-slate-600 rounded-xl mb-3 divide-y divide-gray-100 dark:divide-slate-600">
                  {formData.communicationLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-start justify-between p-3 bg-gray-50 dark:bg-slate-700/50"
                    >
                      <div className="text-sm">
                        <span className="font-medium text-slate-800 dark:text-slate-100">
                          {log.type}
                        </span>
                        <span className="text-slate-400 mx-2">|</span>
                        <span className="text-slate-500 dark:text-slate-400">{log.date}</span>
                        {log.notes && (
                          <p className="text-slate-600 dark:text-slate-300 mt-1">{log.notes}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveLog(log.id)}
                        className="text-red-400 hover:text-red-600 text-xs ml-2 shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {formData.communicationLogs.length === 0 && !showLogForm && (
                <p className="text-sm text-slate-400 dark:text-slate-500 mb-3">No logs yet.</p>
              )}

              {/* Inline add log form */}
              <div
                className={`transition-all duration-300 ease-in-out overflow-hidden ${
                  showLogForm ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
                }`}
              >
                <div className="border border-blue-200 dark:border-blue-800 rounded-xl p-4 bg-blue-50/30 dark:bg-slate-700/30 space-y-3 mt-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        Date
                      </label>
                      <input
                        type="date"
                        value={newLog.date}
                        onChange={(e) => setNewLog({ ...newLog, date: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        Log Type
                      </label>
                      <select
                        value={newLog.type}
                        onChange={(e) => setNewLog({ ...newLog, type: e.target.value })}
                        className={inputClass}
                      >
                        {LOG_TYPES.map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Notes *
                    </label>
                    <textarea
                      rows={2}
                      placeholder="What was discussed?"
                      value={newLog.notes}
                      onChange={(e) => setNewLog({ ...newLog, notes: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddLog}
                    disabled={!newLog.notes.trim()}
                    className={`px-4 py-2 rounded-xl text-white text-sm transition-all duration-300 ${
                      logSaved
                        ? "bg-green-600 cursor-default"
                        : newLog.notes.trim()
                          ? "bg-blue-600 hover:bg-blue-700 cursor-pointer"
                          : "bg-blue-400 dark:bg-blue-800 cursor-not-allowed opacity-60"
                    }`}
                  >
                    {logSaved ? "✓ Saved" : "Save Log Entry"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-100 dark:border-slate-700 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-lg transition-all"
          >
            {lead ? "Update Lead" : "Save Lead"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AddLeadModal;
