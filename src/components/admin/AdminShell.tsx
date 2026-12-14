"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Search,
  ShoppingBag,
  Ruler,
  IndianRupee,
  RotateCcw,
  History,
  DatabaseBackup,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { ADMIN_NAV_LINKS } from "@/config/boutique";
import { cn } from "@/lib/utils";

const iconMap = {
  LayoutDashboard,
  Users,
  Search,
  ShoppingBag,
  Ruler,
  IndianRupee,
  RotateCcw,
  History,
  DatabaseBackup,
  Settings,
} as const;

export function AdminShell({
  ownerEmail,
  children,
}: {
  ownerEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [quickSearch, setQuickSearch] = React.useState("");
  const [loggingOut, setLoggingOut] = React.useState(false);

  React.useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  }

  function handleQuickSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = quickSearch.trim();
    router.push(q ? `/admin/search?q=${encodeURIComponent(q)}` : "/admin/search");
  }

  return (
    <div className="min-h-screen bg-surface text-deep-brown font-sans">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-deep-brown/30 backdrop-blur-xs z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Dashboard Sidebar"
        className={cn(
          "bg-cream-surface fixed left-0 top-0 h-screen w-64 z-40 border-r border-light-sand transition-transform duration-200 ease-out",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex flex-col justify-between h-full py-6 px-4 overflow-y-auto">
          <div className="space-y-6">
            <div className="flex items-center justify-between px-2 pb-5 border-b border-light-sand">
              <Link href="/admin/dashboard" className="flex items-center gap-3 min-w-0">
                <div className="relative w-9 h-9 rounded-lg overflow-hidden border border-light-sand bg-surface shrink-0">
                  <Image
                    src="/images/brand/logo.png"
                    alt="Mithila Designers Logo"
                    fill
                    sizes="36px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-headline-sm text-headline-sm text-deep-brown truncate leading-tight">
                    Mithila Designers
                  </p>
                  <p className="font-caption text-caption text-warm-grey">
                    Owner Dashboard
                  </p>
                </div>
              </Link>
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden p-1.5 rounded text-on-surface-variant hover:text-deep-brown hover:bg-soft-beige"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Dashboard Navigation" className="space-y-1">
              {ADMIN_NAV_LINKS.map((item) => {
                const Icon = iconMap[item.icon];
                const active =
                  pathname === item.href ||
                  (item.href !== "/admin/dashboard" && pathname.startsWith(item.href));

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 py-2.5 pr-3 pl-3 rounded font-label-lg text-label-lg transition-colors duration-150",
                      active
                        ? "text-primary font-semibold border-l-2 border-primary bg-soft-beige/60 rounded-r"
                        : "text-on-surface-variant hover:bg-soft-beige hover:text-deep-brown"
                    )}
                  >
                    <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="px-3 pt-4 border-t border-light-sand space-y-1">
            <p className="font-caption text-caption text-deep-brown truncate font-medium">
              {ownerEmail}
            </p>
            <p className="font-caption text-caption text-warm-grey">
              Single Owner Access
            </p>
          </div>
        </div>
      </aside>

      <div className="lg:pl-64 min-h-screen flex flex-col">
        <header className="bg-surface/95 backdrop-blur-md sticky top-0 z-20 border-b border-light-sand">
          <div className="flex justify-between items-center w-full px-4 sm:px-6 py-3 gap-4">
            <div className="flex items-center gap-3 flex-1 max-w-xl">
              <button
                type="button"
                aria-label="Open navigation"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-light-sand bg-cream-surface text-deep-brown hover:bg-soft-beige"
              >
                <Menu className="h-5 w-5" />
              </button>
              <form onSubmit={handleQuickSearch} className="relative flex-1">
                <Search
                  className="h-4 w-4 text-warm-grey absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  placeholder="Search customers, phone, order IDs, or garments..."
                  aria-label="Global dashboard search"
                  className="w-full pl-9 pr-4 py-2 bg-cream-surface border border-light-sand rounded-lg font-body-md text-body-md text-deep-brown placeholder:text-warm-grey focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </form>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span className="hidden md:inline-block font-title-md text-title-md text-deep-brown">
                Owner Workspace
              </span>
              <div className="h-5 w-px bg-light-sand hidden md:block" />
              <Link
                href="/"
                className="hidden sm:inline-flex text-label-sm font-label-sm text-on-surface-variant hover:text-primary px-2.5 py-1.5 rounded-lg hover:bg-soft-beige transition-colors"
              >
                Public Site
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                title="Sign out"
                aria-label="Sign out"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-on-surface-variant hover:bg-soft-beige hover:text-deep-brown rounded-lg transition-colors font-label-lg text-label-lg disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
