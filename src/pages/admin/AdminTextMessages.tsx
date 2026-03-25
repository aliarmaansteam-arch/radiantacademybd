import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Loader2, Send, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export default function AdminTextMessages() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [viewMsg, setViewMsg] = useState<any>(null);
  const [form, setForm] = useState({ recipient_id: "", subject: "", body: "" });

  const { data: messages, isLoading } = useQuery({
    queryKey: ["admin_text_messages"],
    queryFn: async () => {
      const { data } = await supabase.from("messages").select("*").order("created_at", { ascending: false }).limit(200);
      return data || [];
    },
  });

  const { data: profiles } = useQuery({
    queryKey: ["all_profiles_for_msg"],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("id, full_name, email, student_id");
      return data || [];
    },
  });

  const sendMsg = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("messages").insert({
        sender_id: user!.id,
        recipient_id: form.recipient_id || null,
        subject: form.subject,
        body: form.body,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin_text_messages"] });
      setOpen(false);
      setForm({ recipient_id: "", subject: "", body: "" });
      toast({ title: "Message sent" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const getProfileName = (id: string | null) => {
    if (!id) return "—";
    const p = (profiles || []).find((p: any) => p.id === id);
    return p ? `${p.full_name} (${p.student_id || p.email})` : id.slice(0, 8);
  };

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="font-display text-2xl font-bold">Text Messages</h1><p className="text-sm text-muted-foreground">Send and view messages with students</p></div>
        <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4 mr-2" />Send Message</Button>
      </div>

      <Card><CardContent className="p-0">
        {(messages || []).length === 0 ? <p className="text-center text-muted-foreground py-12">No messages yet.</p> : (
          <Table>
            <TableHeader><TableRow><TableHead>From</TableHead><TableHead>To</TableHead><TableHead>Subject</TableHead><TableHead>Message</TableHead><TableHead>Status</TableHead><TableHead>Date</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
            <TableBody>
              {(messages || []).map((m: any) => (
                <TableRow key={m.id} className="cursor-pointer" onClick={() => setViewMsg(m)}>
                  <TableCell className="text-sm">{getProfileName(m.sender_id)}</TableCell>
                  <TableCell className="text-sm">{m.recipient_id ? getProfileName(m.recipient_id) : <Badge variant="secondary">Admin</Badge>}</TableCell>
                  <TableCell className="font-medium">{m.subject || "—"}</TableCell>
                  <TableCell className="text-muted-foreground truncate max-w-[200px]">{m.body || "—"}</TableCell>
                  <TableCell>{m.is_read ? <Badge variant="secondary">Read</Badge> : <Badge>Unread</Badge>}</TableCell>
                  <TableCell className="text-muted-foreground">{m.created_at?.split("T")[0]}</TableCell>
                  <TableCell><Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); setViewMsg(m); }}><Eye className="h-4 w-4" /></Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent></Card>

      {/* View Message Dialog */}
      <Dialog open={!!viewMsg} onOpenChange={() => setViewMsg(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{viewMsg?.subject || "No Subject"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="flex gap-4 text-xs text-muted-foreground">
              <span>From: {getProfileName(viewMsg?.sender_id)}</span>
              <span>To: {viewMsg?.recipient_id ? getProfileName(viewMsg?.recipient_id) : "Admin"}</span>
              <span>Date: {viewMsg?.created_at?.split("T")[0]}</span>
            </div>
            <div className="p-4 rounded-lg bg-muted/50 whitespace-pre-wrap text-sm">{viewMsg?.body || "No content."}</div>
          </div>
          <DialogFooter><Button variant="secondary" onClick={() => setViewMsg(null)}>Close</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Send Message Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Send Message to Student</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); sendMsg.mutate(); }} className="space-y-4">
            <div>
              <Label>Recipient</Label>
              <Select value={form.recipient_id} onValueChange={v => setForm(p => ({ ...p, recipient_id: v }))}>
                <SelectTrigger><SelectValue placeholder="Select a student" /></SelectTrigger>
                <SelectContent>
                  {(profiles || []).map((p: any) => (
                    <SelectItem key={p.id} value={p.id}>{p.full_name} ({p.student_id || p.email})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div><Label>Subject</Label><Input value={form.subject} onChange={e => setForm(p => ({ ...p, subject: e.target.value }))} required /></div>
            <div><Label>Message</Label><Textarea value={form.body} onChange={e => setForm(p => ({ ...p, body: e.target.value }))} rows={5} required /></div>
            <DialogFooter><Button type="submit" disabled={sendMsg.isPending}><Send className="h-4 w-4 mr-2" />{sendMsg.isPending ? "Sending..." : "Send"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
