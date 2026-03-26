import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UrlSuggestInput } from "@/components/ui/url-suggest-input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { BilingualInput } from "@/components/BilingualInput";

export default function AdminFooter() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [secOpen, setSecOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [editingSec, setEditingSec] = useState<any>(null);
  const [editingLink, setEditingLink] = useState<any>(null);
  const [secForm, setSecForm] = useState({ title: "", title_bn: "", description: "", description_bn: "", sort_order: 0 });
  const [linkForm, setLinkForm] = useState({ section_id: "", label: "", label_bn: "", url: "", sort_order: 0 });

  const { data: sections, isLoading } = useQuery({
    queryKey: ["footer_sections"],
    queryFn: async () => { const { data } = await supabase.from("footer_sections").select("*, footer_links(*)").order("sort_order"); return data || []; },
  });

  const saveSec = useMutation({
    mutationFn: async () => {
      if (editingSec) { const { error } = await supabase.from("footer_sections").update(secForm as any).eq("id", editingSec.id); if (error) throw error; }
      else { const { error } = await supabase.from("footer_sections").insert(secForm as any); if (error) throw error; }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["footer_sections"] }); setSecOpen(false); toast({ title: "Saved" }); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const delSec = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("footer_sections").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["footer_sections"] }); toast({ title: "Deleted" }); },
  });

  const saveLink = useMutation({
    mutationFn: async () => {
      const payload = { label: linkForm.label, label_bn: linkForm.label_bn, url: linkForm.url, sort_order: linkForm.sort_order };
      if (editingLink) { const { error } = await supabase.from("footer_links").update(payload as any).eq("id", editingLink.id); if (error) throw error; }
      else { const { error } = await supabase.from("footer_links").insert({ ...payload, section_id: linkForm.section_id } as any); if (error) throw error; }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["footer_sections"] }); setLinkOpen(false); toast({ title: "Saved" }); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const delLink = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("footer_links").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["footer_sections"] }); toast({ title: "Deleted" }); },
  });

  const openNewSec = () => { setEditingSec(null); setSecForm({ title: "", title_bn: "", description: "", description_bn: "", sort_order: 0 }); setSecOpen(true); };
  const openEditSec = (s: any) => { setEditingSec(s); setSecForm({ title: s.title, title_bn: s.title_bn || "", description: s.description || "", description_bn: s.description_bn || "", sort_order: s.sort_order }); setSecOpen(true); };
  const openNewLink = (sectionId: string) => { setEditingLink(null); setLinkForm({ section_id: sectionId, label: "", label_bn: "", url: "", sort_order: 0 }); setLinkOpen(true); };
  const openEditLink = (l: any) => { setEditingLink(l); setLinkForm({ section_id: l.section_id, label: l.label, label_bn: l.label_bn || "", url: l.url, sort_order: l.sort_order }); setLinkOpen(true); };

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="font-display text-2xl font-bold">Footer</h1><p className="text-sm text-muted-foreground">Manage footer sections and links</p></div>
        <Button onClick={openNewSec}><Plus className="h-4 w-4 mr-2" />Add Section</Button>
      </div>

      {(sections || []).length === 0 ? <Card><CardContent className="py-12 text-center text-muted-foreground">No footer sections yet.</CardContent></Card> :
        (sections || []).map((sec: any) => (
          <Card key={sec.id}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">{sec.title} <span className="text-xs text-muted-foreground ml-2">Order: {sec.sort_order}</span></CardTitle>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" onClick={() => openNewLink(sec.id)}><Plus className="h-3 w-3 mr-1" />Link</Button>
                <Button variant="ghost" size="icon" onClick={() => openEditSec(sec)}><Pencil className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" onClick={() => delSec.mutate(sec.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {(sec.footer_links || []).length === 0 ? <p className="text-sm text-muted-foreground px-6 pb-4">No links in this section.</p> : (
                <Table>
                  <TableHeader><TableRow><TableHead>Label</TableHead><TableHead>Label (বাংলা)</TableHead><TableHead>URL</TableHead><TableHead>Order</TableHead><TableHead className="w-24">Actions</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {(sec.footer_links || []).sort((a: any, b: any) => a.sort_order - b.sort_order).map((link: any) => (
                      <TableRow key={link.id}>
                        <TableCell className="font-medium">{link.label}</TableCell>
                        <TableCell className="font-bangla">{link.label_bn || "—"}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{link.url}</TableCell>
                        <TableCell>{link.sort_order}</TableCell>
                        <TableCell><div className="flex gap-1"><Button variant="ghost" size="icon" onClick={() => openEditLink(link)}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => delLink.mutate(link.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button></div></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        ))
      }

      <Dialog open={secOpen} onOpenChange={setSecOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingSec ? "Edit" : "Add"} Footer Section</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); saveSec.mutate(); }} className="space-y-4">
            <BilingualInput label="Title" value={secForm.title} valueBn={secForm.title_bn} onChange={v => setSecForm(p => ({ ...p, title: v }))} onChangeBn={v => setSecForm(p => ({ ...p, title_bn: v }))} required />
            <BilingualInput label="Description / Text" value={secForm.description} valueBn={secForm.description_bn} onChange={v => setSecForm(p => ({ ...p, description: v }))} onChangeBn={v => setSecForm(p => ({ ...p, description_bn: v }))} type="textarea" />
            <div><Label>Sort Order</Label><Input type="number" value={secForm.sort_order} onChange={e => setSecForm(p => ({ ...p, sort_order: parseInt(e.target.value) || 0 }))} /></div>
            <DialogFooter><Button type="submit" disabled={saveSec.isPending}>{saveSec.isPending ? "Saving..." : "Save"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={linkOpen} onOpenChange={setLinkOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingLink ? "Edit" : "Add"} Footer Link</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); saveLink.mutate(); }} className="space-y-4">
            <BilingualInput label="Label" value={linkForm.label} valueBn={linkForm.label_bn} onChange={v => setLinkForm(p => ({ ...p, label: v }))} onChangeBn={v => setLinkForm(p => ({ ...p, label_bn: v }))} required />
            <div><Label>URL</Label><UrlSuggestInput value={linkForm.url} onChange={v => setLinkForm(p => ({ ...p, url: v }))} required /></div>
            <div><Label>Sort Order</Label><Input type="number" value={linkForm.sort_order} onChange={e => setLinkForm(p => ({ ...p, sort_order: parseInt(e.target.value) || 0 }))} /></div>
            <DialogFooter><Button type="submit" disabled={saveLink.isPending}>{saveLink.isPending ? "Saving..." : "Save"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
