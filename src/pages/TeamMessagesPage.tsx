import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function TeamMessagesPage() {
  const { data: messages, isLoading } = useQuery({
    queryKey: ["admin_messages"],
    queryFn: async () => {
      const { data } = await supabase.from("admin_messages").select("*").eq("is_published", true).order("sort_order");
      return data || [];
    },
  });

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="font-display text-3xl md:text-4xl font-bold text-center mb-10">Our Team's Messages</h1>
      <div className="space-y-10 max-w-3xl mx-auto">
        {messages?.map((msg: any, i: number) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="p-8">
              <div className="flex items-center gap-4 mb-6">
                <Avatar className="w-16 h-16 border-4 border-primary/20">
                  {msg.image_url ? <AvatarImage src={msg.image_url} alt={msg.author_name} /> : null}
                  <AvatarFallback className="text-xl font-bold">
                    {msg.author_name?.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h2 className="font-semibold text-lg">{msg.author_name}</h2>
                  <p className="text-sm text-muted-foreground">
                    {msg.role}{msg.pronouns ? ` · ${msg.pronouns}` : ""}
                  </p>
                </div>
              </div>
              <h3 className="font-display text-xl font-medium mb-3">{msg.title}</h3>
              <div className="text-muted-foreground leading-relaxed whitespace-pre-line">{msg.content}</div>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
