import { useState, useRef, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

type Props = {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
};

export function UrlSuggestInput({ value, onChange, placeholder, required }: Props) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  const { data: staticPages } = useQuery({
    queryKey: ["static_pages_slugs"],
    queryFn: async () => {
      const { data } = await supabase.from("static_pages").select("slug, title");
      return data || [];
    },
  });

  const { data: navLinks } = useQuery({
    queryKey: ["nav_links_paths"],
    queryFn: async () => {
      const { data } = await supabase.from("nav_links").select("path, label");
      return data || [];
    },
  });

  const builtInRoutes = [
    { path: "/", label: "Home" },
    { path: "/about", label: "About" },
    { path: "/contact", label: "Contact" },
    { path: "/login", label: "Login" },
    { path: "/register", label: "Register" },
    { path: "/student", label: "Student Portal" },
  ];

  const allSuggestions = [
    ...builtInRoutes.map(r => ({ url: r.path, label: r.label, type: "Route" })),
    ...(staticPages || []).map(p => ({ url: `/pages/${p.slug}`, label: p.title, type: "Page" })),
    ...(navLinks || [])
      .filter(n => !builtInRoutes.some(r => r.path === n.path))
      .map(n => ({ url: n.path, label: n.label, type: "Nav" })),
  ];

  const filtered = filter
    ? allSuggestions.filter(s =>
        s.url.toLowerCase().includes(filter.toLowerCase()) ||
        s.label.toLowerCase().includes(filter.toLowerCase())
      )
    : allSuggestions;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <Input
        value={value}
        onChange={e => {
          onChange(e.target.value);
          setFilter(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder={placeholder || "/about or https://..."}
        required={required}
      />
      {open && filtered.length > 0 && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-popover border border-border rounded-md shadow-md max-h-48 overflow-y-auto">
          {filtered.map((s, i) => (
            <button
              key={i}
              type="button"
              className={cn(
                "w-full text-left px-3 py-2 text-sm hover:bg-accent flex justify-between items-center",
                value === s.url && "bg-accent"
              )}
              onClick={() => { onChange(s.url); setOpen(false); }}
            >
              <span className="font-medium">{s.label}</span>
              <span className="text-xs text-muted-foreground">{s.url}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
