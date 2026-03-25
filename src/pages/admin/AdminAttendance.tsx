import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const statusColor: Record<string, string> = { present: "badge-success", absent: "badge-destructive", late: "badge-warning", excused: "" };

export default function AdminAttendance() {
  const { data: items, isLoading } = useQuery({
    queryKey: ["admin_attendance"],
    queryFn: async () => { const { data } = await supabase.from("attendance").select("*, profiles(full_name, student_id)").order("date", { ascending: false }).limit(200); return data || []; },
  });

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div><h1 className="font-display text-2xl font-bold">Attendance</h1><p className="text-sm text-muted-foreground">Daily attendance records</p></div>
      <Card><CardContent className="p-0">
        {(items || []).length === 0 ? <p className="text-center text-muted-foreground py-12">No attendance records yet.</p> : (
          <Table>
            <TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Date</TableHead><TableHead>Status</TableHead><TableHead>Remarks</TableHead></TableRow></TableHeader>
            <TableBody>
              {(items || []).map((item: any) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{(item as any).profiles?.full_name || "—"}</TableCell>
                  <TableCell className="text-muted-foreground">{item.date}</TableCell>
                  <TableCell><Badge className={`${statusColor[item.status] || ""} border capitalize`}>{item.status}</Badge></TableCell>
                  <TableCell className="text-muted-foreground">{item.remarks || "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent></Card>
    </div>
  );
}
