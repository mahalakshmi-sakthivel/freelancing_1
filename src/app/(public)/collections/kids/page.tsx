import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles, Calendar } from "lucide-react";
import { KIDS_GIRLS_ONLY_ITEMS } from "@/data/catalogue";
import { GarmentCard } from "@/components/public/GarmentCard";

export const metadata: Metadata = {
  title: "Kids' Collection (Girls Only)",
  description:
    "Female children's wear only—gentle silk kids' pavadai, baby frocks, kids' Anarkalis, and girls' ethnic wear at Mithila Designers.",
};

export default function KidsCollectionPage() {
  return (
    <>
      <section className="relative bg-soft-beige/60 border-b border-light-sand">
        <div className="max-w-7xl mx-auto px-6 py-14 md:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 bg-tertiary-fixed text-deep-brown font-label-sm text-label-sm px-3 py-1 rounded-lg mb-5">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Female Children&apos;s Wear Only</span>
            </span>
            <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-deep-brown mb-5">
              Kids&apos; Collection (Girls Only)
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mb-8">
              Gentle on delicate skin—crafted exclusively for baby girls and young daughters with breathable mulmul cotton linings, soft seams, and joyful festive silk hues.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/contact?service=Kids%27%20Girls%27%20Wear"
                className="inline-flex items-center gap-2 bg-primary-container text-cream-surface font-label-lg text-label-lg px-6 py-3 rounded-lg hover:bg-primary transition-colors"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                <span>Book a Fitting</span>
              </Link>
              <Link
                href="/collections/girls"
                className="inline-flex items-center gap-2 bg-cream-surface border border-light-sand text-deep-brown font-label-lg text-label-lg px-6 py-3 rounded-lg hover:border-secondary transition-colors"
              >
                <span>View Girls&apos; Collection</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-16 md:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="font-label-sm text-label-sm text-secondary mb-2 uppercase tracking-wider">
              Exclusively Girls&apos; Ethnic Wear
            </p>
            <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-deep-brown">
              Festive Pavadai, Baby Frocks &amp; Anarkalis
            </h2>
          </div>
          <p className="font-body-md text-body-md text-warm-grey max-w-md">
            Thoughtfully finished with soft waistbands, concealed zippers, and generous growth margins.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {KIDS_GIRLS_ONLY_ITEMS.map((item) => (
            <GarmentCard key={item.id} item={item} />
          ))}
        </div>
      </section>
    </>
  );
}
