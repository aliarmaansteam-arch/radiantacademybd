import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, Loader2, GripVertical } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { BilingualInput } from "@/components/BilingualInput";

const empty = {
  question: "", question_bn: "", answer: "", answer_bn: "",
  category: "", category_bn: "", sort_order: 0, is_published: true,
};

export default function AdminFaq() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState(empty);

  const { data: items, isLoading } = useQuery({
    queryKey: ["admin_faq"],
    queryFn: async () => {
      const { data } = await supabase.from("faq_items").select("*").order("sort_order");
      return data || [];
    },
  });

  const save = useMutation({
    mutationFn: async () => {
      const payload = { ...form };
      if (editing) {
        const { error } = await supabase.from("faq_items").update({ ...payload, updated_at: new Date().toISOString() } as any).eq("id", editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("faq_items").insert(payload as any);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin_faq"] });
      qc.invalidateQueries({ queryKey: ["faq_items"] });
      setOpen(false);
      toast({ title: "Saved" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("faq_items").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin_faq"] });
      qc.invalidateQueries({ queryKey: ["faq_items"] });
      toast({ title: "Deleted" });
    },
  });

  const openNew = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (item: any) => {
    setEditing(item);
    setForm({
      question: item.question, question_bn: item.question_bn || "",
      answer: item.answer || "", answer_bn: item.answer_bn || "",
      category: item.category || "", category_bn: item.category_bn || "",
      sort_order: item.sort_order, is_published: item.is_published,
    });
    setOpen(true);
  };

  // Group by category for display
  const categories = [...new Set((items || []).map((i: any) => i.category || "General"))];

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">FAQ Management</h1>
          <p className="text-sm text-muted-foreground">Manage frequently asked questions with bilingual support</p>
        </div>
        <Button onClick={openNew}><Plus className="h-4 w-4 mr-2" />Add FAQ</Button>
      </div>

      <Card><CardContent className="p-0">
        {(items || []).length === 0 ? (
          <p className="text-center text-muted-foreground py-12">No FAQ items yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Question</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(items || []).map((item: any) => (
                <TableRow key={item.id}>
                  <TableCell className="text-muted-foreground">{item.sort_order}</TableCell>
                  <TableCell className="font-medium max-w-xs truncate">{item.question}</TableCell>
                  <TableCell><Badge variant="secondary">{item.category || "General"}</Badge></TableCell>
                  <TableCell>
                    {item.is_published ? <Badge>Published</Badge> : <Badge variant="outline">Draft</Badge>}
                  </TableCell>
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
      </CardContent></Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? "Edit" : "Add"} FAQ Item</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); save.mutate(); }} className="space-y-4">
            <BilingualInput label="Question" value={form.question} valueBn={form.question_bn}
              onChange={v => setForm(p => ({ ...p, question: v }))}
              onChangeBn={v => setForm(p => ({ ...p, question_bn: v }))}
              required />
            <BilingualInput label="Answer" value={form.answer} valueBn={form.answer_bn}
              onChange={v => setForm(p => ({ ...p, answer: v }))}
              onChangeBn={v => setForm(p => ({ ...p, answer_bn: v }))}
              type="textarea" rows={4} />
            <BilingualInput label="Category" value={form.category} valueBn={form.category_bn}
              onChange={v => setForm(p => ({ ...p, category: v }))}
              onChangeBn={v => setForm(p => ({ ...p, category_bn: v }))}
              placeholder="e.g. General, Admission, Fees" />
            <div>
              <Label>Sort Order</Label>
              <Input type="number" value={form.sort_order} onChange={e => setForm(p => ({ ...p, sort_order: parseInt(e.target.value) || 0 }))} />
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={form.is_published} onCheckedChange={v => setForm(p => ({ ...p, is_published: v }))} />
              <Label>Published</Label>
            </div>
            <DialogFooter><Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving..." : "Save"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
