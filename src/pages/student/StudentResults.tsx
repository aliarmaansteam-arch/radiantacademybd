import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { examResults } from "@/lib/mock-data";

const examTypes = ["All", ...Array.from(new Set(examResults.map(r => r.exam_type)))];

export default function StudentResults() {
  const chartData = examResults.map(r => ({ subject: r.subject, marks: r.marks, total: r.total_marks }));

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
                    {examResults.filter(r => type === "All" || r.exam_type === type).map(r => (
                      <TableRow key={r.id}>
                        <TableCell className="font-medium">{r.subject}</TableCell>
                        <TableCell><Badge variant="secondary">{r.exam_type}</Badge></TableCell>
                        <TableCell>{r.marks}/{r.total_marks}</TableCell>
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
