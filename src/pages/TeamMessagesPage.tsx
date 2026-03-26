import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";

export default function TeamMessagesPage() {
  const { language, t } = useLanguage();
  const bn = language === "bn";

  const { data: messages, isLoading } = useQuery({
    queryKey: ["admin_messages"],
    queryFn: async () => {
      const { data } = await supabase.from("admin_messages").select("*").eq("is_published", true).order("sort_order");
      return data || [];
    },
  });

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="container mx-auto px-3 sm:px-4 py-8 sm:py-12">
      <h1 className={`font-display text-2xl sm:text-3xl md:text-4xl font-bold text-center mb-8 sm:mb-10 ${bn ? "font-bangla" : ""}`}>
        {bn ? "আমাদের টিমের বার্তা" : "Our Team's Messages"}
      </h1>
      <div className="space-y-6 sm:space-y-10 max-w-3xl mx-auto">
        {messages?.map((msg: any, i: number) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="p-4 sm:p-6 md:p-8">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3 sm:gap-4 mb-4 sm:mb-6 text-center sm:text-left">
                <Avatar className="w-14 h-14 sm:w-16 sm:h-16 border-4 border-primary/20 shrink-0">
                  {msg.image_url ? <AvatarImage src={msg.image_url} alt={t(msg.author_name, msg.author_name_bn)} /> : null}
                  <AvatarFallback className="text-lg sm:text-xl font-bold">
                    {msg.author_name?.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <h2 className={`font-semibold text-base sm:text-lg ${bn ? "font-bangla" : ""}`}>{t(msg.author_name, msg.author_name_bn)}</h2>
                  <p className={`text-xs sm:text-sm text-muted-foreground ${bn ? "font-bangla" : ""}`}>
                    {t(msg.role, msg.role_bn)}{msg.pronouns ? ` · ${msg.pronouns}` : ""}
                  </p>
                </div>
              </div>
              <h3 className={`font-display text-lg sm:text-xl font-medium mb-2 sm:mb-3 ${bn ? "font-bangla" : ""}`}>{t(msg.title, msg.title_bn)}</h3>
              <div className={`text-sm sm:text-base text-muted-foreground leading-relaxed whitespace-pre-line break-words ${bn ? "font-bangla" : ""}`}>
                {t(msg.content, msg.content_bn)}
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
