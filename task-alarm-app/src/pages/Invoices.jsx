import { useState, useEffect } from "react";
import MainLayout from "../layout/MainLayout";
import { getInvoices, createInvoice } from "../api/invoiceApi";
import { downloadPaymentInvoice, COMPANY, createPdfDoc } from "../utils/invoicePdf";
import { FaDownload, FaFileInvoice, FaPlus, FaTrash, FaEye } from "react-icons/fa";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { cn } from "../lib/utils";

const emptyItem = () => ({ service: "", description: "", quantity: "1", rate: "" });

function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState(null);

  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [items, setItems] = useState([emptyItem()]);
  const [taxPercent, setTaxPercent] = useState(18);
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState("Thank you for your business! We look forward to working with you again.");

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const { data } = await getInvoices();
      setInvoices(data.invoices || []);
    } catch (error) {
      console.error("Failed to fetch invoices:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateItem = (index, field, value) => {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  };

  const addItem = () => setItems((prev) => [...prev, emptyItem()]);
  const removeItem = (index) => { if (items.length <= 1) return; setItems((prev) => prev.filter((_, i) => i !== index)); };

  const subtotal = items.reduce((sum, item) => sum + (parseFloat(item.quantity) || 0) * (parseFloat(item.rate) || 0), 0);
  const discountAmount = subtotal * (discount / 100);
  const afterDiscount = subtotal - discountAmount;
  const taxAmount = afterDiscount * (taxPercent / 100);
  const grandTotal = afterDiscount + taxAmount;

  const generateInvoice = async () => {
    if (!clientName.trim()) {
      alert("Please enter client name.");
      return;
    }
    try {
      const { data } = await createInvoice({
        clientName,
        clientEmail,
        clientPhone,
        clientAddress,
        projectName: "",
        serviceType: items[0]?.service || "Website",
        items: items.map(item => ({
          service: item.service,
          description: item.description,
          quantity: Number(item.quantity) || 1,
          rate: Number(item.rate) || 0
        })),
        taxPercent,
        discount,
        notes,
      });

      fetchInvoices();

      const savedInvoice = data.invoice;
      const invoiceDate = new Date(savedInvoice.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
      const doc = createPdfDoc(savedInvoice.invoiceNo, invoiceDate, { name: savedInvoice.clientName, email: savedInvoice.clientEmail, phone: savedInvoice.clientPhone, address: savedInvoice.clientAddress }, savedInvoice.items);
      doc.save(`Invoice_${savedInvoice.invoiceNo}_${savedInvoice.clientName.replace(/\s+/g, "_")}.pdf`);

      setClientName("");
      setClientEmail("");
      setClientPhone("");
      setClientAddress("");
      setItems([emptyItem()]);
      setDiscount(0);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to create invoice");
    }
  };

  const handlePreview = (payment) => {
    setPreview(payment);
  };

  return (
    <MainLayout>
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="bg-gradient-to-br from-blue-600 to-cyan-500 p-2.5 rounded-xl shadow-lg"><FaFileInvoice className="text-white text-lg" /></div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Invoices</h1>
            <p className="text-muted-foreground text-sm">Create and manage professional GrowSharks invoices.</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          <Card className="p-6">
            <h2 className="text-base font-bold text-foreground mb-5 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 text-xs font-bold">1</span>
              Client Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><Label className="mb-1.5">Client Name *</Label><Input type="text" value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="e.g. Acme Corporation" /></div>
              <div><Label className="mb-1.5">Client Email</Label><Input type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} placeholder="client@example.com" /></div>
              <div><Label className="mb-1.5">Client Phone</Label><Input type="tel" value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} placeholder="+91 XXXXXXXXXX" /></div>
              <div><Label className="mb-1.5">Client Address</Label><Input type="text" value={clientAddress} onChange={(e) => setClientAddress(e.target.value)} placeholder="City, State, Country" /></div>
            </div>
          </Card>
        </div>

        <div>
          <Card className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl shadow-lg p-6 text-white h-full border-none">
            <h3 className="text-sm font-bold mb-4 opacity-90">GrowSharks</h3>
            <div className="space-y-2 text-xs text-slate-300">
              <p className="font-medium text-white">{COMPANY.name}</p>
              <p>{COMPANY.email}</p>
              <p>{COMPANY.phone}</p>
              <p className="leading-relaxed">{COMPANY.address}</p>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-700">
              <p className="text-[10px] text-slate-500 italic">{COMPANY.tagline}</p>
            </div>
          </Card>
        </div>
      </div>

      <Card className="p-6 mb-8">
            <h2 className="text-base font-bold text-foreground mb-5 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 text-xs font-bold">2</span>
          Invoice Items
        </h2>
        <div className="space-y-3 mb-4">
          <div className="hidden sm:grid grid-cols-12 gap-2 px-1">
            <span className="col-span-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Service</span>
            <span className="col-span-4 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Description</span>
            <span className="col-span-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Qty</span>
            <span className="col-span-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Rate (₹)</span>
            <span className="col-span-1"></span>
          </div>
          {items.map((item, index) => (
            <div key={index} className="grid grid-cols-12 gap-2 items-center bg-surface-variant rounded-xl p-2.5">
              <div className="col-span-12 sm:col-span-3">
                <Input type="text" value={item.service} onChange={(e) => updateItem(index, "service", e.target.value)} placeholder="Service name" className="text-xs" />
              </div>
              <div className="col-span-12 sm:col-span-4">
                <Input type="text" value={item.description} onChange={(e) => updateItem(index, "description", e.target.value)} placeholder="Brief description" className="text-xs" />
              </div>
              <div className="col-span-4 sm:col-span-2">
                <Input type="number" min="1" value={item.quantity} onChange={(e) => updateItem(index, "quantity", e.target.value)} className="text-xs text-center" />
              </div>
              <div className="col-span-4 sm:col-span-2">
                <Input type="number" min="0" value={item.rate} onChange={(e) => updateItem(index, "rate", e.target.value)} placeholder="0" className="text-xs text-center" />
              </div>
              <div className="col-span-4 sm:col-span-1 flex justify-center">
                <Button variant="ghost" size="sm" onClick={() => removeItem(index)} disabled={items.length <= 1} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-20 disabled:cursor-not-allowed">
                  <FaTrash className="text-xs" />
                </Button>
              </div>
            </div>
          ))}
        </div>
        <Button variant="ghost" size="sm" onClick={addItem} className="text-blue-600 dark:text-blue-400 hover:text-blue-700 gap-1.5">
          <FaPlus className="text-[10px]" /> Add Line Item
        </Button>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <Card className="p-6">
            <h2 className="text-base font-bold text-foreground mb-5 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 text-xs font-bold">3</span>
            Tax & Discount
          </h2>
          <div className="space-y-4">
            <div><Label className="mb-1.5">Discount (%)</Label><Input type="number" min="0" max="100" value={discount} onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)} /></div>
            <div><Label className="mb-1.5">Tax (GST %)</Label><Input type="number" min="0" max="100" value={taxPercent} onChange={(e) => setTaxPercent(parseFloat(e.target.value) || 0)} /></div>
            <div><Label className="mb-1.5">Notes</Label><Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className="resize-none" /></div>
          </div>
        </Card>

        <div className="lg:col-span-2">
          <Card className="bg-gradient-to-br from-blue-600 to-cyan-500 rounded-2xl shadow-lg p-6 text-white border-none">
            <h2 className="text-base font-bold mb-5">Invoice Summary</h2>
            <div className="space-y-3">
              <div className="flex justify-between text-sm opacity-90">
                <span>Subtotal</span>
                <span className="font-medium">₹{subtotal.toLocaleString("en-IN")}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sm text-red-200">
                  <span>Discount ({discount}%)</span>
                  <span className="font-medium">-₹{discountAmount.toLocaleString("en-IN")}</span>
                </div>
              )}
              <div className="flex justify-between text-sm opacity-90">
                <span>Tax (GST {taxPercent}%)</span>
                <span className="font-medium">₹{taxAmount.toLocaleString("en-IN")}</span>
              </div>
              <div className="border-t border-white/30 pt-3 mt-3">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold">Grand Total</span>
                  <span className="text-2xl font-extrabold">₹{grandTotal.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>
            <Button onClick={generateInvoice} className="w-full mt-5 bg-white text-blue-600 font-bold py-3 hover:bg-blue-50 shadow-lg">
              <FaDownload className="mr-2" /> Generate & Download PDF
            </Button>
          </Card>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading invoices...</div>
      ) : invoices.length === 0 ? (
        <Card className="text-center py-12">
          <p className="text-muted-foreground text-sm">No invoices recorded yet.</p>
        </Card>
      ) : (
        <>
          <div className="mb-4">
            <h2 className="text-lg font-bold text-foreground">Recorded Invoices</h2>
          </div>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-surface-variant">
                  <TableRow>
                    {["Invoice No", "Client", "Project", "Service", "Subtotal", "Tax", "Grand Total", "Status", "Actions"].map((h) => (
                      <TableHead key={h} className={cn("p-4 text-left text-xs font-semibold text-muted-foreground", h === "Actions" && "text-center")}>{h}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map((invoice) => (
                    <TableRow key={invoice._id}>
                      <TableCell className="p-4 font-semibold text-xs text-blue-600 dark:text-blue-400">{invoice.invoiceNo}</TableCell>
                      <TableCell className="p-4 font-medium text-sm text-foreground">{invoice.clientName}</TableCell>
                      <TableCell className="p-4 text-sm text-muted-foreground">{invoice.projectName || "-"}</TableCell>
                      <TableCell className="p-4 text-sm text-muted-foreground">{invoice.serviceType || "-"}</TableCell>
                      <TableCell className="p-4 text-sm text-foreground">₹{invoice.subtotal?.toLocaleString("en-IN")}</TableCell>
                      <TableCell className="p-4 text-sm text-muted-foreground">₹{invoice.taxAmount?.toLocaleString("en-IN")} ({invoice.taxPercent}%)</TableCell>
                      <TableCell className="p-4 text-sm text-green-600 font-semibold">₹{invoice.grandTotal?.toLocaleString("en-IN")}</TableCell>
                      <TableCell className="p-4">
                        <Badge className={cn("px-3 py-1 text-xs font-semibold rounded-full",
                          invoice.status === "Paid" ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                            : invoice.status === "Partial" ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                              : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                        )}>{invoice.status}</Badge>
                      </TableCell>
                      <TableCell className="p-4 text-center">
                        <div className="flex justify-center gap-1.5">
                          <Button variant="ghost" size="sm" onClick={() => handlePreview(invoice)} className="bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 p-2 rounded-lg">
                            <FaEye className="text-xs" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => downloadPaymentInvoice(invoice)} className="bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 p-2 rounded-lg">
                            <FaDownload className="text-xs" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </>
      )}

      {preview && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-5 border-b border-border flex justify-between items-center">
              <h2 className="text-lg font-bold text-foreground">Invoice Preview</h2>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => downloadPaymentInvoice(preview)}><FaDownload className="mr-2" /> Download</Button>
                <Button variant="outline" size="sm" onClick={() => setPreview(null)}>Close</Button>
              </div>
            </div>
            <div className="p-6">
              <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl p-6 text-white mb-6">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-2xl font-extrabold">{COMPANY.name}</h3>
                    <p className="text-slate-400 text-sm italic">{COMPANY.tagline}</p>
                    <p className="text-slate-400 text-xs mt-2">{COMPANY.email}</p>
                    <p className="text-slate-400 text-xs">{COMPANY.phone}</p>
                    <p className="text-slate-400 text-xs">{COMPANY.address}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400">Invoice No</p>
                    <p className="font-bold">{preview.invoiceNo}</p>
                    <p className="text-xs text-slate-400 mt-2">Date</p>
                    <p className="text-sm">{new Date(preview.date || preview.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</p>
                  </div>
                </div>
                <div className="bg-slate-800 rounded-lg p-4">
                  <p className="text-xs text-slate-400 mb-1">Bill To</p>
                  <p className="font-bold">{preview.clientName}</p>
                  <p className="text-sm text-slate-300">{preview.projectName || "-"}</p>
                </div>
              </div>
              <div className="bg-surface-variant rounded-xl p-4 mb-6">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div><p className="text-xs text-muted-foreground">Subtotal</p><p className="text-base sm:text-lg font-bold text-foreground">₹{preview.subtotal?.toLocaleString("en-IN")}</p></div>
                  <div><p className="text-xs text-muted-foreground">Tax ({preview.taxPercent}%)</p><p className="text-base sm:text-lg font-bold text-indigo-600">₹{preview.taxAmount?.toLocaleString("en-IN")}</p></div>
                  <div><p className="text-xs text-green-600">Grand Total</p><p className="text-base sm:text-lg font-bold text-green-600">₹{preview.grandTotal?.toLocaleString("en-IN")}</p></div>
                </div>
              </div>
              <p className="text-center text-sm text-muted-foreground italic">{COMPANY.tagline}</p>
            </div>
          </Card>
        </div>
      )}
    </MainLayout>
  );
}

export default Invoices;
