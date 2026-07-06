import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../ui/table";
import { cn } from "../../lib/utils";

function getStatusBadge(status) {
  switch (status) {
    case "Paid":
      return <Badge variant="success">Paid</Badge>;
    case "Partial":
      return <Badge variant="warning">Partial</Badge>;
    default:
      return <Badge className="bg-danger/10 text-danger">Pending</Badge>;
  }
}

function PaymentTable({ payments = [], onEdit, onDelete, onDownloadInvoice }) {
  return (
    <Card className="shadow-card border border-border rounded-xl overflow-hidden">
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 border-b border-border">
              {["Client", "Invoice No", "Project", "Service", "Total", "Paid", "Remaining", "Method", "Status", "Actions"].map((h) => (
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
            {payments.length === 0 ? (
              <TableRow>
                <TableCell colSpan="10" className="text-center py-16">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                      <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" />
                      </svg>
                    </div>
                    <p className="text-muted-foreground text-sm font-medium">No payments found</p>
                    <p className="text-muted-foreground/60 text-xs">Add a payment to get started</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              payments.map((payment) => {
                const total = Number(payment.total ?? 0);
                const paid = Number(payment.paid ?? 0);
                const remaining =
                  payment.remaining !== undefined
                     ? Number(payment.remaining)
                     : total - paid;
                return (
                  <TableRow
                    key={payment.id}
                    className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors"
                  >
                    <TableCell>
                      <span className="text-sm font-medium text-foreground">{payment.client || "-"}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">{payment.invoiceNo || "—"}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">{payment.project || "-"}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">{payment.service || "-"}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm font-semibold text-foreground">₹{total.toLocaleString("en-IN")}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm font-semibold text-success">₹{paid.toLocaleString("en-IN")}</span>
                    </TableCell>
                    <TableCell>
                      <span className={cn("text-sm font-semibold", remaining > 0 ? "text-danger" : "text-muted-foreground")}>
                        ₹{remaining.toLocaleString("en-IN")}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">{payment.method || "-"}</span>
                    </TableCell>
                    <TableCell>{getStatusBadge(payment.status)}</TableCell>
                    <TableCell>
                      <div className="flex gap-2 justify-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onDownloadInvoice && onDownloadInvoice(payment)}
                          className="h-8 px-3 text-success hover:bg-success/10 hover:text-success"
                        >
                          <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          Invoice
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onEdit(payment)}
                          className="h-8 px-3 text-warning hover:bg-warning/10 hover:text-warning"
                        >
                          <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onDelete(payment.id)}
                          className="h-8 px-3 text-danger hover:bg-danger/10 hover:text-danger"
                        >
                          <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export default PaymentTable;
