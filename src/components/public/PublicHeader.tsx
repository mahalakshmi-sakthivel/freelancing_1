"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { PUBLIC_NAV_LINKS } from "@/config/boutique";
import { cn } from "@/lib/utils";

export function PublicHeader() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  React.useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  return (
    <>
      <header className="bg-surface/95 backdrop-blur-md sticky top-0 z-40 w-full border-b border-light-sand">
        <div className="flex justify-between items-center w-full max-w-[1380px] mx-auto px-5 sm:px-6 py-3.5 gap-3">
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="relative h-9 w-9 rounded-full overflow-hidden border border-light-sand bg-cream-surface shrink-0">
              <Image
                src="/images/brand/logo.png"
                alt="Mithila Designers Logo"
                fill
                sizes="36px"
                className="object-cover"
                priority
              />
            </div>
            <span className="font-headline-sm sm:font-headline-md text-headline-sm sm:text-headline-md text-deep-brown tracking-tight font-bold">
              Mithila Designers
            </span>
          </Link>

          <nav aria-label="Primary Navigation" className="hidden xl:flex items-center gap-3.5 2xl:gap-5">
            {PUBLIC_NAV_LINKS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "font-label-sm 2xl:font-label-lg text-label-sm 2xl:text-label-lg whitespace-nowrap transition-colors duration-200",
                    isActive
                      ? "text-primary border-b-2 border-primary pb-1 font-medium"
                      : "text-on-surface-variant hover:text-secondary"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/contact"
              className="hidden sm:inline-flex items-center justify-center bg-primary-container text-cream-surface font-label-lg text-label-lg px-5 py-2.5 rounded-lg hover:bg-primary transition-colors duration-200 active:scale-[0.98]"
            >
              Book an Appointment
            </Link>
            <button
              type="button"
              aria-label={drawerOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={drawerOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setDrawerOpen((prev) => !prev)}
              className="xl:hidden p-2 rounded-lg text-deep-brown hover:bg-soft-beige transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {drawerOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className="fixed inset-0 z-50 xl:hidden"
        >
          <div
            className="fixed inset-0 bg-deep-brown/40 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <nav className="fixed top-0 right-0 h-full w-72 max-w-[85vw] bg-cream-surface border-l border-light-sand flex flex-col justify-between p-6 z-10 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-light-sand">
                <span className="font-headline-sm text-headline-sm text-deep-brown font-bold">
                  Mithila Designers
                </span>
                <button
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={() => setDrawerOpen(false)}
                  className="p-2 rounded-lg text-deep-brown hover:bg-soft-beige transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ul className="mt-6 flex flex-col gap-3.5">
                {PUBLIC_NAV_LINKS.map((item) => {
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "block font-label-lg text-label-lg py-1.5 transition-colors",
                          isActive
                            ? "text-primary font-semibold border-l-2 border-primary pl-3"
                            : "text-on-surface-variant hover:text-secondary"
                        )}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="pt-6 border-t border-light-sand">
              <Link
                href="/contact"
                className="block w-full text-center bg-primary-container text-cream-surface font-label-lg text-label-lg py-3 px-5 rounded-lg hover:bg-primary transition-colors"
              >
                Book an Appointment
              </Link>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
