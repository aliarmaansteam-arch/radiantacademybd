import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ImageUpload } from "@/components/ui/image-upload";
import { BilingualInput } from "@/components/BilingualInput";

const empty = {
  title: "", title_bn: "", description: "", description_bn: "", category_id: "",
  image_url: "", instructor: "", instructor_bn: "", duration: "", duration_bn: "",
  fee: 0, is_published: true,
};

export default function AdminCourses() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState(empty);

  const { data: items, isLoading } = useQuery({
    queryKey: ["admin_courses"],
    queryFn: async () => { const { data } = await supabase.from("courses").select("*, course_categories(name)").order("title"); return data || []; },
  });

  const { data: categories } = useQuery({
    queryKey: ["course_categories"],
    queryFn: async () => { const { data } = await supabase.from("course_categories").select("*").order("sort_order"); return data || []; },
  });

  const save = useMutation({
    mutationFn: async () => {
      const payload = { ...form, fee: form.fee, category_id: form.category_id || null, updated_at: new Date().toISOString() };
      if (editing) { const { error } = await supabase.from("courses").update(payload as any).eq("id", editing.id); if (error) throw error; }
      else { const { error } = await supabase.from("courses").insert(payload as any); if (error) throw error; }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin_courses"] }); qc.invalidateQueries({ queryKey: ["courses"] }); setOpen(false); toast({ title: "Saved" }); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("courses").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin_courses"] }); qc.invalidateQueries({ queryKey: ["courses"] }); toast({ title: "Deleted" }); },
  });

  const openNew = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (item: any) => {
    setEditing(item);
    setForm({
      title: item.title, title_bn: item.title_bn || "",
      description: item.description || "", description_bn: item.description_bn || "",
      category_id: item.category_id || "",
      image_url: item.image_url || "",
      instructor: item.instructor || "", instructor_bn: item.instructor_bn || "",
      duration: item.duration || "", duration_bn: item.duration_bn || "",
      fee: Number(item.fee), is_published: item.is_published,
    });
    setOpen(true);
  };

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="font-display text-2xl font-bold">Courses</h1><p className="text-sm text-muted-foreground">Manage courses and instructors</p></div>
        <Button onClick={openNew}><Plus className="h-4 w-4 mr-2" />Add New</Button>
      </div>
      <Card><CardContent className="p-0">
        {(items || []).length === 0 ? <p className="text-center text-muted-foreground py-12">No courses yet.</p> : (
          <Table>
            <TableHeader><TableRow><TableHead>Title</TableHead><TableHead>Category</TableHead><TableHead>Instructor</TableHead><TableHead>Fee (৳)</TableHead><TableHead>Published</TableHead><TableHead className="w-24">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {(items || []).map((item: any) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.title}</TableCell>
                  <TableCell><Badge variant="secondary">{item.course_categories?.name || "—"}</Badge></TableCell>
                  <TableCell className="text-muted-foreground">{item.instructor || "—"}</TableCell>
                  <TableCell>৳{Number(item.fee).toLocaleString()}</TableCell>
                  <TableCell>{item.is_published ? "Yes" : "No"}</TableCell>
                  <TableCell><div className="flex gap-1"><Button variant="ghost" size="icon" onClick={() => openEdit(item)}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => del.mutate(item.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button></div></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent></Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? "Edit" : "Add"} Course</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); save.mutate(); }} className="space-y-4">
            <BilingualInput label="Title" value={form.title} valueBn={form.title_bn} onChange={v => setForm(p => ({ ...p, title: v }))} onChangeBn={v => setForm(p => ({ ...p, title_bn: v }))} required />
            <BilingualInput label="Description" value={form.description} valueBn={form.description_bn} onChange={v => setForm(p => ({ ...p, description: v }))} onChangeBn={v => setForm(p => ({ ...p, description_bn: v }))} type="textarea" />
            <div><Label>Category</Label>
              <Select value={form.category_id} onValueChange={v => setForm(p => ({ ...p, category_id: v }))}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>{(categories || []).map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <BilingualInput label="Instructor" value={form.instructor} valueBn={form.instructor_bn} onChange={v => setForm(p => ({ ...p, instructor: v }))} onChangeBn={v => setForm(p => ({ ...p, instructor_bn: v }))} />
            <BilingualInput label="Duration" value={form.duration} valueBn={form.duration_bn} onChange={v => setForm(p => ({ ...p, duration: v }))} onChangeBn={v => setForm(p => ({ ...p, duration_bn: v }))} placeholder="6 months" />
            <div><Label>Fee (৳)</Label><Input type="number" value={form.fee} onChange={e => setForm(p => ({ ...p, fee: parseFloat(e.target.value) || 0 }))} /></div>
            <div><Label>Course Image</Label><ImageUpload bucket="course-images" value={form.image_url} onChange={url => setForm(p => ({ ...p, image_url: url }))} /></div>
            <div className="flex items-center gap-2"><Switch checked={form.is_published} onCheckedChange={v => setForm(p => ({ ...p, is_published: v }))} /><Label>Published</Label></div>
            <DialogFooter><Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving..." : "Save"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
