import { useState, useEffect } from "react";
import MainLayout from "../layout/MainLayout";
import PaymentForm from "../components/payments/PaymentForm";
import PaymentTable from "../components/payments/PaymentTable";
import { getPayments, createPayment, updatePayment, deletePayment } from "../api/paymentApi";
import { getInvoices } from "../api/invoiceApi";
import { downloadPaymentInvoice } from "../utils/invoicePdf";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card } from "../components/ui/card";
import { FaGlobe, FaLaptopCode, FaSearch, FaBullhorn } from "react-icons/fa";

function Payments() {
  const [payments, setPayments] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchPayments(); }, []);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const [paymentsRes, invoicesRes] = await Promise.allSettled([
        getPayments(),
        getInvoices(),
      ]);
      if (paymentsRes.status === "fulfilled") {
        setPayments(paymentsRes.value.data.payments || []);
      }
      if (invoicesRes.status === "fulfilled") {
        setInvoices(invoicesRes.value.data.invoices || []);
      }
    } catch (error) {
      console.error("Failed to fetch payments:", error);
    } finally {
      setLoading(false);
    }
  };

  const savePayment = async (paymentData) => {
    try {
      const payload = {
        clientName: paymentData.client, projectName: paymentData.project, service: paymentData.service,
        total: paymentData.total, paid: paymentData.paid, remaining: paymentData.remaining,
        method: paymentData.method, status: paymentData.status, date: paymentData.date, notes: paymentData.notes,
      };
      if (editingPayment) {
        await updatePayment(editingPayment._id, payload);
      } else {
        const { data } = await createPayment(payload);
        if (data?.invoice) {
          downloadPaymentInvoice(data.invoice);
        }
      }
      fetchPayments();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to save payment");
    }
    setEditingPayment(null);
    setShowForm(false);
  };

  const handleDeletePayment = async (id) => {
    if (!window.confirm("Delete this payment?")) return;
    try { await deletePayment(id); fetchPayments(); }
    catch (error) { alert(error.response?.data?.message || "Failed to delete payment"); }
  };

  const handleDownloadInvoice = async (payment) => {
    try {
      const { data } = await getInvoices();
      const invoices = data.invoices || [];
      const matchingInvoice = invoices.find(inv => {
        if (!inv.payment) return false;
        const invPaymentId = typeof inv.payment === "object"
          ? (inv.payment._id ? inv.payment._id.toString() : "")
          : inv.payment.toString();
        return invPaymentId === payment.id;
      });
      
      if (matchingInvoice) {
        downloadPaymentInvoice(matchingInvoice);
      } else {
        const fallbackInvoice = {
          invoiceNo: `INV-${payment.id.slice(-6).toUpperCase()}`,
          date: payment.date || new Date().toISOString(),
          clientName: payment.client || "Client",
          projectName: payment.project || "",
          serviceType: payment.service || "Website",
          items: [{
            service: payment.service || "Website",
            description: payment.project || "",
            quantity: 1,
            rate: payment.total || 0
          }],
          subtotal: payment.total || 0,
          taxPercent: 18,
          taxAmount: Math.round((payment.total || 0) * 0.18),
          grandTotal: Math.round((payment.total || 0) * 1.18)
        };
        downloadPaymentInvoice(fallbackInvoice);
      }
    } catch (error) {
      console.error("Failed to download invoice:", error);
      alert("Failed to download invoice");
    }
  };

  const filteredPayments = payments.filter((p) => {
    const term = search.toLowerCase();
    return (p.clientName || "").toLowerCase().includes(term) || (p.projectName || "").toLowerCase().includes(term);
  });

  const mappedPayments = filteredPayments.map((p) => {
    const matchingInvoice = invoices.find(inv => {
      if (!inv.payment) return false;
      const invPaymentId = typeof inv.payment === "object"
        ? (inv.payment._id ? inv.payment._id.toString() : "")
        : inv.payment.toString();
      return invPaymentId === p._id;
    });

    return {
      id: p._id, client: p.clientName, project: p.projectName, service: p.service,
      total: p.total, paid: p.paid, remaining: p.remaining, method: p.method,
      status: p.status, date: p.date ? new Date(p.date).toISOString().split("T")[0] : "", notes: p.notes,
      invoiceNo: matchingInvoice ? matchingInvoice.invoiceNo : "—",
    };
  });

  const serviceStats = (payments || []).reduce(
    (acc, p) => {
      const s = p.service || "Website";
      const paid = Number(p.paid || 0);
      if (acc[s] !== undefined) {
        acc[s].amount += paid;
        acc[s].count += 1;
      }
      return acc;
    },
    {
      Website: { amount: 0, count: 0 },
      Software: { amount: 0, count: 0 },
      SEO: { amount: 0, count: 0 },
      Marketing: { amount: 0, count: 0 },
    }
  );

  return (
    <MainLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Payments</h1>
          <p className="text-muted-foreground mt-1 text-sm">Track all payment transactions.</p>
        </div>
        <Button onClick={() => { setEditingPayment(null); setShowForm(true); }} className="shadow-lg whitespace-nowrap">+ Add Payment</Button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          {
            title: "Website Projects",
            amount: serviceStats.Website.amount,
            count: serviceStats.Website.count,
            color: "#06B6D4", // cyan-500
            icon: <FaGlobe size={20} />,
            bgLight: "bg-cyan-500/10",
          },
          {
            title: "Software Projects",
            amount: serviceStats.Software.amount,
            count: serviceStats.Software.count,
            color: "#F97316", // orange-500
            icon: <FaLaptopCode size={20} />,
            bgLight: "bg-orange-500/10",
          },
          {
            title: "SEO Projects",
            amount: serviceStats.SEO.amount,
            count: serviceStats.SEO.count,
            color: "#10B981", // emerald-500
            icon: <FaSearch size={20} />,
            bgLight: "bg-emerald-500/10",
          },
          {
            title: "Marketing Projects",
            amount: serviceStats.Marketing.amount,
            count: serviceStats.Marketing.count,
            color: "#EC4899", // pink-500
            icon: <FaBullhorn size={20} />,
            bgLight: "bg-pink-500/10",
          },
        ].map((item) => (
          <Card key={item.title} className="p-5 border border-border shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 bg-card">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{item.title}</p>
                <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                  ₹{item.amount.toLocaleString("en-IN")}
                </h3>
                <p className="text-[10px] font-semibold text-muted-foreground">
                  {item.count} {item.count === 1 ? "transaction" : "transactions"}
                </p>
              </div>
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.bgLight}`}
                style={{ color: item.color }}
              >
                {item.icon}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-4 mb-6">
        <Input type="text" placeholder="Search Client or Project..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </Card>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading payments...</div>
      ) : (
        <PaymentTable payments={mappedPayments}
          onEdit={(p) => { setEditingPayment(p); setShowForm(true); }}
          onDelete={handleDeletePayment}
          onDownloadInvoice={handleDownloadInvoice} />
      )}

      {showForm && (
        <PaymentForm payment={editingPayment} onSave={savePayment}
          onClose={() => { setShowForm(false); setEditingPayment(null); }} />
      )}
    </MainLayout>
  );
}

export default Payments;
