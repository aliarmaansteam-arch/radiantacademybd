import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/**
 * Reads font_size_en and font_size_bn from site_settings
 * and injects them as CSS custom properties on :root.
 * This lets admins control desktop font sizes from the dashboard.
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
    const en = (settings as any).font_size_en;
    const bn = (settings as any).font_size_bn;
    if (en) root.style.setProperty("--font-size-en", en);
    if (bn) root.style.setProperty("--font-size-bn", bn);
  }, [settings]);
}
