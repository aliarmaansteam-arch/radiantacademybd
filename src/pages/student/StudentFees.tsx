import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { studentFees } from "@/lib/mock-data";

const statusBadge = (status: string) => {
  switch (status) {
    case "paid": return <Badge className="badge-success border">Paid</Badge>;
    case "due": return <Badge className="badge-warning border">Due</Badge>;
    case "overdue": return <Badge className="badge-destructive border">Overdue</Badge>;
    default: return <Badge variant="secondary">{status}</Badge>;
  }
};

export default function StudentFees() {
  const totalDue = studentFees.filter(f => f.status !== "paid").reduce((s, f) => s + f.amount, 0);

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-warning/10 to-warning/5 border-warning/20">
        <CardContent className="p-5">
          <p className="text-sm text-muted-foreground">Total Outstanding</p>
          <p className="text-3xl font-bold">৳{totalDue.toLocaleString()}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Fee History</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Description</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {studentFees.map(fee => (
                <TableRow key={fee.id}>
                  <TableCell className="font-medium">{fee.description}</TableCell>
                  <TableCell>৳{fee.amount.toLocaleString()}</TableCell>
                  <TableCell>{fee.due_date}</TableCell>
                  <TableCell>{statusBadge(fee.status)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
