import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

type SocialPlatform = "facebook" | "instagram" | "linkedin" | "youtube" | "twitter" | "tiktok" | "whatsapp";
const platforms: SocialPlatform[] = ["facebook", "instagram", "linkedin", "youtube", "twitter", "tiktok", "whatsapp"];
const empty = { platform: "facebook" as SocialPlatform, url: "", is_visible: true, sort_order: 0 };

export default function AdminSocialLinks() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState(empty);

  const { data: items, isLoading } = useQuery({
    queryKey: ["social_links"],
    queryFn: async () => { const { data } = await supabase.from("social_links").select("*").order("sort_order"); return data || []; },
  });

  const save = useMutation({
    mutationFn: async () => {
      if (editing) { const { error } = await supabase.from("social_links").update(form).eq("id", editing.id); if (error) throw error; }
      else { const { error } = await supabase.from("social_links").insert(form); if (error) throw error; }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["social_links"] }); setOpen(false); toast({ title: "Saved" }); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("social_links").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["social_links"] }); toast({ title: "Deleted" }); },
  });

  const openNew = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (item: any) => { setEditing(item); setForm({ platform: item.platform, url: item.url, is_visible: item.is_visible, sort_order: item.sort_order }); setOpen(true); };

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="font-display text-2xl font-bold">Social Links</h1><p className="text-sm text-muted-foreground">Manage social media links</p></div>
        <Button onClick={openNew}><Plus className="h-4 w-4 mr-2" />Add New</Button>
      </div>
      <Card><CardContent className="p-0">
        {(items || []).length === 0 ? <p className="text-center text-muted-foreground py-12">No social links yet.</p> : (
          <Table>
            <TableHeader><TableRow><TableHead>Platform</TableHead><TableHead>URL</TableHead><TableHead>Visible</TableHead><TableHead>Order</TableHead><TableHead className="w-24">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {(items || []).map((item: any) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium capitalize">{item.platform}</TableCell>
                  <TableCell className="text-sm text-muted-foreground truncate max-w-[200px]">{item.url}</TableCell>
                  <TableCell>{item.is_visible ? "Yes" : "No"}</TableCell>
                  <TableCell>{item.sort_order}</TableCell>
                  <TableCell><div className="flex gap-1"><Button variant="ghost" size="icon" onClick={() => openEdit(item)}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => del.mutate(item.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button></div></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent></Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit" : "Add"} Social Link</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); save.mutate(); }} className="space-y-4">
            <div><Label>Platform</Label>
              <Select value={form.platform} onValueChange={v => setForm(p => ({ ...p, platform: v as SocialPlatform }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{platforms.map(p => <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>URL</Label><Input value={form.url} onChange={e => setForm(p => ({ ...p, url: e.target.value }))} required placeholder="https://facebook.com/..." /></div>
            <div><Label>Sort Order</Label><Input type="number" value={form.sort_order} onChange={e => setForm(p => ({ ...p, sort_order: parseInt(e.target.value) || 0 }))} /></div>
            <div className="flex items-center gap-2"><Switch checked={form.is_visible} onCheckedChange={v => setForm(p => ({ ...p, is_visible: v }))} /><Label>Visible</Label></div>
            <DialogFooter><Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving..." : "Save"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
