import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../ui/table";
import { cn } from "../../lib/utils";

function EmployeeTable({ employees, onEdit, onDelete }) {
  const roleBadge = (role) => {
    switch (role?.toLowerCase()) {
      case "admin":
        return <Badge className="bg-primary/10 text-primary">admin</Badge>;
      case "cto":
        return <Badge variant="success">cto</Badge>;
      case "marketing_manager":
        return <Badge variant="warning">marketing manager</Badge>;
      default:
        return <Badge variant="info">employee</Badge>;
    }
  };

  return (
    <Card className="shadow-card border border-border rounded-xl overflow-hidden">
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 border-b border-border">
              {["Name", "Email", "Department", "Role", "Salary", "Status", "Actions"].map((h) => (
                <TableHead
                  key={h}
                  className={cn(
                    "text-xs font-semibold uppercase tracking-wider",
                    h === "Actions" && "text-center"
                  )}
                >
                  {h}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {employees.length === 0 ? (
              <TableRow>
                <TableCell colSpan="7" className="text-center p-16">
                  <div className="flex flex-col items-center text-muted-foreground">
                    <svg className="w-12 h-12 mb-3 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <p className="text-sm font-medium">No employees found</p>
                    <p className="text-xs mt-1 opacity-70">Get started by adding a new employee</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              employees.map((employee) => (
                <TableRow
                  key={employee._id}
                  className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors"
                >
                  <TableCell>
                    <span className="font-medium text-sm text-foreground">{employee.name}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{employee.email}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{employee.department || "—"}</span>
                  </TableCell>
                  <TableCell>
                    {roleBadge(employee.role?.replace("_", " "))}
                  </TableCell>
                  <TableCell>
                    <span className="text-sm font-medium text-foreground">
                      ₹{Number(employee.salary || 0).toLocaleString()}
                    </span>
                  </TableCell>
                  <TableCell>
                    {employee.status === "Active" ? (
                      <Badge variant="success">Active</Badge>
                    ) : (
                      <Badge className="bg-danger/10 text-danger">Inactive</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(employee)}
                        className="h-8 px-3 text-warning hover:bg-warning/10 hover:text-warning"
                      >
                        <svg className="w-3.5 h-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDelete(employee._id)}
                        className="h-8 px-3 text-danger hover:bg-danger/10 hover:text-danger"
                      >
                        <svg className="w-3.5 h-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export default EmployeeTable;
