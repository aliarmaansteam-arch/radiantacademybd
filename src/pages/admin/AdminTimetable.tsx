import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export default function AdminTimetable() {
  const { data: items, isLoading } = useQuery({
    queryKey: ["admin_timetable"],
    queryFn: async () => { const { data } = await supabase.from("timetable_entries").select("*, batches(name), teachers(full_name)").order("day_of_week").order("start_time"); return data || []; },
  });

  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div><h1 className="font-display text-2xl font-bold">Timetable</h1><p className="text-sm text-muted-foreground">Weekly class schedules (manage via batches)</p></div>
      <Card><CardContent className="p-0">
        {(items || []).length === 0 ? <p className="text-center text-muted-foreground py-12">No timetable entries yet.</p> : (
          <Table>
            <TableHeader><TableRow><TableHead>Day</TableHead><TableHead>Time</TableHead><TableHead>Subject</TableHead><TableHead>Batch</TableHead><TableHead>Teacher</TableHead><TableHead>Room</TableHead></TableRow></TableHeader>
            <TableBody>
              {(items || []).map((item: any) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{days[item.day_of_week] || item.day_of_week}</TableCell>
                  <TableCell>{item.start_time} – {item.end_time}</TableCell>
                  <TableCell>{item.subject}</TableCell>
                  <TableCell className="text-muted-foreground">{(item as any).batches?.name || "—"}</TableCell>
                  <TableCell className="text-muted-foreground">{(item as any).teachers?.full_name || "—"}</TableCell>
                  <TableCell>{item.room || "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent></Card>
    </div>
  );
}
