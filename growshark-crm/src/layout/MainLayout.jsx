import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import NotificationBell from "../components/NotificationBell";
import { FaSun, FaMoon, FaPlus, FaChevronDown, FaUsers, FaLaptopCode, FaCalendarAlt, FaTicketAlt, FaFileInvoice, FaHome, FaBars } from "react-icons/fa";
import { useTheme } from "../context/ThemeContext";
import { motion, AnimatePresence } from "framer-motion";

function MainLayout({ children }) {
  const { dark, toggleTheme } = useTheme();
  const name = localStorage.getItem("crm_name") || "Admin";
  const [quickActionsOpen, setQuickActionsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="flex bg-background min-h-screen">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="flex-1 lg:ml-72 flex flex-col min-h-screen">
        {/* Sticky Header Bar */}
        <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-border bg-card/85 px-4 sm:px-6 lg:px-8 backdrop-blur-md">
          {/* Left: Collapsible hamburger menu + Quick Action button */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-muted-foreground hover:bg-surface-variant hover:text-card-foreground transition-all active:scale-95 border border-transparent hover:border-border"
              aria-label="Open sidebar"
            >
              <FaBars className="text-lg" />
            </button>
            
            <div className="relative">
              <button
                onClick={() => setQuickActionsOpen(!quickActionsOpen)}
                className="flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-semibold text-white bg-primary hover:bg-primary/90 rounded-lg transition-all shadow-card hover:shadow-elevation-2 active:scale-95 min-h-[38px] sm:min-h-[44px]"
              >
                <FaPlus className="text-[10px]" />
                <span className="hidden sm:inline">Quick Action</span>
                <span className="sm:hidden">Action</span>
                <FaChevronDown className={`text-[8px] transition-transform duration-200 ${quickActionsOpen ? "rotate-180" : ""}`} />
              </button>
              
              <AnimatePresence>
                {quickActionsOpen && (
                  <>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="fixed inset-0 z-10"
                      onClick={() => setQuickActionsOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: -8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -8 }}
                      transition={{ type: "spring", duration: 0.25, bounce: 0 }}
                      className="absolute left-0 mt-2 w-56 rounded-xl bg-card border border-border shadow-elevation-3 z-20 py-1.5 focus:outline-none origin-top-left"
                    >
                      <Link
                        to="/leads?action=add-lead"
                        onClick={() => setQuickActionsOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-card-foreground hover:bg-surface-variant hover:text-primary transition-colors min-h-[44px]"
                      >
                        <FaUsers className="text-muted-foreground w-4" />
                        <span>Add New Lead</span>
                      </Link>
                      <Link
                        to="/leads?action=add-project"
                        onClick={() => setQuickActionsOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-card-foreground hover:bg-surface-variant hover:text-primary transition-colors min-h-[44px]"
                      >
                        <FaLaptopCode className="text-muted-foreground w-4" />
                        <span>Add New Project</span>
                      </Link>
                      <Link
                        to="/meetings?action=schedule-meeting"
                        onClick={() => setQuickActionsOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-card-foreground hover:bg-surface-variant hover:text-primary transition-colors min-h-[44px]"
                      >
                        <FaCalendarAlt className="text-muted-foreground w-4" />
                        <span>Schedule Meeting</span>
                      </Link>
                      <Link
                        to="/tickets?action=create-ticket"
                        onClick={() => setQuickActionsOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-card-foreground hover:bg-surface-variant hover:text-primary transition-colors min-h-[44px]"
                      >
                        <FaTicketAlt className="text-muted-foreground w-4" />
                        <span>Create Support Ticket</span>
                      </Link>
                      <Link
                        to="/invoices"
                        onClick={() => setQuickActionsOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-card-foreground hover:bg-surface-variant hover:text-primary transition-colors min-h-[44px]"
                      >
                        <FaFileInvoice className="text-muted-foreground w-4" />
                        <span>Generate Invoice</span>
                      </Link>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Right actions: Notification, Theme, Avatar */}
          <div className="flex items-center gap-3">
            <NotificationBell />
            <button
              onClick={toggleTheme}
              className="w-10 h-10 rounded-lg bg-surface-variant border border-border flex items-center justify-center text-muted-foreground hover:text-card-foreground hover:bg-surface transition-all active:scale-95"
            >
              {dark ? <FaSun className="text-xs" /> : <FaMoon className="text-xs" />}
            </button>
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-xs font-bold text-white shadow-card">
              {name ? name.charAt(0).toUpperCase() : "A"}
            </div>
          </div>
        </header>

        {/* Page Content with animated transition */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-20 lg:pb-8">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            {children}
          </motion.div>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-card/90 border-t border-border backdrop-blur-md lg:hidden flex justify-around items-center h-16 pb-safe-bottom shadow-elevation-3">
        <Link
          to="/"
          className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
            location.pathname === "/" ? "text-primary font-semibold" : "text-muted-foreground hover:text-card-foreground"
          }`}
        >
          <FaHome className="text-lg mb-0.5" />
          <span className="text-[10px]">Dashboard</span>
        </Link>
        <Link
          to="/leads"
          className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
            location.pathname === "/leads" ? "text-primary font-semibold" : "text-muted-foreground hover:text-card-foreground"
          }`}
        >
          <FaUsers className="text-lg mb-0.5" />
          <span className="text-[10px]">Leads</span>
        </Link>
        <Link
          to="/projects"
          className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
            location.pathname === "/projects" ? "text-primary font-semibold" : "text-muted-foreground hover:text-card-foreground"
          }`}
        >
          <FaLaptopCode className="text-lg mb-0.5" />
          <span className="text-[10px]">Projects</span>
        </Link>
        <Link
          to="/meetings"
          className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
            location.pathname === "/meetings" ? "text-primary font-semibold" : "text-muted-foreground hover:text-card-foreground"
          }`}
        >
          <FaCalendarAlt className="text-lg mb-0.5" />
          <span className="text-[10px]">Meetings</span>
        </Link>
        <button
          onClick={() => setMobileOpen(true)}
          className="flex flex-col items-center justify-center flex-1 h-full text-muted-foreground hover:text-card-foreground transition-colors"
        >
          <FaBars className="text-lg mb-0.5" />
          <span className="text-[10px]">More</span>
        </button>
      </div>
    </div>
  );
}


export default MainLayout;
