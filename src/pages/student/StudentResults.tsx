import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export default function StudentResults() {
  const { data: results, isLoading } = useQuery({
    queryKey: ["student_results"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];
      const { data } = await supabase.from("exam_results").select("*").eq("student_id", user.id).order("date", { ascending: false });
      return data || [];
    },
  });

  if (isLoading) {
    return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  if ((results || []).length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-muted-foreground">
          No exam results found yet.
        </CardContent>
      </Card>
    );
  }

  const examTypes = ["All", ...Array.from(new Set((results || []).map((r: any) => r.exam_type)))];
  const chartData = (results || []).map((r: any) => ({ subject: r.subject, marks: Number(r.marks), total: Number(r.total_marks) }));

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle>Performance Overview</CardTitle></CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="subject" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }} />
                <Bar dataKey="marks" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Exam Results</CardTitle></CardHeader>
        <CardContent>
          <Tabs defaultValue="All">
            <TabsList className="mb-4">
              {examTypes.map(t => <TabsTrigger key={t} value={t}>{t}</TabsTrigger>)}
            </TabsList>
            {examTypes.map(type => (
              <TabsContent key={type} value={type}>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Subject</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Marks</TableHead>
                      <TableHead>Grade</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(results || []).filter((r: any) => type === "All" || r.exam_type === type).map((r: any) => (
                      <TableRow key={r.id}>
                        <TableCell className="font-medium">{r.subject}</TableCell>
                        <TableCell><Badge variant="secondary">{r.exam_type}</Badge></TableCell>
                        <TableCell>{Number(r.marks)}/{Number(r.total_marks)}</TableCell>
                        <TableCell className="font-semibold">{r.grade}</TableCell>
                        <TableCell>{r.date}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
