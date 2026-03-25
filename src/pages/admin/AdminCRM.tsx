import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Pencil, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

type EnquiryStatus = "new" | "contacted" | "enrolled" | "lost";
const statuses: EnquiryStatus[] = ["new", "contacted", "enrolled", "lost"];
const statusColors: Record<string, string> = { new: "bg-info/10 text-info", contacted: "bg-warning/10 text-warning", enrolled: "bg-success/10 text-success", lost: "bg-destructive/10 text-destructive" };

export default function AdminCRM() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ status: "new" as EnquiryStatus, notes: "" });

  const { data: items, isLoading } = useQuery({
    queryKey: ["admin_enquiries"],
    queryFn: async () => { const { data } = await supabase.from("enquiries").select("*").order("created_at", { ascending: false }); return data || []; },
  });

  const save = useMutation({
    mutationFn: async () => {
      if (!editing) return;
      const { error } = await supabase.from("enquiries").update({ status: form.status, notes: form.notes, updated_at: new Date().toISOString() }).eq("id", editing.id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin_enquiries"] }); setOpen(false); toast({ title: "Updated" }); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const openEdit = (item: any) => { setEditing(item); setForm({ status: item.status, notes: item.notes || "" }); setOpen(true); };

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div><h1 className="font-display text-2xl font-bold">CRM / Enquiries</h1><p className="text-sm text-muted-foreground">Track enquiries and leads</p></div>
      <Card><CardContent className="p-0">
        {(items || []).length === 0 ? <p className="text-center text-muted-foreground py-12">No enquiries yet.</p> : (
          <Table>
            <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Phone</TableHead><TableHead>Interest</TableHead><TableHead>Status</TableHead><TableHead>Date</TableHead><TableHead className="w-16">Edit</TableHead></TableRow></TableHeader>
            <TableBody>
              {(items || []).map((item: any) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.name}</TableCell>
                  <TableCell className="text-muted-foreground">{item.email || "—"}</TableCell>
                  <TableCell className="text-muted-foreground">{item.phone || "—"}</TableCell>
                  <TableCell>{item.course_interest || "—"}</TableCell>
                  <TableCell><Badge className={`${statusColors[item.status] || ""} capitalize border`}>{item.status}</Badge></TableCell>
                  <TableCell className="text-muted-foreground">{item.created_at?.split("T")[0]}</TableCell>
                  <TableCell><Button variant="ghost" size="icon" onClick={() => openEdit(item)}><Pencil className="h-4 w-4" /></Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent></Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Update Enquiry</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); save.mutate(); }} className="space-y-4">
            {editing && <div className="p-3 bg-muted rounded-lg text-sm"><p><strong>{editing.name}</strong></p><p className="text-muted-foreground">{editing.message}</p></div>}
            <div><Label>Status</Label>
              <Select value={form.status} onValueChange={v => setForm(p => ({ ...p, status: v as EnquiryStatus }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{statuses.map(s => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Notes</Label><Textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} rows={3} /></div>
            <DialogFooter><Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving..." : "Save"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
