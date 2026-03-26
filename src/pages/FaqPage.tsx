import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export default function FaqPage() {
  const { language, t } = useLanguage();
  const bn = language === "bn";

  const { data: items, isLoading } = useQuery({
    queryKey: ["faq_items"],
    queryFn: async () => {
      const { data } = await supabase.from("faq_items").select("*").eq("is_published", true).order("sort_order");
      return data || [];
    },
  });

  if (isLoading) return <div className="flex justify-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  // Group by category
  const grouped: Record<string, any[]> = {};
  (items || []).forEach((item: any) => {
    const cat = (bn ? (item.category_bn || item.category) : item.category) || (bn ? "সাধারণ" : "General");
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(item);
  });

  return (
    <div>
      <section className="section-padding bg-gradient-to-b from-primary/5 to-background">
        <div className="container mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className={`font-display text-4xl md:text-5xl font-bold mb-4 ${bn ? "font-bangla" : ""}`}>
              {bn ? "সচরাচর জিজ্ঞাসা" : "Frequently Asked Questions"}
            </h1>
            <p className={`text-muted-foreground max-w-lg mx-auto ${bn ? "font-bangla" : ""}`}>
              {bn ? "আমাদের সম্পর্কে সাধারণ প্রশ্ন ও উত্তর" : "Find answers to common questions about our academy"}
            </p>
          </motion.div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container mx-auto max-w-3xl space-y-8">
          {Object.entries(grouped).map(([category, faqItems], gi) => (
            <motion.div key={category} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: gi * 0.1 }}>
              {Object.keys(grouped).length > 1 && (
                <h2 className={`font-display text-2xl font-bold mb-4 ${bn ? "font-bangla" : ""}`}>{category}</h2>
              )}
              <Accordion type="multiple" className="space-y-2">
                {faqItems.map((item: any, i: number) => (
                  <AccordionItem key={item.id} value={item.id} className="border rounded-lg px-4">
                    <AccordionTrigger className={`text-left font-medium ${bn ? "font-bangla" : ""}`}>
                      {t(item.question, item.question_bn)}
                    </AccordionTrigger>
                    <AccordionContent className={`text-muted-foreground whitespace-pre-wrap ${bn ? "font-bangla" : ""}`}>
                      {t(item.answer, item.answer_bn)}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </motion.div>
          ))}
          {(items || []).length === 0 && (
            <p className="text-center text-muted-foreground py-12">No FAQs available yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}
