import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles, ArrowDown, Calendar } from "lucide-react";
import { GIRLS_COLLECTION_ITEMS } from "@/data/catalogue";
import { GarmentCard } from "@/components/public/GarmentCard";

export const metadata: Metadata = {
  title: "Girls' Collection",
  description:
    "Bespoke South Indian girls' tailoring—pattu pavadai, girls' half sarees, designer girls' frocks, and festive lehengas.",
};

export default function GirlsCollectionPage() {
  return (
    <>
      <section className="relative bg-soft-beige/60 border-b border-light-sand">
        <div className="max-w-7xl mx-auto px-6 py-14 md:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 bg-tertiary-fixed text-deep-brown font-label-sm text-label-sm px-3 py-1 rounded-lg mb-5">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Girls&apos; Bespoke Boutique (Girls Only)</span>
            </span>
            <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-deep-brown mb-5">
              Heirloom Silks &amp; Joyful Silhouettes for Young Girls
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mb-8">
              Exclusively crafted for girls—celebrating South Indian handloom heritage with pure Kanchipuram silks, delicate zari borders, and breathable, comfortable tailoring made for every festive milestone.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#girls-grid"
                className="inline-flex items-center gap-2 bg-primary-container text-cream-surface font-label-lg text-label-lg px-6 py-3 rounded-lg hover:bg-primary transition-colors"
              >
                <span>Explore Girls&apos; Collection</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href="/collections/kids"
                className="inline-flex items-center gap-2 bg-cream-surface border border-light-sand text-deep-brown font-label-lg text-label-lg px-6 py-3 rounded-lg hover:border-secondary transition-colors"
              >
                <span>View Kids&apos; Wear (Girls Only)</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-16 md:py-20" id="girls-grid">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="font-label-sm text-label-sm text-secondary mb-2 uppercase tracking-wider">
              Teens &amp; Young Girls
            </p>
            <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-deep-brown">
              Girls&apos; Collection
            </h2>
          </div>
          <p className="font-body-md text-body-md text-warm-grey max-w-md">
            Custom-fitted traditional and contemporary ensembles tailored with soft linings, adjustable seam margins, and authentic South Indian craftsmanship.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {GIRLS_COLLECTION_ITEMS.map((item) => (
            <GarmentCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 pb-20">
        <div className="bg-cream-surface border border-light-sand rounded-xl p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <span className="font-label-sm text-label-sm text-secondary mb-2 block uppercase tracking-wider">
              Bespoke Mother &amp; Daughter Fittings
            </span>
            <h2 className="font-headline-md text-headline-md text-deep-brown mb-3">
              Tailored to Grow With Her
            </h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant">
              Every girls&apos; garment at Mithila Designers includes generous seam allowances, ultra-soft cotton linings, and personalized measurements for a comfortable, heirloom-worthy fit.
            </p>
          </div>
          <Link
            href="/contact?service=Girls%27%20Wear"
            className="inline-flex items-center justify-center gap-2 bg-primary-container text-cream-surface font-label-lg text-label-lg px-6 py-3 rounded-lg hover:bg-primary transition-colors shrink-0"
          >
            <Calendar className="h-4 w-4" aria-hidden="true" />
            <span>Book an Appointment</span>
          </Link>
        </div>
      </section>
    </>
  );
}
