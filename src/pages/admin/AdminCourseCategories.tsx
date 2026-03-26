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
import { BilingualInput } from "@/components/BilingualInput";

const empty = { name: "", name_bn: "", sort_order: 0, parent_ids: [] as string[] };

export default function AdminCourseCategories() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState(empty);

  const { data: items, isLoading } = useQuery({
    queryKey: ["course_categories"],
    queryFn: async () => {
      const { data } = await supabase.from("course_categories").select("*").order("sort_order");
      return data || [];
    },
  });

  const parentCategories = (items || []).filter((c: any) => !c.parent_id);
  const getParentName = (parentId: string | null) => {
    if (!parentId) return null;
    const parent = (items || []).find((c: any) => c.id === parentId);
    return parent?.name || null;
  };

  const save = useMutation({
    mutationFn: async () => {
      if (editing) {
        const payload = { name: form.name, name_bn: form.name_bn, sort_order: form.sort_order, parent_id: form.parent_ids[0] || null };
        const { error } = await supabase.from("course_categories").update(payload as any).eq("id", editing.id);
        if (error) throw error;
      } else {
        const parents = form.parent_ids.length > 0 ? form.parent_ids : [null];
        const rows = parents.map(pid => ({ name: form.name, name_bn: form.name_bn, sort_order: form.sort_order, parent_id: pid }));
        const { error } = await supabase.from("course_categories").insert(rows as any);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["course_categories"] });
      setOpen(false);
      toast({ title: "Saved" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("course_categories").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["course_categories"] });
      toast({ title: "Deleted" });
    },
  });

  const openNew = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (item: any) => {
    setEditing(item);
    setForm({ name: item.name, name_bn: item.name_bn || "", sort_order: item.sort_order, parent_ids: item.parent_id ? [item.parent_id] : [] });
    setOpen(true);
  };

  const toggleParent = (id: string) => {
    setForm(p => ({
      ...p,
      parent_ids: (p.parent_ids || []).includes(id) ? (p.parent_ids || []).filter(x => x !== id) : [...(p.parent_ids || []), id]
    }));
  };

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  // Group: parents first, then their children
  const sorted = [...(items || [])].sort((a: any, b: any) => {
    const aParent = a.parent_id || a.id;
    const bParent = b.parent_id || b.id;
    if (aParent === bParent) {
      if (!a.parent_id) return -1;
      if (!b.parent_id) return 1;
      return a.sort_order - b.sort_order;
    }
    return 0;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Course Categories</h1>
          <p className="text-sm text-muted-foreground">Manage course categories and subcategories</p>
        </div>
        <Button onClick={openNew}><Plus className="h-4 w-4 mr-2" />Add Category</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {(items || []).length === 0 ? (
            <p className="text-center text-muted-foreground py-12">No categories yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Name (বাংলা)</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Sort Order</TableHead>
                  <TableHead className="w-24">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sorted.map((item: any) => {
                  const parentName = getParentName(item.parent_id);
                  return (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">
                        {item.parent_id && <span className="text-muted-foreground mr-2">└</span>}
                        {item.name}
                      </TableCell>
                      <TableCell className="font-bangla">{item.name_bn || "—"}</TableCell>
                      <TableCell>
                        {parentName ? (
                          <Badge variant="outline">Sub of {parentName}</Badge>
                        ) : (
                          <Badge variant="secondary">Parent</Badge>
                        )}
                      </TableCell>
                      <TableCell>{item.sort_order}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(item)}><Pencil className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => del.mutate(item.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit" : "Add"} Category</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); save.mutate(); }} className="space-y-4">
            <BilingualInput label="Name" value={form.name} valueBn={form.name_bn} onChange={v => setForm(p => ({ ...p, name: v }))} onChangeBn={v => setForm(p => ({ ...p, name_bn: v }))} required />
            <div>
              <Label>Parent Categories {editing ? "(single)" : "(select multiple, or none for top-level)"}</Label>
              {editing ? (
                <Select value={form.parent_ids[0] || "__none__"} onValueChange={v => setForm(p => ({ ...p, parent_ids: v === "__none__" ? [] : [v] }))}>
                  <SelectTrigger><SelectValue placeholder="None (top-level)" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">None (top-level)</SelectItem>
                    {parentCategories.filter((c: any) => c.id !== editing?.id).map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              ) : (
                <div className="grid grid-cols-2 gap-2 mt-2 max-h-40 overflow-y-auto border rounded-md p-2">
                  {parentCategories.map((c: any) => (
                    <label key={c.id} className="flex items-center gap-2 cursor-pointer text-sm">
                      <input type="checkbox" checked={(form.parent_ids || []).includes(c.id)} onChange={() => toggleParent(c.id)} className="rounded border-border" />
                      {c.name}
                    </label>
                  ))}
                  {parentCategories.length === 0 && <p className="text-xs text-muted-foreground col-span-2">No parent categories yet. Leave empty for top-level.</p>}
                </div>
              )}
            </div>
            <div><Label>Sort Order</Label><Input type="number" value={form.sort_order} onChange={e => setForm(p => ({ ...p, sort_order: parseInt(e.target.value) || 0 }))} /></div>
            <DialogFooter><Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving..." : "Save"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
