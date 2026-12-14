import Link from "next/link";
import { Tag, Calendar } from "lucide-react";
import { DEFAULT_BOUTIQUE_CONFIG } from "@/config/boutique";

export function OfferBanner({
  variant = "dark",
  ctaLabel = "Enquire Now",
  ctaHref = "/contact?service=Bridal%20Blouse",
}: {
  variant?: "dark" | "light";
  ctaLabel?: string;
  ctaHref?: string;
}) {
  if (variant === "light") {
    return (
      <section className="py-6 bg-soft-beige border-y border-light-sand">
        <div className="max-w-7xl mx-auto px-6">
          <div className="bg-cream-surface border border-light-sand rounded-xl p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-lg bg-tertiary-fixed flex items-center justify-center shrink-0 text-deep-brown">
                <Tag className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <span className="inline-block px-2.5 py-0.5 rounded-lg bg-secondary-container text-deep-brown font-label-sm text-label-sm">
                  Bridal Studio Offer
                </span>
                <p className="font-headline-sm text-headline-sm text-deep-brown">
                  {DEFAULT_BOUTIQUE_CONFIG.exactOfferText}
                </p>
              </div>
            </div>
            <Link
              href={ctaHref}
              className="shrink-0 inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary-container text-cream-surface font-label-lg text-label-lg hover:bg-primary transition-colors duration-200"
            >
              <span>{ctaLabel}</span>
              <Calendar className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-primary-container text-cream-surface border-y border-secondary/40">
      <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-center md:text-left">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-tertiary-fixed text-deep-brown shrink-0">
            <Tag className="h-4 w-4" aria-hidden="true" />
          </span>
          <p className="font-body-lg text-body-lg text-tertiary-fixed font-medium">
            {DEFAULT_BOUTIQUE_CONFIG.exactOfferText}
          </p>
        </div>
        <Link
          href={ctaHref}
          className="bg-secondary text-on-secondary font-label-lg text-label-lg px-5 py-2.5 rounded-lg hover:bg-on-secondary-container transition-colors duration-200 shrink-0"
        >
          {ctaLabel}
        </Link>
      </div>
    </section>
  );
}
