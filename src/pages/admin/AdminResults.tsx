import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

type ExamType = "weekly" | "midterm" | "half_yearly" | "yearly" | "quiz";
const examTypes: ExamType[] = ["weekly", "midterm", "half_yearly", "yearly", "quiz"];
const empty = { student_id: "", subject: "", exam_type: "midterm" as ExamType, marks: 0, total_marks: 100, grade: "", date: new Date().toISOString().split("T")[0] };

export default function AdminResults() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState(empty);

  const { data: items, isLoading } = useQuery({
    queryKey: ["admin_results"],
    queryFn: async () => { const { data } = await supabase.from("exam_results").select("*, profiles(full_name, student_id)").order("date", { ascending: false }); return data || []; },
  });

  const { data: students } = useQuery({
    queryKey: ["admin_students_select"],
    queryFn: async () => { const { data } = await supabase.from("profiles").select("id, full_name, student_id").order("full_name"); return data || []; },
  });

  const save = useMutation({
    mutationFn: async () => {
      const payload = { ...form, marks: form.marks, total_marks: form.total_marks };
      if (editing) { const { error } = await supabase.from("exam_results").update(payload).eq("id", editing.id); if (error) throw error; }
      else { const { error } = await supabase.from("exam_results").insert(payload); if (error) throw error; }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin_results"] }); setOpen(false); toast({ title: "Saved" }); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("exam_results").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin_results"] }); toast({ title: "Deleted" }); },
  });

  const openNew = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (item: any) => { setEditing(item); setForm({ student_id: item.student_id, subject: item.subject, exam_type: item.exam_type, marks: Number(item.marks), total_marks: Number(item.total_marks), grade: item.grade || "", date: item.date }); setOpen(true); };

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="font-display text-2xl font-bold">Exam Results</h1><p className="text-sm text-muted-foreground">Manage and enter exam grades</p></div>
        <Button onClick={openNew}><Plus className="h-4 w-4 mr-2" />Add New</Button>
      </div>
      <Card><CardContent className="p-0">
        {(items || []).length === 0 ? <p className="text-center text-muted-foreground py-12">No results yet.</p> : (
          <Table>
            <TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Subject</TableHead><TableHead>Type</TableHead><TableHead>Marks</TableHead><TableHead>Grade</TableHead><TableHead>Date</TableHead><TableHead className="w-24">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {(items || []).map((item: any) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{(item as any).profiles?.full_name || "—"}</TableCell>
                  <TableCell>{item.subject}</TableCell>
                  <TableCell><Badge variant="secondary">{item.exam_type}</Badge></TableCell>
                  <TableCell>{Number(item.marks)}/{Number(item.total_marks)}</TableCell>
                  <TableCell className="font-semibold">{item.grade || "—"}</TableCell>
                  <TableCell className="text-muted-foreground">{item.date}</TableCell>
                  <TableCell><div className="flex gap-1"><Button variant="ghost" size="icon" onClick={() => openEdit(item)}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => del.mutate(item.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button></div></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent></Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? "Edit" : "Add"} Result</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); save.mutate(); }} className="space-y-4">
            <div><Label>Student</Label>
              <Select value={form.student_id} onValueChange={v => setForm(p => ({ ...p, student_id: v }))}>
                <SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger>
                <SelectContent>{(students || []).map((s: any) => <SelectItem key={s.id} value={s.id}>{s.full_name} ({s.student_id})</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Subject</Label><Input value={form.subject} onChange={e => setForm(p => ({ ...p, subject: e.target.value }))} required /></div>
            <div><Label>Exam Type</Label>
              <Select value={form.exam_type} onValueChange={v => setForm(p => ({ ...p, exam_type: v as ExamType }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{examTypes.map(t => <SelectItem key={t} value={t} className="capitalize">{t.replace("_", " ")}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div><Label>Marks</Label><Input type="number" value={form.marks} onChange={e => setForm(p => ({ ...p, marks: parseFloat(e.target.value) || 0 }))} /></div>
              <div><Label>Total</Label><Input type="number" value={form.total_marks} onChange={e => setForm(p => ({ ...p, total_marks: parseFloat(e.target.value) || 100 }))} /></div>
              <div><Label>Grade</Label><Input value={form.grade} onChange={e => setForm(p => ({ ...p, grade: e.target.value }))} placeholder="A+" /></div>
            </div>
            <div><Label>Date</Label><Input type="date" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} /></div>
            <DialogFooter><Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving..." : "Save"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
