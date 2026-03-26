import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";
import NotFound from "./NotFound";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";

type ContentBlock = {
  id: string;
  type: "text" | "image" | "text_image" | "gallery" | "heading" | "subtitle" | "logo";
  text?: string;
  text_bn?: string;
  title?: string;
  title_bn?: string;
  imageUrl?: string;
  imagePosition?: "left" | "right";
  images?: string[];
  headingLevel?: "h1" | "h2" | "h3";
  alignment?: "left" | "center" | "right";
};

function parseBlocks(content: string | null): ContentBlock[] {
  if (!content) return [];
  try {
    const parsed = JSON.parse(content);
    if (Array.isArray(parsed)) return parsed;
  } catch {}
  return content ? [{ id: "1", type: "text", text: content }] : [];
}

export default function DynamicPage() {
  const { slug } = useParams();
  const { language, t } = useLanguage();
  const bn = language === "bn";

  const { data: page, isLoading } = useQuery({
    queryKey: ["static_page", slug],
    queryFn: async () => {
      const { data } = await supabase
        .from("static_pages")
        .select("*")
        .eq("slug", slug!)
        .eq("is_published", true)
        .single();
      return data;
    },
    enabled: !!slug,
  });

  if (isLoading) return <div className="flex justify-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!page) return <NotFound />;

  // For Bangla, try to parse content_bn blocks; fall back to English blocks
  const enBlocks = parseBlocks(page.content);
  const bnBlocks = parseBlocks(page.content_bn);
  const blocks = bn && bnBlocks.length > 0 ? bnBlocks : enBlocks;

  return (
    <div>
      <section className="section-padding bg-gradient-to-b from-primary/5 to-background">
        <div className="container mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className={`font-display text-4xl md:text-5xl font-bold mb-4 ${bn ? "font-bangla" : ""}`}>
              {t(page.title, page.title_bn)}
            </h1>
          </motion.div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container mx-auto max-w-4xl space-y-6">
          {blocks.map((block, i) => (
            <motion.div
              key={block.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              {block.type === "heading" && (
                <div className={`text-${block.alignment || "center"}`}>
                  {(block.headingLevel || "h2") === "h1" && (
                    <h1 className={`font-display text-4xl md:text-5xl font-bold text-foreground ${bn ? "font-bangla" : ""}`}>
                      {bn ? (block.text_bn || block.text) : block.text}
                    </h1>
                  )}
                  {(block.headingLevel || "h2") === "h2" && (
                    <h2 className={`font-display text-3xl md:text-4xl font-bold text-foreground ${bn ? "font-bangla" : ""}`}>
                      {bn ? (block.text_bn || block.text) : block.text}
                    </h2>
                  )}
                  {(block.headingLevel || "h2") === "h3" && (
                    <h3 className={`font-display text-2xl md:text-3xl font-semibold text-foreground ${bn ? "font-bangla" : ""}`}>
                      {bn ? (block.text_bn || block.text) : block.text}
                    </h3>
                  )}
                </div>
              )}
              {block.type === "subtitle" && (
                <p className={`text-muted-foreground text-lg md:text-xl text-${block.alignment || "center"} ${bn ? "font-bangla" : ""}`}>
                  {bn ? (block.text_bn || block.text) : block.text}
                </p>
              )}
              {block.type === "logo" && block.imageUrl && (
                <div className={`flex ${block.alignment === "left" ? "justify-start" : block.alignment === "right" ? "justify-end" : "justify-center"}`}>
                  <img src={block.imageUrl} alt="Logo" className="h-20 md:h-28 object-contain" />
                </div>
              )}
              {block.type === "text" && (
                <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                  {(bn ? (block.title_bn || block.title) : block.title) && (
                    <h3 className={`font-serif text-xl md:text-2xl font-semibold text-card-foreground mb-3 ${bn ? "font-bangla" : ""}`}>
                      {bn ? (block.title_bn || block.title) : block.title}
                    </h3>
                  )}
                  <div className={`prose prose-lg max-w-none dark:prose-invert whitespace-pre-wrap text-card-foreground ${bn ? "font-bangla" : ""}`}>
                    {bn ? (block.text_bn || block.text) : block.text}
                  </div>
                </div>
              )}
              {block.type === "image" && block.imageUrl && (
                <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
                  <img src={block.imageUrl} alt="" className="w-full rounded-lg object-contain max-h-[60vh]" />
                </div>
              )}
              {block.type === "text_image" && (
                <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                  {(bn ? (block.title_bn || block.title) : block.title) && (
                    <h3 className={`font-serif text-xl md:text-2xl font-semibold text-card-foreground mb-4 ${bn ? "font-bangla" : ""}`}>
                      {bn ? (block.title_bn || block.title) : block.title}
                    </h3>
                  )}
                  <div className={`grid grid-cols-1 md:grid-cols-2 gap-6 items-center`}>
                    {block.imagePosition === "left" && block.imageUrl && (
                      <img src={block.imageUrl} alt="" className="w-full rounded-lg object-contain max-h-[50vh]" loading="lazy" />
                    )}
                    <div className={`prose prose-lg max-w-none dark:prose-invert whitespace-pre-wrap text-card-foreground ${bn ? "font-bangla" : ""}`}>
                      {bn ? (block.text_bn || block.text) : block.text}
                    </div>
                    {block.imagePosition !== "left" && block.imageUrl && (
                      <img src={block.imageUrl} alt="" className="w-full rounded-lg object-contain max-h-[50vh]" loading="lazy" />
                    )}
                  </div>
                </div>
              )}
              {block.type === "gallery" && (
                <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {(block.images || []).filter(Boolean).map((img, idx) => (
                      <img key={idx} src={img} alt="" className="w-full rounded-lg aspect-square object-contain bg-muted" loading="lazy" sizes="(max-width: 768px) 50vw, 33vw" />
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
