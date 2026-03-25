import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const { data: siteSettings } = useQuery({
    queryKey: ["site_settings"],
    queryFn: async () => {
      const { data } = await supabase.from("site_settings").select("*").limit(1).single();
      return data;
    },
  });

  const { data: navLinks } = useQuery({
    queryKey: ["nav_links"],
    queryFn: async () => {
      const { data } = await supabase.from("nav_links").select("*").order("sort_order");
      return data || [];
    },
  });

  const visibleLinks = (navLinks || []).filter((l: any) => l.is_visible);

  return (
    <header className="glass-nav sticky top-0 z-50">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link to="/" className="flex items-center gap-2">
          {siteSettings?.logo_url ? (
            <img src={siteSettings.logo_url} alt="Logo" className="h-9 w-9" />
          ) : (
            <GraduationCap className="h-8 w-8 text-primary" />
          )}
          <span className="font-display text-xl font-bold text-foreground">
            {siteSettings?.site_name || "Academy"}
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {visibleLinks.map((link: any) => (
            <Link
              key={link.id}
              to={link.path}
              className={`nav-pill ${location.pathname === link.path ? "nav-pill-active" : ""}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <ThemeToggle />
          <Button variant="outline" size="sm" asChild>
            <Link to="/register">Register as Student</Link>
          </Button>
          <Button size="sm" asChild>
            <Link to="/login">Login</Link>
          </Button>
        </div>

        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <Button variant="ghost" size="icon" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden animate-slide-down border-t border-border bg-background px-4 pb-4">
          <nav className="flex flex-col gap-1 pt-2">
            {visibleLinks.map((link: any) => (
              <Link
                key={link.id}
                to={link.path}
                className={`nav-pill ${location.pathname === link.path ? "nav-pill-active" : ""}`}
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex gap-2 mt-3">
            <Button variant="outline" size="sm" className="flex-1" asChild>
              <Link to="/register" onClick={() => setMobileOpen(false)}>Register</Link>
            </Button>
            <Button size="sm" className="flex-1" asChild>
              <Link to="/login" onClick={() => setMobileOpen(false)}>Login</Link>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
