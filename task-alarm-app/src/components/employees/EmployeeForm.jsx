import { useEffect, useState } from "react";
import { createEmployee, updateEmployee } from "../../api/employeeApi";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

function EmployeeForm({ employee, onSave, onClose }) {
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", department: "", role: "employee", salary: "", status: "Active" });

  useEffect(() => {
    if (employee) setForm({ ...employee, password: "" });
  }, [employee]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || (!employee && !form.password) || !form.phone || !form.department || !form.salary) {
      alert("Please fill all required fields.");
      return;
    }
    try {
      if (employee) {
        await updateEmployee(employee._id, {
          name: form.name,
          email: form.email,
          phone: form.phone,
          department: form.department,
          salary: Number(form.salary),
          status: form.status,
          role: form.role,
          ...(form.password ? { password: form.password } : {}),
        });
      } else {
        await createEmployee({
          name: form.name,
          email: form.email,
          password: form.password,
          phone: form.phone,
          department: form.department,
          salary: Number(form.salary),
          status: form.status,
          role: form.role,
        });
      }
      if (onSave) onSave();
      onClose();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to save employee");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl shadow-card border border-border rounded-xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-xl font-bold text-foreground">
            {employee ? "Edit Employee" : "Add Employee"}
          </CardTitle>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="mb-1.5 text-foreground">Full Name *</Label>
                <Input name="name" placeholder="John Doe" value={form.name} onChange={handleChange} className="border-border bg-background" required />
              </div>
              <div>
                <Label className="mb-1.5 text-foreground">Email *</Label>
                <Input type="email" name="email" placeholder="john@example.com" value={form.email} onChange={handleChange} className="border-border bg-background" required />
              </div>
              <div>
                <Label className="mb-1.5 text-foreground">{employee ? "Password (leave blank to keep)" : "Password *"}</Label>
                <Input type="password" name="password" placeholder="••••••••" value={form.password} onChange={handleChange} className="border-border bg-background" required={!employee} />
              </div>
              <div>
                <Label className="mb-1.5 text-foreground">Phone *</Label>
                <Input name="phone" placeholder="+91 98765 43210" value={form.phone} onChange={handleChange} className="border-border bg-background" required />
              </div>
              <div>
                <Label className="mb-1.5 text-foreground">Department *</Label>
                <Input name="department" placeholder="Engineering" value={form.department} onChange={handleChange} className="border-border bg-background" required />
              </div>
              <div>
                <Label className="mb-1.5 text-foreground">Salary *</Label>
                <Input type="number" name="salary" placeholder="50000" value={form.salary} onChange={handleChange} className="border-border bg-background" required />
              </div>
              <div>
                <Label className="mb-1.5 text-foreground">Role</Label>
                <select
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  className="flex h-10 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all"
                >
                  <option value="employee">Employee</option>
                  <option value="admin">Admin</option>
                  <option value="cto">CTO</option>
                  <option value="marketing_manager">Marketing Manager</option>
                </select>
              </div>
              <div>
                <Label className="mb-1.5 text-foreground">Status</Label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="flex h-10 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-border">
              <Button type="button" variant="outline" onClick={onClose} className="border-border">
                Cancel
              </Button>
              <Button type="submit" variant="default">
                {employee ? "Update Employee" : "Save Employee"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default EmployeeForm;
