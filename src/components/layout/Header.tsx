import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { navLinks, siteSettings } from "@/lib/mock-data";
import logo from "@/assets/logo.png";

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  return (
    <header className="glass-nav sticky top-0 z-50">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link to="/" className="flex items-center gap-2">
          <img src={logo} alt="Logo" className="h-9 w-9" />
          <span className="font-display text-xl font-bold text-foreground">
            {siteSettings.site_name}
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.filter(l => l.is_visible).map(link => (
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

        {/* Mobile Toggle */}
        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <Button variant="ghost" size="icon" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="md:hidden animate-slide-down border-t border-border bg-background px-4 pb-4">
          <nav className="flex flex-col gap-1 pt-2">
            {navLinks.filter(l => l.is_visible).map(link => (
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
