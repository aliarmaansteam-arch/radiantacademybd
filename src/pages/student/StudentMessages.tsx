import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Loader2, Send, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export default function StudentMessages() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [viewMsg, setViewMsg] = useState<any>(null);
  const [form, setForm] = useState({ subject: "", body: "" });

  const { data: sent, isLoading: sl } = useQuery({
    queryKey: ["student_messages_sent", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("messages").select("*").eq("sender_id", user!.id).order("created_at", { ascending: false });
      return data || [];
    },
    enabled: !!user,
  });

  const { data: received, isLoading: rl } = useQuery({
    queryKey: ["student_messages_received", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("messages").select("*").eq("recipient_id", user!.id).order("created_at", { ascending: false });
      return data || [];
    },
    enabled: !!user,
  });

  const sendMsg = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("messages").insert({
        sender_id: user!.id,
        recipient_id: null,
        subject: form.subject,
        body: form.body,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["student_messages_sent"] });
      setOpen(false);
      setForm({ subject: "", body: "" });
      toast({ title: "Message sent to admin" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const markRead = async (msg: any) => {
    if (!msg.is_read) {
      await supabase.from("messages").update({ is_read: true }).eq("id", msg.id);
      qc.invalidateQueries({ queryKey: ["student_messages_received"] });
    }
    setViewMsg(msg);
  };

  if (sl || rl) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="font-display text-2xl font-bold">Messages</h1><p className="text-sm text-muted-foreground">Communicate with administration</p></div>
        <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4 mr-2" />New Message</Button>
      </div>

      <Tabs defaultValue="received">
        <TabsList><TabsTrigger value="received">Inbox ({(received || []).length})</TabsTrigger><TabsTrigger value="sent">Sent ({(sent || []).length})</TabsTrigger></TabsList>
        <TabsContent value="received">
          <Card><CardContent className="p-0">
            {(received || []).length === 0 ? <p className="text-center text-muted-foreground py-12">No messages received.</p> : (
              <Table>
                <TableHeader><TableRow><TableHead>Subject</TableHead><TableHead>Message</TableHead><TableHead>Status</TableHead><TableHead>Date</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
                <TableBody>
                  {(received || []).map((m: any) => (
                    <TableRow key={m.id} className="cursor-pointer" onClick={() => markRead(m)}>
                      <TableCell className="font-medium">{m.subject || "—"}</TableCell>
                      <TableCell className="text-muted-foreground truncate max-w-[300px]">{m.body || "—"}</TableCell>
                      <TableCell>{m.is_read ? <Badge variant="secondary">Read</Badge> : <Badge>New</Badge>}</TableCell>
                      <TableCell className="text-muted-foreground">{m.created_at?.split("T")[0]}</TableCell>
                      <TableCell><Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); markRead(m); }}><Eye className="h-4 w-4" /></Button></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent></Card>
        </TabsContent>
        <TabsContent value="sent">
          <Card><CardContent className="p-0">
            {(sent || []).length === 0 ? <p className="text-center text-muted-foreground py-12">No messages sent.</p> : (
              <Table>
                <TableHeader><TableRow><TableHead>Subject</TableHead><TableHead>Message</TableHead><TableHead>Date</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
                <TableBody>
                  {(sent || []).map((m: any) => (
                    <TableRow key={m.id} className="cursor-pointer" onClick={() => setViewMsg(m)}>
                      <TableCell className="font-medium">{m.subject || "—"}</TableCell>
                      <TableCell className="text-muted-foreground truncate max-w-[300px]">{m.body || "—"}</TableCell>
                      <TableCell className="text-muted-foreground">{m.created_at?.split("T")[0]}</TableCell>
                      <TableCell><Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); setViewMsg(m); }}><Eye className="h-4 w-4" /></Button></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent></Card>
        </TabsContent>
      </Tabs>

      {/* View Message Dialog */}
      <Dialog open={!!viewMsg} onOpenChange={() => setViewMsg(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{viewMsg?.subject || "No Subject"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">Date: {viewMsg?.created_at?.split("T")[0]}</p>
            <div className="p-4 rounded-lg bg-muted/50 whitespace-pre-wrap text-sm">{viewMsg?.body || "No content."}</div>
          </div>
          <DialogFooter><Button variant="secondary" onClick={() => setViewMsg(null)}>Close</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Send Message Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Send Message to Admin</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); sendMsg.mutate(); }} className="space-y-4">
            <div><Label>Subject</Label><Input value={form.subject} onChange={e => setForm(p => ({ ...p, subject: e.target.value }))} required /></div>
            <div><Label>Message</Label><Textarea value={form.body} onChange={e => setForm(p => ({ ...p, body: e.target.value }))} rows={5} required /></div>
            <DialogFooter><Button type="submit" disabled={sendMsg.isPending}><Send className="h-4 w-4 mr-2" />{sendMsg.isPending ? "Sending..." : "Send"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
