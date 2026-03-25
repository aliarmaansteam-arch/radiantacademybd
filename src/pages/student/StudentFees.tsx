import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const statusBadge = (status: string) => {
  switch (status) {
    case "paid": return <Badge className="badge-success border">Paid</Badge>;
    case "due": return <Badge className="badge-warning border">Due</Badge>;
    case "overdue": return <Badge className="badge-destructive border">Overdue</Badge>;
    default: return <Badge variant="secondary">{status}</Badge>;
  }
};

export default function StudentFees() {
  const { data: fees, isLoading } = useQuery({
    queryKey: ["student_fees"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];
      const { data } = await supabase.from("tuition_fees").select("*").eq("student_id", user.id).order("due_date", { ascending: false });
      return data || [];
    },
  });

  if (isLoading) {
    return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  const totalDue = (fees || []).filter((f: any) => f.status !== "paid").reduce((s: number, f: any) => s + Number(f.amount), 0);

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
          {(fees || []).length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No fee records found.</p>
          ) : (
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
                {(fees || []).map((fee: any) => (
                  <TableRow key={fee.id}>
                    <TableCell className="font-medium">{fee.description}</TableCell>
                    <TableCell>৳{Number(fee.amount).toLocaleString()}</TableCell>
                    <TableCell>{fee.due_date}</TableCell>
                    <TableCell>{statusBadge(fee.status)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
