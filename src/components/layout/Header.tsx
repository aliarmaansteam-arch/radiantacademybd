import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, GraduationCap, LayoutDashboard, LogOut, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageToggle } from "@/components/LanguageToggle";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { DesktopCategoryNav, MobileCategoryNav } from "@/components/CategoryMenu";

const sizeMap: Record<string, string> = {
  sm: "0.875rem", base: "1rem", lg: "1.125rem", xl: "1.25rem",
  "2xl": "1.5rem", "3xl": "1.875rem", "4xl": "2.25rem",
  "5xl": "3rem", "6xl": "3.75rem", "7xl": "4.5rem",
};

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, userRole, signOut } = useAuth();
  const { language, t } = useLanguage();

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

  const { data: noticeCount } = useQuery({
    queryKey: ["notice_count"],
    queryFn: async () => {
      const { count } = await supabase.from("notices").select("*", { count: "exact", head: true }).eq("is_active", true);
      return count || 0;
    },
    refetchInterval: 60000,
  });

  const visibleLinks = (navLinks || []).filter((l: any) => l.is_visible);
  const banglaEnabled = (siteSettings as any)?.bangla_enabled ?? true;

  const handleSignOut = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  const dashboardPath = userRole === "admin" ? "/ra-admin" : "/student";
  const dashboardLabel = userRole === "admin" ? "Admin Panel" : "Student Portal";

  return (
    <header className="glass-nav sticky top-0 z-50">
      <div className="container mx-auto flex items-center justify-between h-[4.5rem] px-4">
        <Link to="/" className="flex items-center gap-2.5">
          {siteSettings?.logo_url ? (
            <img src={siteSettings.logo_url} alt="Logo" className="h-12 w-12 rounded-lg object-contain" loading="eager" fetchPriority="high" />
          ) : (
            <GraduationCap className="h-10 w-10 text-primary" />
          )}
          <span style={{ fontSize: sizeMap[(siteSettings as any)?.site_name_size || "xl"] || "1.25rem" }} className={`font-display font-bold text-foreground ${language === "bn" ? "font-bangla" : ""}`}>
            {t(siteSettings?.site_name, siteSettings?.site_name_bn) || "Academy"}
          </span>
        </Link>

        {/* Desktop nav with category dropdowns */}
        <DesktopCategoryNav links={visibleLinks} />

        <div className="hidden md:flex items-center gap-2">
          <Link to="/notices" className="relative p-2 rounded-lg hover:bg-muted transition-colors" aria-label="Notices">
            <Bell className="h-5 w-5 text-muted-foreground" />
            {(noticeCount ?? 0) > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full h-4 min-w-[1rem] flex items-center justify-center px-1">
                {noticeCount}
              </span>
            )}
          </Link>
          {banglaEnabled && <LanguageToggle />}
          <ThemeToggle />
          {user ? (
            <>
              <Button variant="outline" size="sm" asChild>
                <Link to={dashboardPath}>
                  <LayoutDashboard className="h-4 w-4 mr-1.5" />
                  {dashboardLabel}
                </Link>
              </Button>
              <Button variant="ghost" size="sm" onClick={handleSignOut}>
                <LogOut className="h-4 w-4 mr-1.5" />
                Sign Out
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" size="sm" asChild>
                <Link to="/register">Register as Student</Link>
              </Button>
              <Button size="sm" asChild>
                <Link to="/login">Login</Link>
              </Button>
            </>
          )}
        </div>

        <div className="flex md:hidden items-center gap-0.5">
          <Link to="/notices" className="relative p-1.5 rounded-lg hover:bg-muted transition-colors" aria-label="Notices">
            <Bell className="h-4 w-4 text-muted-foreground" />
            {(noticeCount ?? 0) > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full h-4 min-w-[1rem] flex items-center justify-center px-1">
                {noticeCount}
              </span>
            )}
          </Link>
          {banglaEnabled && <LanguageToggle />}
          <ThemeToggle />
          <Button variant="ghost" size="icon" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden animate-slide-down border-t border-border bg-background px-4 pb-4">
          {/* Mobile nav with tap-to-toggle subcategories */}
          <MobileCategoryNav links={visibleLinks} onNavigate={() => setMobileOpen(false)} />

          <div className="flex gap-2 mt-3">
            {user ? (
              <>
                <Button variant="outline" size="sm" className="flex-1" asChild>
                  <Link to={dashboardPath} onClick={() => setMobileOpen(false)}>{dashboardLabel}</Link>
                </Button>
                <Button variant="ghost" size="sm" className="flex-1" onClick={() => { setMobileOpen(false); handleSignOut(); }}>
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" size="sm" className="flex-1" asChild>
                  <Link to="/register" onClick={() => setMobileOpen(false)}>Register</Link>
                </Button>
                <Button size="sm" className="flex-1" asChild>
                  <Link to="/login" onClick={() => setMobileOpen(false)}>Login</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
