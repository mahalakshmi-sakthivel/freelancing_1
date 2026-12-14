import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles, Scissors, HeartHandshake, ShieldCheck } from "lucide-react";
import { STUDIO_SUPPORTING_VISUALS } from "@/data/catalogue";
import { MotionReveal } from "@/components/public/MotionReveal";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Discover the tailoring philosophy and craftsmanship behind Mithila Designers—bespoke South Indian attire for women and girls.",
};

const VALUES = [
  {
    icon: Scissors,
    title: "Pattern-First Precision",
    description:
      "[Editable boutique value: Individual pattern drafting tailored to each wearer’s posture, shoulder slope, and neckline comfort.]",
  },
  {
    icon: Sparkles,
    title: "Respect for Handloom Textiles",
    description:
      "[Editable boutique value: Thoughtful handling of pure Kanjivaram, raw silk, organza, and delicate zari borders.]",
  },
  {
    icon: HeartHandshake,
    title: "Preserved Measurement Records",
    description:
      "[Editable boutique value: Careful long-term recording of fit notes and measurements across every order.]",
  },
  {
    icon: ShieldCheck,
    title: "Transparent Consultation",
    description:
      "[Editable boutique value: Clear communication on design possibilities, lining choices, and fitting schedules.]",
  },
] as const;

export default function AboutPage() {
  return (
    <>
      <section className="bg-soft-beige/50 border-b border-light-sand py-14 md:py-20">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-tertiary-fixed text-deep-brown font-label-sm text-label-sm">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Boutique Philosophy</span>
            </span>
            <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-deep-brown">
              Thoughtful Tailoring Rooted in South Indian Craft
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
              [Editable Boutique Story Placeholder — Owner-supplied introduction about Mithila Designers, our approach to custom South Indian women’s and girls’ attire, and our focus on fit and finishing.]
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/collections/women"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary-container text-cream-surface font-label-lg text-label-lg hover:bg-primary transition-colors"
              >
                <span>Explore Collections</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-cream-surface border border-light-sand text-deep-brown font-label-lg text-label-lg hover:border-primary-container transition-colors"
              >
                <span>Contact the Boutique</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-cream-surface border border-light-sand rounded-xl p-3">
              <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-soft-beige">
                <Image
                  src="/images/services/tailoring-workspace.jpg"
                  alt="Mithila Designers tailoring workspace with sewing machine and folded silks"
                  fill
                  priority
                  sizes="(max-width: 1024px) 92vw, 480px"
                  className="object-cover"
                />
              </div>
              <p className="font-caption text-caption text-warm-grey pt-3 px-1">
                [Editable Studio Caption — Bespoke Cutting &amp; Stitching Workspace]
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-16 md:py-20 space-y-10">
        <MotionReveal>
          <div className="max-w-2xl space-y-2">
            <p className="font-label-sm text-label-sm text-secondary uppercase tracking-wider">
              Inside the Studio
            </p>
            <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-deep-brown">
              Craft, Pattern &amp; Materiality
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Every garment moves through dedicated stages—from personal measurement and pattern drafting to embroidery alignment and final pressing.
            </p>
          </div>
        </MotionReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {STUDIO_SUPPORTING_VISUALS.slice(2).map((visual, idx) => (
            <MotionReveal key={visual.id} delay={idx * 0.05}>
              <article className="bg-cream-surface border border-light-sand rounded-xl overflow-hidden flex flex-col h-full">
                <div className="relative aspect-[4/3] bg-soft-beige">
                  <Image
                    src={visual.imageSrc}
                    alt={visual.imageAlt}
                    fill
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 24vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-headline-sm text-headline-sm text-deep-brown">
                    {visual.title}
                  </h3>
                </div>
              </article>
            </MotionReveal>
          ))}
        </div>
      </section>

      <section className="bg-soft-beige/50 border-t border-light-sand py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-6 space-y-10">
          <div className="max-w-2xl">
            <p className="font-label-sm text-label-sm text-secondary uppercase tracking-wider mb-2">
              Our Principles
            </p>
            <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-deep-brown">
              Values That Guide Every Stitch
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {VALUES.map((val) => {
              const Icon = val.icon;
              return (
                <div
                  key={val.title}
                  className="bg-cream-surface border border-light-sand rounded-xl p-6 space-y-2"
                >
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-soft-beige text-primary mb-1">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-headline-sm text-headline-sm text-deep-brown">
                    {val.title}
                  </h3>
                  <p className="font-body-md text-body-md text-on-surface-variant">
                    {val.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
