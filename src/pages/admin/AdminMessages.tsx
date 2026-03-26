import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ImageUpload } from "@/components/ui/image-upload";
import { BilingualInput } from "@/components/BilingualInput";

const empty = {
  author_name: "", author_name_bn: "", role: "", role_bn: "", pronouns: "",
  title: "", title_bn: "", content: "", content_bn: "",
  image_url: "", is_published: true, sort_order: 0,
};

export default function AdminMessages() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState(empty);

  const { data: items, isLoading } = useQuery({
    queryKey: ["admin_messages"],
    queryFn: async () => { const { data } = await supabase.from("admin_messages").select("*").order("sort_order"); return data || []; },
  });

  const save = useMutation({
    mutationFn: async () => {
      const payload = { ...form, updated_at: new Date().toISOString() };
      if (editing) { const { error } = await supabase.from("admin_messages").update(payload as any).eq("id", editing.id); if (error) throw error; }
      else { const { error } = await supabase.from("admin_messages").insert(payload as any); if (error) throw error; }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin_messages"] }); setOpen(false); toast({ title: "Saved" }); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("admin_messages").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin_messages"] }); toast({ title: "Deleted" }); },
  });

  const openNew = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (item: any) => {
    setEditing(item);
    setForm({
      author_name: item.author_name, author_name_bn: item.author_name_bn || "",
      role: item.role || "", role_bn: item.role_bn || "",
      pronouns: item.pronouns || "",
      title: item.title, title_bn: item.title_bn || "",
      content: item.content || "", content_bn: item.content_bn || "",
      image_url: item.image_url || "", is_published: item.is_published, sort_order: item.sort_order,
    });
    setOpen(true);
  };

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="font-display text-2xl font-bold">Team Messages</h1><p className="text-sm text-muted-foreground">Manage messages from the leadership team</p></div>
        <Button onClick={openNew}><Plus className="h-4 w-4 mr-2" />Add New</Button>
      </div>
      <Card><CardContent className="p-0">
        {(items || []).length === 0 ? <p className="text-center text-muted-foreground py-12">No messages yet.</p> : (
          <Table>
            <TableHeader><TableRow><TableHead>Author</TableHead><TableHead>Title</TableHead><TableHead>Published</TableHead><TableHead>Order</TableHead><TableHead className="w-24">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {(items || []).map((item: any) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8"><AvatarImage src={item.image_url} /><AvatarFallback>{item.author_name?.charAt(0)}</AvatarFallback></Avatar>
                      <div><p className="font-medium text-sm">{item.author_name}</p><p className="text-xs text-muted-foreground">{item.role}</p></div>
                    </div>
                  </TableCell>
                  <TableCell>{item.title}</TableCell>
                  <TableCell>{item.is_published ? "Yes" : "No"}</TableCell>
                  <TableCell>{item.sort_order}</TableCell>
                  <TableCell><div className="flex gap-1"><Button variant="ghost" size="icon" onClick={() => openEdit(item)}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => del.mutate(item.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button></div></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent></Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? "Edit" : "Add"} Message</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); save.mutate(); }} className="space-y-4">
            <BilingualInput label="Author Name" value={form.author_name} valueBn={form.author_name_bn} onChange={v => setForm(p => ({ ...p, author_name: v }))} onChangeBn={v => setForm(p => ({ ...p, author_name_bn: v }))} required />
            <BilingualInput label="Role" value={form.role} valueBn={form.role_bn} onChange={v => setForm(p => ({ ...p, role: v }))} onChangeBn={v => setForm(p => ({ ...p, role_bn: v }))} placeholder="Principal" />
            <div><Label>Pronouns</Label><Input value={form.pronouns} onChange={e => setForm(p => ({ ...p, pronouns: e.target.value }))} placeholder="He/Him" /></div>
            <BilingualInput label="Title" value={form.title} valueBn={form.title_bn} onChange={v => setForm(p => ({ ...p, title: v }))} onChangeBn={v => setForm(p => ({ ...p, title_bn: v }))} required />
            <BilingualInput label="Content" value={form.content} valueBn={form.content_bn} onChange={v => setForm(p => ({ ...p, content: v }))} onChangeBn={v => setForm(p => ({ ...p, content_bn: v }))} type="textarea" rows={4} />
            <div><Label>Author Photo</Label><ImageUpload bucket="admin-messages" value={form.image_url} onChange={url => setForm(p => ({ ...p, image_url: url }))} /></div>
            <div><Label>Sort Order</Label><Input type="number" value={form.sort_order} onChange={e => setForm(p => ({ ...p, sort_order: parseInt(e.target.value) || 0 }))} /></div>
            <div className="flex items-center gap-2"><Switch checked={form.is_published} onCheckedChange={v => setForm(p => ({ ...p, is_published: v }))} /><Label>Published</Label></div>
            <DialogFooter><Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving..." : "Save"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
