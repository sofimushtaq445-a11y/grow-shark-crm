import MainLayout from "../layout/MainLayout";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { FaFileExcel, FaFilePdf } from "react-icons/fa";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";

function Reports() {
  const leads = JSON.parse(localStorage.getItem("crm_leads")) || [];
  const meetings = JSON.parse(localStorage.getItem("crm_meetings")) || [];
  const website = JSON.parse(localStorage.getItem("website_projects")) || [];
  const software = JSON.parse(localStorage.getItem("software_projects")) || [];
  const seo = JSON.parse(localStorage.getItem("seo_projects")) || [];
  const marketing = JSON.parse(localStorage.getItem("marketing_projects")) || [];
  const payments = JSON.parse(localStorage.getItem("crm_payments")) || [];
  const projects = [...website, ...software, ...seo, ...marketing];

  const totalRevenue = payments.reduce((sum, p) => sum + Number(p.paid || p.total || 0), 0);
  const pendingAmount = payments.reduce((sum, p) => sum + Number(p.remaining || 0), 0);
  const completedPayments = payments.filter((p) => p.status === "Paid").length;
  const pendingPayments = payments.filter((p) => p.status !== "Paid").length;

  const exportExcel = () => {
    const report = [{ "Total Leads": leads.length, Meetings: meetings.length, Projects: projects.length, Payments: payments.length, Revenue: totalRevenue, "Pending Amount": pendingAmount, Completed: completedPayments, Pending: pendingPayments }];
    const ws = XLSX.utils.json_to_sheet(report);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "CRM Report");
    const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8" }), "GrowSharks_CRM_Report.xlsx");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20); doc.text("GrowSharks CRM Report", 14, 20);
    autoTable(doc, { startY: 30, head: [["Report", "Value"]], body: [["Total Leads", leads.length], ["Meetings", meetings.length], ["Projects", projects.length], ["Payments", payments.length], ["Revenue", `₹${totalRevenue.toLocaleString()}`], ["Pending Amount", `₹${pendingAmount.toLocaleString()}`], ["Completed", completedPayments], ["Pending", pendingPayments]], styles: { halign: "center" }, headStyles: { fillColor: [37, 99, 235] } });
    doc.save("GrowSharks_CRM_Report.pdf");
  };

  const cards = [
    { title: "Total Leads", value: leads.length, className: "bg-primary text-white" },
    { title: "Meetings", value: meetings.length, className: "bg-purple-500 text-white" },
    { title: "Projects", value: projects.length, className: "bg-success text-white" },
    { title: "Payments", value: payments.length, className: "bg-warning text-white" },
    { title: "Revenue", value: `₹${totalRevenue.toLocaleString()}`, className: "bg-success text-white" },
    { title: "Pending", value: `₹${pendingAmount.toLocaleString()}`, className: "bg-danger text-white" },
    { title: "Completed", value: completedPayments, className: "bg-info text-white" },
    { title: "Pending P.", value: pendingPayments, className: "bg-orange-500 text-white" },
  ];

  return (
    <MainLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Reports</h1>
          <p className="text-muted-foreground mt-1 text-sm">Export and view your CRM analytics.</p>
        </div>
        <div className="flex gap-3">
          <Button onClick={exportExcel} className="bg-success hover:bg-green-600 text-white shadow-card flex items-center gap-2">
            <FaFileExcel /> Excel
          </Button>
          <Button onClick={exportPDF} className="bg-danger hover:bg-red-600 text-white shadow-card flex items-center gap-2">
            <FaFilePdf /> PDF
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((card) => (
          <Card key={card.title} className={`${card.className} border-0 shadow-card hover:shadow-card-hover hover:scale-[1.02] transition-all duration-200`}>
            <CardContent className="p-5">
              <p className="text-xs opacity-90">{card.title}</p>
              <p className="text-xl sm:text-2xl font-extrabold mt-2">{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </MainLayout>
  );
}

export default Reports;
