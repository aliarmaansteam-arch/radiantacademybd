import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MultiImageUpload } from "@/components/ui/multi-image-upload";
import { BilingualInput } from "@/components/BilingualInput";

const empty = { title: "", title_bn: "", content: "", content_bn: "", images: [] as string[], button_text: "", button_text_bn: "", button_path: "", is_featured: false, sort_order: 0 };

export default function AdminLanding() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState(empty);

  const { data: items, isLoading } = useQuery({
    queryKey: ["landing_sections"],
    queryFn: async () => { const { data } = await supabase.from("landing_sections").select("*").order("sort_order"); return data || []; },
  });

  const save = useMutation({
    mutationFn: async () => {
      const payload = {
        title: form.title, title_bn: form.title_bn,
        content: form.content, content_bn: form.content_bn,
        image_url: JSON.stringify(form.images),
        button_text: form.button_text, button_text_bn: form.button_text_bn,
        button_path: form.button_path,
        is_featured: form.is_featured,
        sort_order: form.sort_order,
        updated_at: new Date().toISOString(),
      };
      if (editing) {
        const { error } = await supabase.from("landing_sections").update(payload as any).eq("id", editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("landing_sections").insert(payload as any);
        if (error) throw error;
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["landing_sections"] }); setOpen(false); toast({ title: editing ? "Updated" : "Created" }); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("landing_sections").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["landing_sections"] }); toast({ title: "Deleted" }); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const parseImages = (imageUrl: string | null): string[] => {
    if (!imageUrl) return [];
    try {
      const parsed = JSON.parse(imageUrl);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      if (imageUrl.startsWith("http")) return [imageUrl];
    }
    return [];
  };

  const openNew = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (item: any) => {
    setEditing(item);
    setForm({
      title: item.title, title_bn: item.title_bn || "",
      content: item.content || "", content_bn: item.content_bn || "",
      images: parseImages(item.image_url),
      button_text: item.button_text || "", button_text_bn: item.button_text_bn || "",
      button_path: item.button_path || "",
      is_featured: item.is_featured,
      sort_order: item.sort_order,
    });
    setOpen(true);
  };

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="font-display text-2xl font-bold">Landing Sections</h1><p className="text-sm text-muted-foreground">Manage hero and content sections</p></div>
        <Button onClick={openNew}><Plus className="h-4 w-4 mr-2" />Add New</Button>
      </div>
      <Card><CardContent className="p-0">
        {(items || []).length === 0 ? <p className="text-center text-muted-foreground py-12">No sections yet.</p> : (
          <Table>
            <TableHeader><TableRow><TableHead>Title</TableHead><TableHead>Images</TableHead><TableHead>Featured</TableHead><TableHead>Order</TableHead><TableHead className="w-24">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {(items || []).map((item: any) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.title || "(No title)"}</TableCell>
                  <TableCell>{parseImages(item.image_url).length} image(s)</TableCell>
                  <TableCell>{item.is_featured ? "⭐ Yes" : "No"}</TableCell>
                  <TableCell>{item.sort_order}</TableCell>
                  <TableCell><div className="flex gap-1"><Button variant="ghost" size="icon" onClick={() => openEdit(item)}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => del.mutate(item.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button></div></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent></Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? "Edit" : "Add"} Landing Section</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); save.mutate(); }} className="space-y-4">
            <BilingualInput label="Title (optional)" value={form.title} valueBn={form.title_bn} onChange={v => setForm(p => ({ ...p, title: v }))} onChangeBn={v => setForm(p => ({ ...p, title_bn: v }))} placeholder="Leave empty for image-only banner" />
            <BilingualInput label="Content" value={form.content} valueBn={form.content_bn} onChange={v => setForm(p => ({ ...p, content: v }))} onChangeBn={v => setForm(p => ({ ...p, content_bn: v }))} type="textarea" />
            <div><Label>Images (Carousel)</Label><MultiImageUpload bucket="course-images" folder="landing" value={form.images} onChange={urls => setForm(p => ({ ...p, images: urls }))} max={10} /></div>
            <BilingualInput label="Button Text" value={form.button_text} valueBn={form.button_text_bn} onChange={v => setForm(p => ({ ...p, button_text: v }))} onChangeBn={v => setForm(p => ({ ...p, button_text_bn: v }))} />
            <div><Label>Button Path</Label><Input value={form.button_path} onChange={e => setForm(p => ({ ...p, button_path: e.target.value }))} placeholder="/register" /></div>
            <div><Label>Sort Order</Label><Input type="number" value={form.sort_order} onChange={e => setForm(p => ({ ...p, sort_order: parseInt(e.target.value) || 0 }))} /></div>
            <div className="flex items-center gap-2"><Switch checked={form.is_featured} onCheckedChange={v => setForm(p => ({ ...p, is_featured: v }))} /><Label>Featured (Hero Section)</Label></div>
            <DialogFooter><Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving..." : "Save"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
