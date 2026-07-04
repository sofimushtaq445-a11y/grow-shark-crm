import { FaCalendarAlt } from "react-icons/fa";

function Header() {
  const name = localStorage.getItem("crm_name") || "Admin";
  const role = localStorage.getItem("crm_role") || "admin";
  const today = new Date();
  const roleLabel = { admin: "Administrator", cto: "Chief Technology Officer", marketing_manager: "Marketing Manager" };

  return (
    <div className="bg-card rounded-xl shadow-card border border-border p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-card-foreground">Welcome back, {name}</h1>
          <p className="mt-1 text-muted-foreground text-sm">{roleLabel[role] || "Team Member"}</p>
          <div className="flex items-center gap-2 mt-2 text-muted-foreground text-xs">
            <FaCalendarAlt className="text-[10px]" />
            <span>{today.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Header;
