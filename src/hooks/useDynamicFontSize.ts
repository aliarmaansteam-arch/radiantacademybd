import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/**
 * Reads font_size_en, font_size_bn, bn_body_weight, bn_heading_weight
 * from site_settings and injects them as CSS custom properties on :root.
 */
export function useDynamicFontSize() {
  const { data: settings } = useQuery({
    queryKey: ["site_settings"],
    queryFn: async () => {
      const { data } = await supabase.from("site_settings").select("*").limit(1).single();
      return data;
    },
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (!settings) return;
    const root = document.documentElement;
    const s = settings as any;
    if (s.font_size_en) root.style.setProperty("--font-size-en", s.font_size_en);
    if (s.font_size_bn) root.style.setProperty("--font-size-bn", s.font_size_bn);
    if (s.bn_body_weight) root.style.setProperty("--bn-body-weight", s.bn_body_weight);
    if (s.bn_heading_weight) root.style.setProperty("--bn-heading-weight", s.bn_heading_weight);
  }, [settings]);
}
