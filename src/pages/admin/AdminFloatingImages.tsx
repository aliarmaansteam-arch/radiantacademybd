import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ImageUpload } from "@/components/ui/image-upload";

const empty = { image_url: "", alt_text: "", position_class: "", is_visible: true, sort_order: 0 };

export default function AdminFloatingImages() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState(empty);

  const { data: items, isLoading } = useQuery({
    queryKey: ["floating_images"],
    queryFn: async () => { const { data } = await supabase.from("floating_images").select("*").order("sort_order"); return data || []; },
  });

  const save = useMutation({
    mutationFn: async () => {
      if (editing) { const { error } = await supabase.from("floating_images").update(form).eq("id", editing.id); if (error) throw error; }
      else { const { error } = await supabase.from("floating_images").insert(form); if (error) throw error; }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["floating_images"] }); setOpen(false); toast({ title: "Saved" }); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("floating_images").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["floating_images"] }); toast({ title: "Deleted" }); },
  });

  const openNew = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (item: any) => { setEditing(item); setForm({ image_url: item.image_url, alt_text: item.alt_text || "", position_class: item.position_class || "", is_visible: item.is_visible, sort_order: item.sort_order }); setOpen(true); };

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="font-display text-2xl font-bold">Floating Images</h1><p className="text-sm text-muted-foreground">Manage decorative floating images</p></div>
        <Button onClick={openNew}><Plus className="h-4 w-4 mr-2" />Add New</Button>
      </div>
      <Card><CardContent className="p-0">
        {(items || []).length === 0 ? <p className="text-center text-muted-foreground py-12">No floating images yet.</p> : (
          <Table>
            <TableHeader><TableRow><TableHead>Preview</TableHead><TableHead>Alt Text</TableHead><TableHead>Position</TableHead><TableHead>Visible</TableHead><TableHead className="w-24">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {(items || []).map((item: any) => (
                <TableRow key={item.id}>
                  <TableCell>{item.image_url ? <img src={item.image_url} alt={item.alt_text} className="h-10 w-10 rounded object-cover" /> : "—"}</TableCell>
                  <TableCell>{item.alt_text || "—"}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{item.position_class || "—"}</TableCell>
                  <TableCell>{item.is_visible ? "Yes" : "No"}</TableCell>
                  <TableCell><div className="flex gap-1"><Button variant="ghost" size="icon" onClick={() => openEdit(item)}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => del.mutate(item.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button></div></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent></Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit" : "Add"} Floating Image</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); save.mutate(); }} className="space-y-4">
            <div><Label>Image</Label><ImageUpload bucket="course-images" folder="floating" value={form.image_url} onChange={url => setForm(p => ({ ...p, image_url: url }))} /></div>
            <div><Label>Alt Text</Label><Input value={form.alt_text} onChange={e => setForm(p => ({ ...p, alt_text: e.target.value }))} /></div>
            <div><Label>Position Class</Label><Input value={form.position_class} onChange={e => setForm(p => ({ ...p, position_class: e.target.value }))} placeholder="e.g. top-10 right-10" /></div>
            <div><Label>Sort Order</Label><Input type="number" value={form.sort_order} onChange={e => setForm(p => ({ ...p, sort_order: parseInt(e.target.value) || 0 }))} /></div>
            <div className="flex items-center gap-2"><Switch checked={form.is_visible} onCheckedChange={v => setForm(p => ({ ...p, is_visible: v }))} /><Label>Visible</Label></div>
            <DialogFooter><Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving..." : "Save"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
