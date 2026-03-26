import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";

const sizeMap: Record<string, string> = {
  sm: "text-2xl", md: "text-3xl", lg: "text-4xl md:text-5xl", xl: "text-5xl md:text-6xl",
};

export default function EnrollmentPage() {
  const { language, t } = useLanguage();
  const bn = language === "bn";

  const { data: page, isLoading } = useQuery({
    queryKey: ["static_page", "enrollment"],
    queryFn: async () => {
      const { data } = await supabase
        .from("static_pages")
        .select("*")
        .eq("slug", "enrollment")
        .eq("is_published", true)
        .limit(1)
        .single();
      return data;
    },
  });

  if (isLoading) return <div className="flex justify-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  if (!page) {
    return (
      <div className="section-padding">
        <div className="container mx-auto text-center">
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
            {bn ? "ভর্তি তথ্য" : "Enrollment Information"}
          </h1>
          <p className="text-muted-foreground">{bn ? "শীঘ্রই আসছে..." : "Coming soon..."}</p>
        </div>
      </div>
    );
  }

  const titleSize = sizeMap[(page as any).title_size || "lg"] || sizeMap.lg;
  let blocks: any[] = [];
  try { blocks = JSON.parse(page.content || "[]"); } catch { blocks = []; }

  return (
    <div>
      <section className="section-padding bg-gradient-to-b from-primary/5 to-background">
        <div className="container mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className={`font-display ${titleSize} font-bold mb-4 ${bn ? "font-bangla" : ""}`}>
              {t(page.title, page.title_bn)}
            </h1>
          </motion.div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container mx-auto max-w-4xl space-y-8">
          {blocks.map((block: any, i: number) => (
            <motion.div key={block.id || i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              {block.type === "heading" && (() => {
                const Tag = (block.headingLevel || "h2") as keyof JSX.IntrinsicElements;
                const align = block.alignment === "right" ? "text-right" : block.alignment === "left" ? "text-left" : "text-center";
                return <Tag className={`font-display text-2xl md:text-3xl font-bold ${align} ${bn ? "font-bangla" : ""}`}>{t(block.text, block.text_bn)}</Tag>;
              })()}
              {block.type === "subtitle" && (
                <p className={`text-lg text-muted-foreground ${block.alignment === "right" ? "text-right" : block.alignment === "left" ? "text-left" : "text-center"} ${bn ? "font-bangla" : ""}`}>
                  {t(block.text, block.text_bn)}
                </p>
              )}
              {block.type === "text" && (
                <div className={`prose max-w-none whitespace-pre-wrap ${bn ? "font-bangla" : ""}`}>
                  {t(block.text, block.text_bn)}
                </div>
              )}
              {block.type === "image" && block.imageUrl && (
                <img src={block.imageUrl} alt="" className="rounded-xl w-full object-contain" />
              )}
              {block.type === "text_image" && (
                <div className={`flex flex-col md:flex-row gap-6 items-center ${block.imagePosition === "left" ? "md:flex-row-reverse" : ""}`}>
                  <div className={`flex-1 whitespace-pre-wrap ${bn ? "font-bangla" : ""}`}>{t(block.text, block.text_bn)}</div>
                  {block.imageUrl && <img src={block.imageUrl} alt="" className="w-full md:w-1/2 rounded-xl object-contain" />}
                </div>
              )}
            </motion.div>
          ))}
          {blocks.length === 0 && (
            <p className="text-center text-muted-foreground">{bn ? "বিস্তারিত শীঘ্রই আসছে..." : "Details coming soon..."}</p>
          )}
        </div>
      </section>
    </div>
  );
}
