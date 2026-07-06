import logo from "../assets/logo.png";
import { NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FaHome, FaUsers, FaLaptopCode, FaCalendarAlt, FaMoneyBillWave, FaChartBar, FaUserTie, FaCog, FaSignOutAlt, FaFileInvoice, FaComments, FaTimes, FaBars, FaTicketAlt, FaCheckCircle, FaBell } from "react-icons/fa";
import { useState } from "react";

function Sidebar() {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const role = localStorage.getItem("crm_role");
  const name = localStorage.getItem("crm_name");

  const handleLogout = () => {
    localStorage.removeItem("crm_loggedIn");
    localStorage.removeItem("crm_role");
    localStorage.removeItem("crm_name");
    localStorage.removeItem("crm_currentUser");
    localStorage.removeItem("crm_token");
    navigate("/login");
  };

  const adminMenu = [
    { name: "Dashboard", icon: <FaHome />, path: "/" },
    { name: "Leads", icon: <FaUsers />, path: "/leads" },
    { name: "Converted Leads", icon: <FaCheckCircle />, path: "/converted" },
    { name: "Projects", icon: <FaLaptopCode />, path: "/projects" },
    { name: "Meetings & Follow-ups", icon: <FaCalendarAlt />, path: "/meetings" },
    { name: "Payments", icon: <FaMoneyBillWave />, path: "/payments" },
    { name: "Invoices", icon: <FaFileInvoice />, path: "/invoices" },
    { name: "Tickets", icon: <FaTicketAlt />, path: "/tickets" },
    { name: "Reports", icon: <FaChartBar />, path: "/reports" },
    { name: "Employees", icon: <FaUserTie />, path: "/employees" },
    { name: "Communication", icon: <FaComments />, path: "/communication" },
    { name: "Notifications", icon: <FaBell />, path: "/notifications-page" },
    { name: "Settings", icon: <FaCog />, path: "/settings" },
  ];
  const menuItems = adminMenu;

  const roleBadgeColor = { admin: "bg-primary", cto: "bg-emerald-600", marketing_manager: "bg-amber-600" };
  const roleLabel = { admin: "Admin", cto: "CTO", marketing_manager: "Marketing Manager" };

  const renderSidebarContent = () => (
    <>
      <div className="px-5 py-5 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg overflow-hidden shadow-card">
            <img src={logo} alt="GrowSharks" className="w-full h-full object-cover" />
          </div>
          <div>
            <h1 className="text-base font-bold text-card-foreground">GROWSHARKS</h1>
            <p className="text-muted-foreground text-[11px]">Together We Grow</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
        {menuItems.map((item) => (
          <NavLink key={item.name} to={item.path} onClick={() => setMobileOpen(false)}
            className={({ isActive }) => `flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-150 group ${isActive ? "bg-primary/10 text-primary font-semibold" : "text-muted-foreground hover:bg-surface-variant hover:text-card-foreground"}`}>
            <span className="text-base w-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-115">{item.icon}</span>
            <span className="truncate">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-4 pb-4">
        <div className="bg-surface-variant rounded-lg border border-border p-3">
          <div className="flex items-center gap-3 mb-3">
            <div className={`w-9 h-9 rounded-full ${roleBadgeColor[role] || roleBadgeColor.admin} flex items-center justify-center text-sm font-bold text-white shadow-card`}>
              {name ? name.charAt(0).toUpperCase() : "A"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm text-card-foreground truncate">{name || "Administrator"}</p>
              <p className="text-xs text-muted-foreground">{roleLabel[role] || "Admin"}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full flex items-center gap-2 justify-center py-2 rounded-lg text-sm font-medium text-danger hover:bg-red-50 dark:hover:bg-red-900/20 transition-all border border-danger/20 hover:scale-[1.02] active:scale-95">
            <FaSignOutAlt className="text-xs" />Sign Out
          </button>
        </div>
      </div>
    </>
  );

  return (
    <>
      <button onClick={() => setMobileOpen(true)} className="fixed top-4 left-4 z-40 lg:hidden bg-primary text-white p-3 rounded-lg shadow-elevation-2 active:scale-95 transition-all">
        <FaBars className="text-xl" />
      </button>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/40 z-40 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />

            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.3 }}
              className="fixed left-0 top-0 h-screen w-72 bg-card border-r border-border flex flex-col z-50 lg:hidden shadow-elevation-4"
            >
              <button onClick={() => setMobileOpen(false)} className="absolute top-4 right-4 text-muted-foreground hover:text-card-foreground p-1">
                <FaTimes className="text-xl" />
              </button>
              {renderSidebarContent()}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Persistent Sidebar */}
      <aside className="fixed left-0 top-0 h-screen w-72 bg-card border-r border-border flex-col z-30 hidden lg:flex">
        {renderSidebarContent()}
      </aside>
    </>
  );
}

export default Sidebar;
