"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import {
  WOMENS_DESIGNER_BLOUSES,
  WOMENS_CHURIDAR_SALWAR,
  WOMENS_KURTIS,
  WOMENS_TRADITIONAL_WEAR,
  type GarmentItem,
  type WomenFilterCategory,
} from "@/data/catalogue";
import { GarmentCard } from "./GarmentCard";
import { EnquiryModal } from "./EnquiryModal";
import { cn } from "@/lib/utils";

type FilterValue = "all" | WomenFilterCategory;

const FILTER_TABS: Array<{ value: FilterValue; label: string }> = [
  { value: "all", label: "All" },
  { value: "blouses", label: "Designer Blouses" },
  { value: "churidar", label: "Churidar & Salwar" },
  { value: "kurtis", label: "Kurtis" },
  { value: "pavadai", label: "Pavadai Dhavani / Half Saree" },
  { value: "frocks", label: "Long Frocks" },
  { value: "lehenga", label: "Lehenga Choli" },
];

export function WomenCollectionClient() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("category");
  const validInitial: FilterValue =
    initialCat && FILTER_TABS.some((t) => t.value === initialCat)
      ? (initialCat as FilterValue)
      : "all";

  const [activeFilter, setActiveFilter] = React.useState<FilterValue>(validInitial);
  const [enquiryGarment, setEnquiryGarment] = React.useState<string>("");
  const [modalOpen, setModalOpen] = React.useState(false);

  function handleEnquire(item: GarmentItem) {
    setEnquiryGarment(item.name);
    setModalOpen(true);
  }

  const showBlouses = activeFilter === "all" || activeFilter === "blouses";
  const showChuridar = activeFilter === "all" || activeFilter === "churidar";
  const showKurtis = activeFilter === "all" || activeFilter === "kurtis";
  const traditionalFiltered = WOMENS_TRADITIONAL_WEAR.filter(
    (item) => activeFilter === "all" || item.womenCategory === activeFilter
  );

  return (
    <>
      <section className="max-w-7xl mx-auto px-6 pt-12 pb-8 md:pt-16 md:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-light-sand pb-10">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-soft-beige border border-light-sand">
              <span className="font-label-sm text-label-sm text-secondary">
                Bespoke South Indian Atelier
              </span>
            </div>
            <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-deep-brown">
              Women&apos;s Collection
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
              Heirloom silhouettes tailored to your exact measurements. From intricate maggam-work bridal blouses to flowing Kanjivaram-inspired half sarees, churidars, and contemporary kurtis.
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <div className="bg-cream-surface border border-light-sand rounded-lg p-4 max-w-xs w-full">
              <p className="font-caption text-caption text-warm-grey uppercase tracking-wider">
                Custom Tailoring
              </p>
              <p className="font-body-md text-body-md text-deep-brown mt-1">
                Made-to-measure patterns with personal fabric and embroidery consultation.
              </p>
            </div>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div
          role="tablist"
          aria-label="Collection Categories"
          className="pt-8 flex flex-wrap items-center gap-2.5"
        >
          {FILTER_TABS.map((tab) => {
            const active = activeFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveFilter(tab.value)}
                className={cn(
                  "px-4 py-2 rounded-lg font-label-lg text-label-lg border transition-all duration-200",
                  active
                    ? "bg-primary-container text-cream-surface border-primary-container"
                    : "bg-cream-surface text-deep-brown border-light-sand hover:border-secondary"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {showBlouses && (
        <section className="max-w-7xl mx-auto px-6 py-8" id="section-blouses">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-deep-brown">
                Designer Blouses
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant mt-1">
                Hand-embroidered bridal masterpieces and tailored everyday silk silhouettes.
              </p>
            </div>
            <span className="font-label-sm text-label-sm text-warm-grey">
              13 Bespoke Styles
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {WOMENS_DESIGNER_BLOUSES.map((item) => (
              <GarmentCard key={item.id} item={item} onEnquire={handleEnquire} />
            ))}
          </div>
        </section>
      )}

      {showChuridar && (
        <section
          className="max-w-7xl mx-auto px-6 py-12 border-t border-light-sand"
          id="section-churidar"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-deep-brown">
                Churidar &amp; Salwar
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant mt-1">
                Custom-fitted Anarkali, straight-cut, A-line, Punjabi, and festive salwar sets.
              </p>
            </div>
            <span className="font-label-sm text-label-sm text-warm-grey">
              6 Styles
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {WOMENS_CHURIDAR_SALWAR.map((item) => (
              <GarmentCard key={item.id} item={item} onEnquire={handleEnquire} />
            ))}
          </div>
        </section>
      )}

      {showKurtis && (
        <section
          className="max-w-7xl mx-auto px-6 py-12 border-t border-light-sand"
          id="section-kurtis"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-deep-brown">
                Kurtis
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant mt-1">
                Effortless straight-cut, A-line, flared, long, embroidered, and breathable cotton kurtis.
              </p>
            </div>
            <span className="font-label-sm text-label-sm text-warm-grey">
              6 Styles
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {WOMENS_KURTIS.map((item) => (
              <GarmentCard key={item.id} item={item} onEnquire={handleEnquire} />
            ))}
          </div>
        </section>
      )}

      {traditionalFiltered.length > 0 && (
        <section
          className="max-w-7xl mx-auto px-6 py-12 border-t border-light-sand"
          id="section-traditional"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-deep-brown">
                Traditional &amp; Occasion Wear
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant mt-1">
                Graceful celebratory South Indian silhouettes crafted in silk and brocade.
              </p>
            </div>
            <span className="font-label-sm text-label-sm text-warm-grey">
              {traditionalFiltered.length} Styles
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {traditionalFiltered.map((item) => (
              <GarmentCard key={item.id} item={item} onEnquire={handleEnquire} />
            ))}
          </div>
        </section>
      )}

      <EnquiryModal
        open={modalOpen}
        garmentName={enquiryGarment}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}
