import { useState, useEffect } from "react";
import { Card, CardContent, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import logo from "../../assets/logo.png";
import {
  FaUser,
  FaBriefcase,
  FaRupeeSign,
  FaCalendarAlt,
  FaCreditCard,
  FaFileAlt,
  FaLaptopCode,
} from "react-icons/fa";

function PaymentForm({ payment, onSave, onClose }) {
  const [form, setForm] = useState({
    client: "",
    project: "",
    service: "Website",
    total: "",
    paid: "",
    remaining: 0,
    method: "Cash",
    status: "Pending",
    date: "",
    notes: "",
  });

  useEffect(() => {
    if (payment) {
      setForm({
        client: payment.client || "",
        project: payment.project || "",
        service: payment.service || "Website",
        total: payment.total !== undefined && payment.total !== null ? payment.total : "",
        paid: payment.paid !== undefined && payment.paid !== null ? payment.paid : "",
        remaining:
          Number(payment.remaining) ||
          (Number(payment.total) || 0) - (Number(payment.paid) || 0),
        method: payment.method || "Cash",
        status: payment.status || "Pending",
        date: payment.date || "",
        notes: payment.notes || "",
      });
    } else {
      setForm({
        client: "",
        project: "",
        service: "Website",
        total: "",
        paid: "",
        remaining: 0,
        method: "Cash",
        status: "Pending",
        date: "",
        notes: "",
      });
    }
  }, [payment]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    let val = value;
    if (name === "total" || name === "paid") {
      val = value === "" ? "" : Number(value);
    }
    const updated = {
      ...form,
      [name]: val,
    };
    const total = Number(updated.total) || 0;
    const paid = Number(updated.paid) || 0;
    updated.remaining = Math.max(total - paid, 0);
    if (paid >= total && total > 0) updated.status = "Paid";
    else if (paid > 0) updated.status = "Partial";
    else updated.status = "Pending";
    setForm(updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      id: payment ? payment.id : Date.now(),
      client: form.client,
      project: form.project,
      service: form.service,
      total: Number(form.total) || 0,
      paid: Number(form.paid) || 0,
      remaining: Number(form.remaining) || 0,
      method: form.method,
      status: form.status,
      date: form.date,
      notes: form.notes,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <Card className="w-full max-w-2xl shadow-2xl border border-border rounded-2xl max-h-[90vh] overflow-hidden flex flex-col bg-card">
        <form onSubmit={handleSubmit} className="flex flex-col max-h-full">
          {/* Header Block with Logo & Branding */}
          <div className="relative p-6 pb-4 border-b border-border bg-gradient-to-r from-primary/10 via-primary/5 to-transparent flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <img src={logo} alt="GrowSharks Logo" className="h-10 w-auto object-contain" />
              <div>
                <CardTitle className="text-xl font-bold text-foreground">
                  {payment ? "Edit Payment Record" : "Add New Payment"}
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5 font-medium">GrowSharks Accounts & Ledger</p>
              </div>
            </div>
            
            <button
              onClick={onClose}
              type="button"
              className="text-muted-foreground hover:text-foreground transition-colors p-2 rounded-xl hover:bg-muted/80 border border-transparent hover:border-border"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <CardContent className="p-6 overflow-y-auto space-y-6 flex-1">
            
            {/* Section 1: Client & Project Details */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b border-border/40 pb-1">
                Project Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <FaUser className="text-muted-foreground h-3.5 w-3.5" /> Client Name *
                  </Label>
                  <Input
                    name="client"
                    value={form.client}
                    onChange={handleChange}
                    placeholder="Enter client name..."
                    className="rounded-xl border-border focus-visible:ring-primary/20 focus-visible:border-primary text-base py-2 px-3 bg-card h-11"
                    required
                  />
                </div>
                
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <FaBriefcase className="text-muted-foreground h-3.5 w-3.5" /> Project Title
                  </Label>
                  <Input
                    name="project"
                    value={form.project}
                    onChange={handleChange}
                    placeholder="e.g. Website Development..."
                    className="rounded-xl border-border focus-visible:ring-primary/20 focus-visible:border-primary text-base py-2 px-3 bg-card h-11"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <FaLaptopCode className="text-muted-foreground h-3.5 w-3.5" /> Service Category
                </Label>
                <select
                  name="service"
                  value={form.service}
                  onChange={handleChange}
                  className="flex h-11 w-full rounded-xl border border-border bg-card px-3 py-2 text-base text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium"
                >
                  <option>Website</option>
                  <option>Software</option>
                  <option>SEO</option>
                  <option>Marketing</option>
                </select>
              </div>
            </div>

            {/* Section 2: Financial Split */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b border-border/40 pb-1">
                Financial Split
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <FaRupeeSign className="text-muted-foreground h-3.5 w-3.5" /> Total Amount *
                  </Label>
                  <Input
                    type="number"
                    name="total"
                    value={form.total}
                    onChange={handleChange}
                    placeholder="0.00"
                    className="rounded-xl border-border focus-visible:ring-primary/20 focus-visible:border-primary text-base py-2 px-3 bg-card h-11"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <FaRupeeSign className="text-muted-foreground h-3.5 w-3.5" /> Paid Amount
                  </Label>
                  <Input
                    type="number"
                    name="paid"
                    value={form.paid}
                    onChange={handleChange}
                    placeholder="0.00"
                    className="rounded-xl border-border focus-visible:ring-primary/20 focus-visible:border-primary text-base py-2 px-3 bg-card h-11"
                  />
                </div>

                <div className="bg-muted/40 dark:bg-slate-800/40 rounded-xl p-3 border border-border/30 flex flex-col justify-center">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">Remaining balance</p>
                  <p className="text-lg font-bold text-foreground mt-0.5">₹{Number(form.remaining || 0).toLocaleString()}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-muted/40 dark:bg-slate-800/40 rounded-xl p-3 border border-border/30">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">Calculated progress</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 bg-border/40 rounded-full h-2 overflow-hidden">
                      <div 
                        className="bg-primary h-full rounded-full transition-all duration-300"
                        style={{ 
                          width: `${Number(form.total) > 0 ? Math.min((Number(form.paid) / Number(form.total)) * 100, 100) : 0}%` 
                        }}
                      />
                    </div>
                    <span className="text-xs font-bold text-foreground">
                      {Number(form.total) > 0 ? Math.round(Math.min((Number(form.paid) / Number(form.total)) * 100, 100)) : 0}%
                    </span>
                  </div>
                </div>

                <div className="bg-muted/40 dark:bg-slate-800/40 rounded-xl p-3 border border-border/30 flex flex-col justify-center">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">Payment Status</p>
                  <div className="pt-0.5">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                      form.status === "Paid"
                        ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/25"
                        : form.status === "Partial"
                        ? "bg-amber-500/10 text-amber-600 border-amber-500/25"
                        : "bg-danger/10 text-danger border-danger/25"
                    }`}>
                      {form.status}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 3: Date, Method, & Notes */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b border-border/40 pb-1">
                Transaction Settings
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <FaCreditCard className="text-muted-foreground h-3.5 w-3.5" /> Payment Method
                  </Label>
                  <select
                    name="method"
                    value={form.method}
                    onChange={handleChange}
                    className="flex h-11 w-full rounded-xl border border-border bg-card px-3 py-2 text-base text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium"
                  >
                    <option>Cash</option>
                    <option>Bank Transfer</option>
                    <option>UPI</option>
                    <option>Cheque</option>
                  </select>
                </div>
                
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <FaCalendarAlt className="text-muted-foreground h-3.5 w-3.5" /> Date Added
                  </Label>
                  <Input
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleChange}
                    className="rounded-xl border-border focus-visible:ring-primary/20 focus-visible:border-primary text-base py-2 px-3 bg-card h-11"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <FaFileAlt className="text-muted-foreground h-3.5 w-3.5" /> Notes
                </Label>
                <Textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Record any transaction details or check numbers..."
                  rows={2}
                  className="rounded-xl border-border focus-visible:ring-primary/20 focus-visible:border-primary text-base py-2 px-3 bg-card text-foreground"
                />
              </div>
            </div>
          </CardContent>

          {/* Form Footer Action Buttons */}
          <div className="flex justify-end gap-3 p-4 border-t border-border bg-card shrink-0">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="rounded-xl border-border hover:bg-muted/80 text-muted-foreground hover:text-foreground text-base font-semibold px-4 h-11 transition-colors"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              variant="default"
              className="rounded-xl bg-primary hover:bg-primary/95 text-white font-semibold text-base px-5 h-11 transition-all shadow-md shadow-primary/10 hover:scale-[1.02] active:scale-[0.98]"
            >
              {payment ? "Update Payment" : "Save Payment"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

export default PaymentForm;
