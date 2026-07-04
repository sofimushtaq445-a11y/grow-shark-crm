import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";

function PaymentForm({ payment, onSave, onClose }) {
  const [form, setForm] = useState({
    client: "",
    project: "",
    service: "Website",
    total: 0,
    paid: 0,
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
        total: Number(payment.total) || 0,
        paid: Number(payment.paid) || 0,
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
        total: 0,
        paid: 0,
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
    const updated = {
      ...form,
      [name]: name === "total" || name === "paid" ? Number(value) : value,
    };
    const total = name === "total" ? Number(value) : Number(updated.total);
    const paid = name === "paid" ? Number(value) : Number(updated.paid);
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
      total: Number(form.total),
      paid: Number(form.paid),
      remaining: Number(form.remaining),
      method: form.method,
      status: form.status,
      date: form.date,
      notes: form.notes,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <Card className="w-full max-w-2xl shadow-card border border-border rounded-xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-xl font-bold text-foreground">
            {payment ? "Edit Payment" : "Add New Payment"}
          </CardTitle>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="mb-1.5 text-foreground">Client Name *</Label>
                <Input
                  name="client"
                  value={form.client}
                  onChange={handleChange}
                  placeholder="Enter client name"
                  className="border-border bg-background"
                  required
                />
              </div>
              <div>
                <Label className="mb-1.5 text-foreground">Project Name *</Label>
                <Input
                  name="project"
                  value={form.project}
                  onChange={handleChange}
                  placeholder="Enter project name"
                  className="border-border bg-background"
                  required
                />
              </div>
            </div>

            <div>
              <Label className="mb-1.5 text-foreground">Service</Label>
              <select
                name="service"
                value={form.service}
                onChange={handleChange}
                className="flex h-10 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all"
              >
                <option>Website</option>
                <option>Software</option>
                <option>SEO</option>
                <option>Marketing</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="mb-1.5 text-foreground">Total Amount *</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium">₹</span>
                  <Input
                    type="number"
                    name="total"
                    value={form.total}
                    onChange={handleChange}
                    placeholder="0"
                    className="border-border bg-background pl-7"
                    required
                    min="0"
                  />
                </div>
              </div>
              <div>
                <Label className="mb-1.5 text-foreground">Paid Amount *</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium">₹</span>
                  <Input
                    type="number"
                    name="paid"
                    value={form.paid}
                    onChange={handleChange}
                    placeholder="0"
                    className="border-border bg-background pl-7"
                    required
                    min="0"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="mb-1.5 text-foreground">Remaining</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium">₹</span>
                  <Input
                    value={form.remaining}
                    readOnly
                    className="border-border bg-background pl-7 opacity-60 cursor-not-allowed"
                  />
                </div>
              </div>
              <div>
                <Label className="mb-1.5 text-foreground">Status</Label>
                <Input
                  value={form.status}
                  readOnly
                  className="border-border bg-background opacity-60 cursor-not-allowed"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="mb-1.5 text-foreground">Payment Method</Label>
                <select
                  name="method"
                  value={form.method}
                  onChange={handleChange}
                  className="flex h-10 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all"
                >
                  <option>Cash</option>
                  <option>Bank Transfer</option>
                  <option>UPI</option>
                  <option>Cheque</option>
                </select>
              </div>
              <div>
                <Label className="mb-1.5 text-foreground">Date</Label>
                <Input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  className="border-border bg-background"
                />
              </div>
            </div>

            <div>
              <Label className="mb-1.5 text-foreground">Notes</Label>
              <Textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                placeholder="Add any additional notes..."
                rows={3}
                className="border-border bg-background"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-border">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="border-border"
              >
                Cancel
              </Button>
              <Button type="submit" variant="default">
                {payment ? "Update Payment" : "Save Payment"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default PaymentForm;
