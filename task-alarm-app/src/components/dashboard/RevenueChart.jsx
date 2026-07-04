import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts";

function RevenueChart() {
  const payments = JSON.parse(localStorage.getItem("crm_payments")) || [];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const data = months.map((m, i) => ({ month: m, revenue: 0 }));
  payments.forEach((p) => { if (!p.date) return; const d = new Date(p.date); if (isNaN(d.getTime())) return; data[d.getMonth()].revenue += Number(p.paid || p.total || 0); });

  return (
    <div className="bg-card rounded-xl shadow-card border border-border p-5 sm:p-6">
      <h2 className="text-base font-semibold mb-5 text-card-foreground">Monthly Revenue</h2>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} stroke="var(--border)" />
          <YAxis tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} stroke="var(--border)" />
          <Tooltip formatter={(v) => [`₹${Number(v).toLocaleString()}`, "Revenue"]} contentStyle={{ borderRadius: "10px", border: "1px solid var(--border)", background: "var(--card)", color: "var(--card-foreground)" }} />
          <Line type="monotone" dataKey="revenue" stroke="#1976D2" strokeWidth={2.5} dot={{ r: 3, fill: "#1976D2" }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default RevenueChart;
