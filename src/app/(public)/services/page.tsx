import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Info } from "lucide-react";
import { SERVICES_CATALOG, STUDIO_SUPPORTING_VISUALS } from "@/data/catalogue";
import { OfferBanner } from "@/components/public/OfferBanner";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Tailoring services at Mithila Designers—bridal and designer blouse stitching, churidar, kurtis, girls' wear, saree pre-pleating, and fall edging.",
};

export default function ServicesPage() {
  return (
    <>
      <section className="bg-soft-beige/50 border-b border-light-sand py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-6 space-y-4">
          <p className="font-label-sm text-label-sm text-secondary uppercase tracking-wider">
            Bespoke Tailoring Atelier
          </p>
          <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-deep-brown">
            Tailoring &amp; Saree Services
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
            From bridal blouse construction to saree pre-pleating and fall edging. Please contact the boutique to confirm current service availability and appointment slots.
          </p>
        </div>
      </section>

      <OfferBanner />

      <section className="max-w-7xl mx-auto px-6 py-12 space-y-8">
        <div className="bg-surface-container-low border border-light-sand rounded-xl p-4 flex items-start gap-3">
          <Info className="h-5 w-5 text-secondary shrink-0 mt-0.5" aria-hidden="true" />
          <p className="font-body-md text-body-md text-on-surface-variant">
            <strong className="text-deep-brown font-medium">Service Confirmation Notice:</strong>{" "}
            The categories below reflect our planned service catalogue. Pricing, turnaround schedules, and live availability are confirmed directly by the boutique owner upon enquiry.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES_CATALOG.map((service) => (
            <article
              key={service.id}
              className="bg-cream-surface border border-light-sand rounded-xl overflow-hidden flex flex-col hover:border-secondary transition-colors"
            >
              <div className="relative aspect-[4/3] bg-soft-beige">
                <Image
                  src={service.imageSrc}
                  alt={service.imageAlt}
                  fill
                  sizes="(max-width: 768px) 92vw, (max-width: 1024px) 46vw, 31vw"
                  className="object-cover object-top"
                />
                {service.badge && (
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-tertiary-fixed text-deep-brown font-label-sm text-label-sm border border-light-sand/80">
                    {service.badge}
                  </span>
                )}
              </div>
              <div className="p-6 flex flex-col flex-1 justify-between gap-4">
                <div>
                  <h2 className="font-headline-sm text-headline-sm text-deep-brown">
                    {service.name}
                  </h2>
                  <p className="font-body-md text-body-md text-on-surface-variant mt-2">
                    {service.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-light-sand flex items-center justify-between gap-2">
                  <span className="font-caption text-caption text-warm-grey">
                    {service.isConfirmedByOwner
                      ? "Confirmed Offering"
                      : "[Draft — Confirm Availability]"}
                  </span>
                  <Link
                    href={`/contact?service=${encodeURIComponent(service.name)}`}
                    className="inline-flex items-center gap-1 font-label-lg text-label-lg text-primary hover:text-secondary transition-colors"
                  >
                    <span>Enquire</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 pb-16">
        <div className="border-t border-light-sand pt-12">
          <h2 className="font-headline-md text-headline-md text-deep-brown mb-6">
            Saree Finishing &amp; Atelier Craft Visuals
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {STUDIO_SUPPORTING_VISUALS.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="bg-cream-surface border border-light-sand rounded-xl overflow-hidden"
              >
                <div className="relative aspect-[4/3] bg-soft-beige">
                  <Image
                    src={item.imageSrc}
                    alt={item.imageAlt}
                    fill
                    sizes="(max-width: 768px) 92vw, 31vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-4">
                  <p className="font-title-md text-title-md text-deep-brown">
                    {item.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
