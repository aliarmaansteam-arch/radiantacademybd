import { NavLink, Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  LayoutDashboard, FileText, Link2, Globe, Settings, Image, MessageSquare,
  Users, GraduationCap, UserCheck, Mail, BookOpen, Award, Calendar, ClipboardCheck,
  Bell, Receipt, DollarSign, Package, HelpCircle, MessageCircle, Menu, X, LogOut,
  ChevronDown
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";

type NavGroup = {
  label: string;
  items: { label: string; path: string; icon: React.ComponentType<{ className?: string }> }[];
};

const adminNavGroups: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard", path: "/admin", icon: LayoutDashboard },
    ],
  },
  {
    label: "Content",
    items: [
      { label: "Landing Sections", path: "/admin/landing", icon: FileText },
      { label: "Nav Links", path: "/admin/nav-links", icon: Link2 },
      { label: "Footer", path: "/admin/footer", icon: Globe },
      { label: "Social Links", path: "/admin/social-links", icon: Globe },
      { label: "Site Settings", path: "/admin/site-settings", icon: Settings },
      { label: "Floating Images", path: "/admin/floating-images", icon: Image },
      { label: "Static Pages", path: "/admin/static-pages", icon: FileText },
      { label: "Messages", path: "/admin/messages", icon: MessageSquare },
    ],
  },
  {
    label: "People",
    items: [
      { label: "Students", path: "/admin/students", icon: Users },
      { label: "Teachers", path: "/admin/teachers", icon: GraduationCap },
      { label: "User Roles", path: "/admin/user-roles", icon: UserCheck },
      { label: "Invitations", path: "/admin/invitations", icon: Mail },
    ],
  },
  {
    label: "Academic",
    items: [
      { label: "Courses", path: "/admin/courses", icon: BookOpen },
      { label: "Results", path: "/admin/results", icon: Award },
      { label: "Timetable", path: "/admin/timetable", icon: Calendar },
      { label: "Attendance", path: "/admin/attendance", icon: ClipboardCheck },
      { label: "Notices", path: "/admin/notices", icon: Bell },
    ],
  },
  {
    label: "Finance",
    items: [
      { label: "Fees", path: "/admin/fees", icon: Receipt },
      { label: "Expenses", path: "/admin/expenses", icon: DollarSign },
      { label: "Inventory", path: "/admin/inventory", icon: Package },
    ],
  },
  {
    label: "Advanced",
    items: [
      { label: "CRM / Enquiries", path: "/admin/crm", icon: HelpCircle },
      { label: "Communication", path: "/admin/communication", icon: MessageCircle },
    ],
  },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set(["Overview", "Content"]));
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  const toggleGroup = (label: string) => {
    setExpandedGroups(prev => {
      const next = new Set(prev);
      next.has(label) ? next.delete(label) : next.add(label);
      return next;
    });
  };

  return (
    <div className="min-h-screen flex bg-background">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-foreground/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-card border-r border-border flex flex-col transition-transform lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="p-4 border-b border-border flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            <span className="font-display text-lg font-bold">Admin</span>
          </Link>
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(false)}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {adminNavGroups.map(group => (
            <div key={group.label}>
              <button
                onClick={() => toggleGroup(group.label)}
                className="flex items-center justify-between w-full px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground"
              >
                {group.label}
                <ChevronDown className={`h-3 w-3 transition-transform ${expandedGroups.has(group.label) ? "" : "-rotate-90"}`} />
              </button>
              {expandedGroups.has(group.label) && (
                <div className="space-y-0.5 mb-2">
                  {group.items.map(item => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === "/admin"}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                          isActive ? "bg-primary text-primary-foreground font-medium" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        }`
                      }
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 glass-nav h-14 flex items-center justify-between px-4">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(true)}>
            <Menu className="h-5 w-5" />
          </Button>
          <div className="text-sm font-medium">Admin Panel</div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="ghost" size="icon" asChild>
              <Link to="/"><LogOut className="h-4 w-4" /></Link>
            </Button>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
