import { useState, useRef, useCallback, useEffect, useId } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

interface NavItem {
  id: string;
  label: string;
  label_bn?: string | null;
  path: string;
  sort_order: number;
  is_visible: boolean;
  parent_id?: string | null;
  children?: NavItem[];
}

/* ── helpers ─────────────────────────────────────── */

function buildTree(flat: NavItem[]): NavItem[] {
  const map = new Map<string, NavItem>();
  const roots: NavItem[] = [];
  flat.forEach((n) => map.set(n.id, { ...n, children: [] }));
  flat.forEach((n) => {
    const node = map.get(n.id)!;
    if (n.parent_id && map.has(n.parent_id)) {
      map.get(n.parent_id)!.children!.push(node);
    } else {
      roots.push(node);
    }
  });
  const sort = (a: NavItem, b: NavItem) => a.sort_order - b.sort_order;
  roots.sort(sort);
  const sortChildren = (items: NavItem[]) => {
    items.forEach((i) => {
      if (i.children?.length) {
        i.children.sort(sort);
        sortChildren(i.children);
      }
    });
  };
  sortChildren(roots);
  return roots;
}

/* ── Desktop dropdown (hover + click toggle) ─────── */

function DesktopDropdown({ item, t, pathname }: { item: NavItem; t: (en?: string | null, bn?: string | null) => string; pathname: string }) {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>();
  const containerRef = useRef<HTMLDivElement>(null);
  const menuId = `menu-${item.id}`;

  const enter = useCallback(() => {
    clearTimeout(closeTimer.current);
    setOpen(true);
  }, []);

  const leave = useCallback(() => {
    closeTimer.current = setTimeout(() => setOpen(false), 150);
  }, []);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  // Click-outside handler
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("touchstart", handler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("touchstart", handler);
    };
  }, [open]);

  const hasChildren = item.children && item.children.length > 0;

  if (!hasChildren) {
    return (
      <Link
        to={item.path}
        className={cn("nav-pill whitespace-nowrap", pathname === item.path && "nav-pill-active")}
      >
        {t(item.label, item.label_bn)}
      </Link>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative"
      onMouseEnter={enter}
      onMouseLeave={leave}
    >
      <button
        className={cn(
          "nav-pill whitespace-nowrap inline-flex items-center gap-1",
          pathname === item.path && "nav-pill-active"
        )}
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls={menuId}
        onClick={(e) => {
          e.preventDefault();
          setOpen((p) => !p);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen((p) => !p); }
          if (e.key === "Escape") setOpen(false);
          if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); }
        }}
      >
        {t(item.label, item.label_bn)}
        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform duration-200", open && "rotate-180")} aria-hidden />
      </button>

      {open && (
        <div
          id={menuId}
          className="absolute left-0 top-full pt-1 z-50 min-w-[200px] animate-in fade-in-0 zoom-in-95 duration-150"
          role="menu"
          aria-label={item.label}
        >
          <div className="rounded-lg border bg-popover p-1 shadow-lg">
            {/* Direct link to parent page */}
            <Link
              to={item.path}
              role="menuitem"
              className={cn(
                "flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground",
                pathname === item.path && "bg-accent/50"
              )}
              onClick={() => setOpen(false)}
            >
              {t(item.label, item.label_bn)}
            </Link>
            <div className="my-1 h-px bg-border" />
            {item.children!.map((child) => (
              <DesktopSubItem key={child.id} item={child} t={t} pathname={pathname} onClose={() => setOpen(false)} depth={1} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function DesktopSubItem({ item, t, pathname, onClose, depth }: { item: NavItem; t: any; pathname: string; onClose: () => void; depth: number }) {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>();
  const hasChildren = item.children && item.children.length > 0;
  const subMenuId = `submenu-${item.id}`;

  const enter = () => { clearTimeout(closeTimer.current); setOpen(true); };
  const leave = () => { closeTimer.current = setTimeout(() => setOpen(false), 150); };

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  if (!hasChildren) {
    return (
      <Link
        to={item.path}
        role="menuitem"
        className={cn(
          "flex items-center rounded-md px-3 py-2 text-sm transition-colors hover:bg-accent hover:text-accent-foreground",
          pathname === item.path && "bg-accent/50 font-medium"
        )}
        onClick={onClose}
      >
        {t(item.label, item.label_bn)}
      </Link>
    );
  }

  return (
    <div className="relative" onMouseEnter={enter} onMouseLeave={leave}>
      <button
        className="flex w-full items-center justify-between rounded-md px-3 py-2 text-sm transition-colors hover:bg-accent hover:text-accent-foreground"
        role="menuitem"
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls={subMenuId}
        onClick={(e) => { e.preventDefault(); setOpen((p) => !p); }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen((p) => !p); }
          if (e.key === "Escape") { setOpen(false); }
          if (e.key === "ArrowRight") { e.preventDefault(); setOpen(true); }
          if (e.key === "ArrowLeft") { e.preventDefault(); setOpen(false); }
        }}
      >
        {t(item.label, item.label_bn)}
        <ChevronRight className="h-3.5 w-3.5" aria-hidden />
      </button>
      {open && (
        <div
          id={subMenuId}
          className="absolute left-full top-0 ml-1 z-50 min-w-[180px] animate-in fade-in-0 slide-in-from-left-2 duration-150"
          role="menu"
        >
          <div className="rounded-lg border bg-popover p-1 shadow-lg">
            {item.children!.map((child) => (
              <DesktopSubItem key={child.id} item={child} t={t} pathname={pathname} onClose={onClose} depth={depth + 1} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Mobile panel (tap toggle) ───────────────────── */

function MobileMenuItem({ item, t, pathname, onNavigate }: { item: NavItem; t: any; pathname: string; onNavigate: () => void }) {
  const [open, setOpen] = useState(false);
  const hasChildren = item.children && item.children.length > 0;
  const panelId = `mobile-panel-${item.id}`;

  if (!hasChildren) {
    return (
      <Link
        to={item.path}
        className={cn("nav-pill block", pathname === item.path && "nav-pill-active")}
        onClick={onNavigate}
      >
        {t(item.label, item.label_bn)}
      </Link>
    );
  }

  return (
    <div>
      <button
        className={cn("nav-pill w-full flex items-center justify-between", pathname === item.path && "nav-pill-active")}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((p) => !p)}
      >
        <span>{t(item.label, item.label_bn)}</span>
        <ChevronDown className={cn("h-4 w-4 transition-transform duration-200", open && "rotate-180")} aria-hidden />
      </button>
      {open && (
        <div
          id={panelId}
          role="group"
          aria-label={`${item.label} subcategories`}
          className="ml-4 mt-1 space-y-1 border-l-2 border-border pl-3 animate-in slide-in-from-top-2 duration-150"
        >
          <Link
            to={item.path}
            className={cn("nav-pill block text-sm", pathname === item.path && "nav-pill-active")}
            onClick={onNavigate}
          >
            {t(item.label, item.label_bn)} — Overview
          </Link>
          {item.children!.map((child) => (
            <MobileMenuItem key={child.id} item={child} t={t} pathname={pathname} onNavigate={onNavigate} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Exports ─────────────────────────────────────── */

export function DesktopCategoryNav({ links }: { links: NavItem[] }) {
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const tree = buildTree(links);

  return (
    <nav className="hidden md:flex items-center gap-1" role="menubar">
      {tree.map((item) => (
        <DesktopDropdown key={item.id} item={item} t={t} pathname={pathname} />
      ))}
    </nav>
  );
}

export function MobileCategoryNav({ links, onNavigate }: { links: NavItem[]; onNavigate: () => void }) {
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const tree = buildTree(links);

  return (
    <nav className="flex flex-col gap-1 pt-2" role="menu">
      {tree.map((item) => (
        <MobileMenuItem key={item.id} item={item} t={t} pathname={pathname} onNavigate={onNavigate} />
      ))}
    </nav>
  );
}

export { buildTree };
export type { NavItem };
