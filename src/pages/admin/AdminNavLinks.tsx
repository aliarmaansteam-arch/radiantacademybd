import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UrlSuggestInput } from "@/components/ui/url-suggest-input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Loader2, ChevronRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { BilingualInput } from "@/components/BilingualInput";

const empty = { label: "", label_bn: "", path: "", sort_order: 0, is_visible: true, parent_id: null as string | null };

export default function AdminNavLinks() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState(empty);

  const { data: items, isLoading } = useQuery({
    queryKey: ["nav_links"],
    queryFn: async () => {
      const { data } = await supabase.from("nav_links").select("*").order("sort_order");
      return data || [];
    },
  });

  const save = useMutation({
    mutationFn: async () => {
      const payload: any = { ...form };
      if (!payload.parent_id) payload.parent_id = null;
      if (editing) {
        const { error } = await supabase.from("nav_links").update(payload).eq("id", editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("nav_links").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["nav_links"] }); setOpen(false); toast({ title: editing ? "Updated" : "Created" }); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("nav_links").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["nav_links"] }); toast({ title: "Deleted" }); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const openNew = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (item: any) => {
    setEditing(item);
    setForm({
      label: item.label,
      label_bn: item.label_bn || "",
      path: item.path,
      sort_order: item.sort_order,
      is_visible: item.is_visible,
      parent_id: item.parent_id || null,
    });
    setOpen(true);
  };

  // Build a flat list of potential parents (top-level items only, excluding current item)
  const parentOptions = (items || []).filter((i: any) => !i.parent_id && (!editing || i.id !== editing?.id));

  const getParentLabel = (parentId: string | null) => {
    if (!parentId) return "—";
    const parent = (items || []).find((i: any) => i.id === parentId);
    return parent ? parent.label : "—";
  };

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="font-display text-2xl font-bold">Nav Links</h1><p className="text-sm text-muted-foreground">Manage navigation menu links with subcategories</p></div>
        <Button onClick={openNew}><Plus className="h-4 w-4 mr-2" />Add New</Button>
      </div>
      <Card>
        <CardContent className="p-0">
          {(items || []).length === 0 ? (
            <p className="text-center text-muted-foreground py-12">No nav links yet. Add one to get started.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Label</TableHead>
                  <TableHead>Label (বাংলা)</TableHead>
                  <TableHead>Path</TableHead>
                  <TableHead>Parent</TableHead>
                  <TableHead>Order</TableHead>
                  <TableHead>Visible</TableHead>
                  <TableHead className="w-24">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(items || []).map((item: any) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">
                      {item.parent_id && <ChevronRight className="inline h-3 w-3 mr-1 text-muted-foreground" />}
                      {item.label}
                    </TableCell>
                    <TableCell className="font-bangla">{item.label_bn || "—"}</TableCell>
                    <TableCell>{item.path}</TableCell>
                    <TableCell>{getParentLabel(item.parent_id)}</TableCell>
                    <TableCell>{item.sort_order}</TableCell>
                    <TableCell>{item.is_visible ? "Yes" : "No"}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(item)}><Pencil className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => del.mutate(item.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit" : "Add"} Nav Link</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); save.mutate(); }} className="space-y-4">
            <BilingualInput label="Label" value={form.label} valueBn={form.label_bn} onChange={v => setForm(p => ({ ...p, label: v }))} onChangeBn={v => setForm(p => ({ ...p, label_bn: v }))} required />
            <div><Label>Path</Label><UrlSuggestInput value={form.path} onChange={v => setForm(p => ({ ...p, path: v }))} required /></div>
            <div>
              <Label>Parent (optional — makes this a subcategory)</Label>
              <Select value={form.parent_id || "none"} onValueChange={v => setForm(p => ({ ...p, parent_id: v === "none" ? null : v }))}>
                <SelectTrigger><SelectValue placeholder="None (top-level)" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None (top-level)</SelectItem>
                  {parentOptions.map((p: any) => (
                    <SelectItem key={p.id} value={p.id}>{p.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div><Label>Sort Order</Label><Input type="number" value={form.sort_order} onChange={e => setForm(p => ({ ...p, sort_order: parseInt(e.target.value) || 0 }))} /></div>
            <div className="flex items-center gap-2"><Switch checked={form.is_visible} onCheckedChange={v => setForm(p => ({ ...p, is_visible: v }))} /><Label>Visible</Label></div>
            <DialogFooter><Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving..." : "Save"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
