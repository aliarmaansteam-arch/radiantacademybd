import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Calendar, Paperclip, ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const PAGE_SIZE = 10;

export default function NoticePage() {
  const { language, t } = useLanguage();
  const bn = language === "bn";
  const [page, setPage] = useState(0);

  const { data, isLoading } = useQuery({
    queryKey: ["notices_public"],
    queryFn: async () => {
      const { data } = await supabase.from("notices").select("*").eq("is_active", true).order("date", { ascending: false });
      return data || [];
    },
  });

  const items = data || [];
  const totalPages = Math.ceil(items.length / PAGE_SIZE);
  const paged = items.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  if (isLoading) return <div className="flex justify-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div>
      <section className="section-padding bg-gradient-to-b from-primary/5 to-background">
        <div className="container mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className={`font-display text-4xl md:text-5xl font-bold mb-4 ${bn ? "font-bangla" : ""}`}>
              {bn ? "নোটিশ বোর্ড" : "Notice Board"}
            </h1>
            <p className={`text-muted-foreground max-w-lg mx-auto ${bn ? "font-bangla" : ""}`}>
              {bn ? "সর্বশেষ ঘোষণা ও নোটিশ" : "Latest announcements and notices"}
            </p>
          </motion.div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container mx-auto max-w-3xl space-y-4">
          {paged.length === 0 && (
            <p className="text-center text-muted-foreground py-12">{bn ? "কোনো নোটিশ নেই" : "No notices available."}</p>
          )}
          {paged.map((notice: any, i: number) => (
            <motion.div key={notice.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className={`font-display text-lg font-semibold mb-1 ${bn ? "font-bangla" : ""}`}>
                        {t(notice.title, notice.title_bn)}
                      </h3>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>{new Date(notice.date).toLocaleDateString(bn ? "bn-BD" : "en-US", { year: "numeric", month: "long", day: "numeric" })}</span>
                      </div>
                      {(notice.content || notice.content_bn) && (
                        <p className={`text-muted-foreground whitespace-pre-wrap ${bn ? "font-bangla" : ""}`}>
                          {t(notice.content, notice.content_bn)}
                        </p>
                      )}
                    </div>
                    {notice.attachment_url && (
                      <a href={notice.attachment_url} target="_blank" rel="noopener noreferrer">
                        <Badge variant="outline" className="gap-1 shrink-0">
                          <Paperclip className="h-3 w-3" />
                          {bn ? "সংযুক্তি" : "Attachment"}
                        </Badge>
                      </a>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 pt-4">
              <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>
                <ChevronLeft className="h-4 w-4 mr-1" />{bn ? "আগের" : "Previous"}
              </Button>
              <span className="text-sm text-muted-foreground">{page + 1} / {totalPages}</span>
              <Button variant="outline" size="sm" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>
                {bn ? "পরের" : "Next"}<ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
