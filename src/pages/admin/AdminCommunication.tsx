import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export default function AdminCommunication() {
  const { data: messages, isLoading: ml } = useQuery({
    queryKey: ["admin_messages_comm"],
    queryFn: async () => { const { data } = await supabase.from("messages").select("*").order("created_at", { ascending: false }).limit(100); return data || []; },
  });

  const { data: feedbackItems, isLoading: fl } = useQuery({
    queryKey: ["admin_feedback"],
    queryFn: async () => { const { data } = await supabase.from("feedback").select("*").order("created_at", { ascending: false }); return data || []; },
  });

  if (ml || fl) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div><h1 className="font-display text-2xl font-bold">Communication</h1><p className="text-sm text-muted-foreground">In-app messaging and feedback</p></div>
      <Tabs defaultValue="messages">
        <TabsList><TabsTrigger value="messages">Messages ({(messages || []).length})</TabsTrigger><TabsTrigger value="feedback">Feedback ({(feedbackItems || []).length})</TabsTrigger></TabsList>
        <TabsContent value="messages">
          <Card><CardContent className="p-0">
            {(messages || []).length === 0 ? <p className="text-center text-muted-foreground py-12">No messages yet.</p> : (
              <Table>
                <TableHeader><TableRow><TableHead>Subject</TableHead><TableHead>Body</TableHead><TableHead>Read</TableHead><TableHead>Date</TableHead></TableRow></TableHeader>
                <TableBody>
                  {(messages || []).map((m: any) => (
                    <TableRow key={m.id}>
                      <TableCell className="font-medium">{m.subject || "—"}</TableCell>
                      <TableCell className="text-muted-foreground truncate max-w-[300px]">{m.body || "—"}</TableCell>
                      <TableCell>{m.is_read ? <Badge>Read</Badge> : <Badge variant="secondary">Unread</Badge>}</TableCell>
                      <TableCell className="text-muted-foreground">{m.created_at?.split("T")[0]}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent></Card>
        </TabsContent>
        <TabsContent value="feedback">
          <Card><CardContent className="p-0">
            {(feedbackItems || []).length === 0 ? <p className="text-center text-muted-foreground py-12">No feedback yet.</p> : (
              <Table>
                <TableHeader><TableRow><TableHead>Type</TableHead><TableHead>Content</TableHead><TableHead>Rating</TableHead><TableHead>Date</TableHead></TableRow></TableHeader>
                <TableBody>
                  {(feedbackItems || []).map((f: any) => (
                    <TableRow key={f.id}>
                      <TableCell><Badge variant="secondary" className="capitalize">{f.type}</Badge></TableCell>
                      <TableCell className="text-muted-foreground">{f.content || "—"}</TableCell>
                      <TableCell>{f.rating ? `${f.rating}/5` : "—"}</TableCell>
                      <TableCell className="text-muted-foreground">{f.created_at?.split("T")[0]}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent></Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
