import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles, CheckCircle2, Flame } from "lucide-react";
import { BRIDAL_STUDIO_ITEMS } from "@/data/catalogue";
import { OfferBanner } from "@/components/public/OfferBanner";

export const metadata: Metadata = {
  title: "Bridal Studio",
  description:
    "Bespoke South Indian bridal blouses, maggam work, aari embroidery, zari detailing, and saree pre-pleating at Mithila Designers.",
};

export default function BridalStudioPage() {
  return (
    <>
      {/* Bridal Hero */}
      <section className="bg-surface pt-10 pb-16 md:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-tertiary-fixed text-deep-brown font-label-sm text-label-sm">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>South Indian Bridal Couture</span>
              </div>
              <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-deep-brown">
                Bridal Studio — Bespoke Trousseau &amp; Blouse Craftsmanship
              </h1>
              <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
                Every bridal blouse at Mithila Designers is drafted from scratch to your exact posture and silhouette, uniting heritage maggam, aari, and zari handwork with effortless comfort for your wedding ceremonies.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/contact?service=Bridal%20Blouse"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary-container text-cream-surface font-label-lg text-label-lg hover:bg-primary transition-colors"
                >
                  <span>Book Bridal Consultation</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="#craftsmanship-details"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-cream-surface border border-light-sand text-deep-brown font-label-lg text-label-lg hover:border-secondary transition-colors"
                >
                  <span>Explore Craftsmanship</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-xl overflow-hidden bg-cream-surface border border-light-sand p-3">
                <div className="relative aspect-[3/4] rounded-lg overflow-hidden bg-soft-beige">
                  <Image
                    src="/images/garments/womens-bridal-blouse.png"
                    alt="Ornate South Indian bridal maggam-work blouse with intricate gold zari, zardosi, and pearl hand-embroidery"
                    fill
                    priority
                    sizes="(max-width: 1024px) 92vw, 440px"
                    className="object-cover object-top"
                  />
                </div>
                <div className="pt-3 pb-1 px-2 flex items-center justify-between">
                  <span className="font-label-sm text-label-sm text-warm-grey">
                    Handcrafted Maggam &amp; Zardosi
                  </span>
                  <span className="font-label-sm text-label-sm text-secondary">
                    Bespoke Bridal Fit
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Prominent Exact Offer Banner */}
      <OfferBanner
        variant="light"
        ctaLabel="Book Bridal Consultation"
        ctaHref="/contact?service=Bridal%20Blouse"
      />

      {/* Anatomy of a Bespoke Bridal Blouse */}
      <section className="py-16 md:py-24 bg-surface" id="craftsmanship-details">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="max-w-2xl space-y-3">
            <span className="font-label-sm text-label-sm text-secondary uppercase tracking-wider">
              Artisanal Detailing
            </span>
            <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-deep-brown">
              Anatomy of a Bespoke Bridal Blouse
            </h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant">
              From structural front-neck balance to intricate hand-embroidered motifs, every angle is tailored to complement your bridal saree and heirloom jewellery.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {BRIDAL_STUDIO_ITEMS.map((item) => (
              <article
                key={item.id}
                className="bg-cream-surface border border-light-sand rounded-xl overflow-hidden hover:border-secondary transition-colors duration-200 flex flex-col"
              >
                <div className="relative aspect-[4/5] bg-soft-beige overflow-hidden">
                  <Image
                    src={item.imageSrc}
                    alt={item.imageAlt}
                    fill
                    sizes="(max-width: 768px) 92vw, (max-width: 1024px) 46vw, 31vw"
                    className="object-cover"
                  />
                  {item.badge && (
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-tertiary-fixed text-deep-brown font-label-sm text-label-sm border border-light-sand/80">
                      {item.badge}
                    </span>
                  )}
                </div>
                <div className="p-6 space-y-2 flex-1">
                  <h3 className="font-headline-sm text-headline-sm text-deep-brown">
                    {item.name}
                  </h3>
                  <p className="font-body-md text-body-md text-on-surface-variant">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Saree Pre-Pleating Highlight */}
      <section
        className="py-16 md:py-24 bg-soft-beige border-t border-light-sand"
        id="saree-pre-pleating"
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="bg-cream-surface border border-light-sand rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 p-8 md:p-12 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-tertiary-fixed text-deep-brown font-label-sm text-label-sm">
                <Flame className="h-4 w-4" aria-hidden="true" />
                <span>Ceremony-Ready Draping</span>
              </div>
              <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-deep-brown">
                Saree Pre-Pleating &amp; Box Folding
              </h2>
              <p className="font-body-lg text-body-lg text-on-surface-variant">
                Step into your Muhurtham or reception without draping stress. Our studio steam-sets your pallu and waist pleats to your exact height and heel preference, neatly box-folded for effortless wear.
              </p>
              <ul className="space-y-3 font-body-md text-body-md text-deep-brown">
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-secondary shrink-0" aria-hidden="true" />
                  <span>Custom pallu width tailored to showcase zari borders</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-secondary shrink-0" aria-hidden="true" />
                  <span>Crisp, fabric-safe pressing for heavy Kanjeevaram and tissue silks</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-secondary shrink-0" aria-hidden="true" />
                  <span>Get 50% OFF on Saree Pre-Pleating when you book Bridal Blouse Stitching.</span>
                </li>
              </ul>
              <div className="pt-2">
                <Link
                  href="/contact?service=Bridal%20Blouse"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary-container text-cream-surface font-label-lg text-label-lg hover:bg-primary transition-colors"
                >
                  <span>Book Bridal Consultation</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="lg:col-span-6 relative aspect-[4/3] lg:aspect-auto lg:h-full min-h-[320px] bg-surface-container">
              <Image
                src="/images/services/saree-pre-pleating.png"
                alt="Neatly pre-pleated and folded South Indian silk sarees with gold zari borders"
                fill
                sizes="(max-width: 1024px) 92vw, 600px"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
