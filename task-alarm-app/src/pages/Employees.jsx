import { getEmployees, deleteEmployee as apiDeleteEmployee } from "../api/employeeApi";
import { useState, useEffect } from "react";
import MainLayout from "../layout/MainLayout";
import EmployeeStats from "../components/employees/EmployeeStats";
import EmployeeTable from "../components/employees/EmployeeTable";
import EmployeeForm from "../components/employees/EmployeeForm";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchEmployees(); }, []);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const { data } = await getEmployees();
      setEmployees(data.employees || []);
    } catch (error) {
      console.error("Failed to fetch employees:", error);
    } finally {
      setLoading(false);
    }
  };

  const saveEmployee = () => { fetchEmployees(); setEditingEmployee(null); setShowForm(false); };

  const deleteEmployee = async (id) => {
    if (!window.confirm("Delete this employee?")) return;
    try { await apiDeleteEmployee(id); fetchEmployees(); }
    catch (error) { alert(error.response?.data?.message || "Failed to delete employee"); }
  };

  const filteredEmployees = employees.filter((emp) => {
    const t = search.toLowerCase();
    return emp.name.toLowerCase().includes(t) || emp.email.toLowerCase().includes(t) || (emp.department || "").toLowerCase().includes(t);
  });

  return (
    <MainLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Employee Management</h1>
          <p className="text-muted-foreground mt-1 text-sm">Manage all employees of your company.</p>
        </div>
        <Button onClick={() => { setEditingEmployee(null); setShowForm(true); }} className="shadow-card whitespace-nowrap">
          + Add Employee
        </Button>
      </div>

      <EmployeeStats employees={employees} />

      <Card className="shadow-card border-border p-4 mb-6">
        <Input
          type="text"
          placeholder="Search employee by name, email, or department..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full"
        />
      </Card>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading employees...</div>
      ) : (
        <EmployeeTable employees={filteredEmployees}
          onEdit={(emp) => { setEditingEmployee(emp); setShowForm(true); }} onDelete={deleteEmployee} />
      )}

      {showForm && (
        <EmployeeForm employee={editingEmployee} onSave={saveEmployee}
          onClose={() => { setShowForm(false); setEditingEmployee(null); }} />
      )}
    </MainLayout>
  );
}

export default Employees;
