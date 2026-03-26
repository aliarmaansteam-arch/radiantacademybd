import { Link } from "react-router-dom";
import { Facebook, Instagram, Linkedin, Youtube, GraduationCap, MessageCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";

const socialIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  facebook: Facebook,
  instagram: Instagram,
  linkedin: Linkedin,
  youtube: Youtube,
  whatsapp: MessageCircle,
};

export function Footer() {
  const { language, t } = useLanguage();
  const bn = language === "bn";

  const { data: siteSettings } = useQuery({
    queryKey: ["site_settings"],
    queryFn: async () => {
      const { data } = await supabase.from("site_settings").select("*").limit(1).single();
      return data;
    },
  });

  const { data: footerSections } = useQuery({
    queryKey: ["footer_sections"],
    queryFn: async () => {
      const { data } = await supabase.from("footer_sections").select("*, footer_links(*)").order("sort_order");
      return data || [];
    },
  });

  const { data: socialLinks } = useQuery({
    queryKey: ["social_links"],
    queryFn: async () => {
      const { data } = await supabase.from("social_links").select("*").order("sort_order");
      return data || [];
    },
  });

  const visibleSocials = (socialLinks || []).filter((s: any) => s.is_visible);

  return (
    <footer className="bg-card border-t border-border">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              {siteSettings?.logo_url ? (
                <img src={siteSettings.logo_url} alt="Logo" className="h-8 w-8" />
              ) : (
                <GraduationCap className="h-7 w-7 text-primary" />
              )}
              <span className={`font-display text-lg font-bold ${bn ? "font-bangla" : ""}`}>
                {t(siteSettings?.site_name, siteSettings?.site_name_bn) || "Academy"}
              </span>
            </Link>
            <p className={`text-muted-foreground text-sm leading-relaxed mb-4 ${bn ? "font-bangla" : ""}`}>
              {t(siteSettings?.welcome_subtitle, siteSettings?.welcome_subtitle_bn) || ""}
            </p>
            {visibleSocials.length > 0 && (
              <div className="flex gap-3">
                {visibleSocials.map((social: any) => {
                  const Icon = socialIcons[social.platform];
                  return Icon ? (
                    <a
                      key={social.id}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-full bg-muted hover:bg-primary hover:text-primary-foreground transition-colors"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  ) : null;
                })}
              </div>
            )}
          </div>

          {(footerSections || []).map((section: any) => (
            <div key={section.id}>
              <h3 className={`font-semibold text-sm uppercase tracking-wider mb-4 ${bn ? "font-bangla" : ""}`}>
                {t(section.title, section.title_bn)}
              </h3>
              {(t(section.description, section.description_bn)) && (
                <p className={`text-muted-foreground text-sm leading-relaxed mb-3 ${bn ? "font-bangla" : ""}`}>
                  {t(section.description, section.description_bn)}
                </p>
              )}
              <ul className="space-y-2">
                {(section.footer_links || [])
                  .sort((a: any, b: any) => a.sort_order - b.sort_order)
                  .map((link: any) => (
                  <li key={link.id}>
                    {link.url.startsWith("/") ? (
                      <Link to={link.url} className={`text-muted-foreground text-sm hover:text-primary transition-colors ${bn ? "font-bangla" : ""}`}>
                        {t(link.label, link.label_bn)}
                      </Link>
                    ) : (
                      <a href={link.url} className={`text-muted-foreground text-sm hover:text-primary transition-colors ${bn ? "font-bangla" : ""}`}>
                        {t(link.label, link.label_bn)}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} {t(siteSettings?.site_name, siteSettings?.site_name_bn) || "Academy"}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
