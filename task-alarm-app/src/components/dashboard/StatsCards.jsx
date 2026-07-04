import { FaProjectDiagram, FaRupeeSign, FaUsers, FaClock } from "react-icons/fa";

function StatsCards() {
  const website = JSON.parse(localStorage.getItem("website_projects")) || [];
  const software = JSON.parse(localStorage.getItem("software_projects")) || [];
  const seo = JSON.parse(localStorage.getItem("seo_projects")) || [];
  const marketing = JSON.parse(localStorage.getItem("marketing_projects")) || [];
  const leads = JSON.parse(localStorage.getItem("crm_leads")) || [];
  const payments = JSON.parse(localStorage.getItem("crm_payments")) || [];
  const totalProjects = website.length + software.length + seo.length + marketing.length;
  const totalRevenue = payments.reduce((sum, p) => sum + Number(p.paid || p.total || 0), 0);
  const pendingProjects = [...website, ...software, ...seo, ...marketing].filter((p) => p.status?.toLowerCase() !== "completed").length;
  const stats = [
    { title: "Total Projects", value: totalProjects, icon: <FaProjectDiagram size={22} />, color: "#1976D2" },
    { title: "Total Revenue", value: `₹${totalRevenue.toLocaleString()}`, icon: <FaRupeeSign size={22} />, color: "#43A047" },
    { title: "Total Clients", value: leads.length, icon: <FaUsers size={22} />, color: "#7B1FA2" },
    { title: "Pending Projects", value: pendingProjects, icon: <FaClock size={22} />, color: "#FB8C00" },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {stats.map((item) => (
        <div key={item.title} className="bg-card rounded-xl shadow-card border border-border p-5 hover:shadow-card-hover transition-all duration-200">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs font-medium text-muted-foreground">{item.title}</p>
              <h2 className="text-2xl font-bold mt-1" style={{ color: item.color }}>{item.value}</h2>
            </div>
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${item.color}12`, color: item.color }}>{item.icon}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default StatsCards;
