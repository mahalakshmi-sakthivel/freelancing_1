import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ChevronRight,
  Sparkles,
  Layers,
  Gem,
  PenTool,
  Sun,
  Shirt,
  Scissors,
  Ruler,
  BadgeCheck,
  Hammer,
  CalendarClock,
  MessageSquareHeart,
  Calendar,
  Mail,
} from "lucide-react";
import { OfferBanner } from "@/components/public/OfferBanner";
import { MotionReveal } from "@/components/public/MotionReveal";

const COLLECTIONS = [
  {
    title: "Women's Collection",
    description:
      "Bespoke silk blouses, churidars, kurtis, and tailored ethnicwear.",
    href: "/collections/women",
    imageSrc: "/images/garments/womens-traditional-silk-blouse.png",
    imageAlt:
      "South Indian woman wearing a traditional maroon Kanjivaram silk blouse",
  },
  {
    title: "Girls' Collection",
    description:
      "Traditional pattu pavadai sets and festive half-saree ensembles.",
    href: "/collections/girls",
    imageSrc: "/images/garments/girls-pattu-pavadai.png",
    imageAlt:
      "Young South Indian girl wearing a traditional magenta pattu pavadai",
  },
  {
    title: "Kids' Collection (Girls Only)",
    description:
      "Soft, breathable silk Anarkalis and celebratory wear for little girls.",
    href: "/collections/kids",
    imageSrc: "/images/garments/kids-anarkali.png",
    imageAlt:
      "Little South Indian girl wearing a festive champagne and amber silk Anarkali",
  },
  {
    title: "Bridal Studio",
    description:
      "Intricate maggam, zardosi, and bespoke bridal trousseau tailoring.",
    href: "/bridal",
    imageSrc: "/images/garments/womens-bridal-blouse.png",
    imageAlt:
      "Ornate South Indian bridal maggam-work blouse with gold zari and pearl embroidery",
  },
] as const;

const FEATURED_BLOUSES = [
  {
    title: "Silk Blouses",
    badge: "Classic",
    badgeGold: true,
    icon: Layers,
    description:
      "Pure Kanjivaram and raw silk blouses with clean piping, structured cups, and timeless border placement.",
  },
  {
    title: "Bridal Maggam",
    badge: "Bridal",
    badgeGold: true,
    icon: Gem,
    description:
      "Handcrafted maggam embroidery featuring pearls, stones, and traditional temple motifs for wedding ceremonies.",
  },
  {
    title: "Aari Work",
    badge: "Handwork",
    badgeGold: false,
    icon: PenTool,
    description:
      "Fine chain-stitch aari detailing with silk threads and subtle sequins for festive and reception sarees.",
  },
  {
    title: "Zari Embroidery",
    badge: "Heritage",
    badgeGold: false,
    icon: Sun,
    description:
      "Rich metallic zari and kasab accents tailored to complement heirloom gold-bordered silk sarees.",
  },
  {
    title: "Princess-Cut",
    badge: "Tailored Fit",
    badgeGold: false,
    icon: Shirt,
    description:
      "Contoured, dart-free princess-cut construction offering effortless posture support and a sleek silhouette.",
  },
  {
    title: "Contemporary",
    badge: "Modern",
    badgeGold: false,
    icon: Scissors,
    description:
      "Boat necks, sheer backs, and statement sleeves designed for modern drapes and reception styling.",
  },
] as const;

const GALLERY_PREVIEW = [
  {
    src: "/images/bridal/bridal-back-neck.png",
    alt: "South Indian bridal blouse back-neck with scalloped arch and gold zardosi embroidery",
    label: "Bridal Back-Neck Design",
  },
  {
    src: "/images/bridal/bridal-maggam-detail.jpg",
    alt: "Macro close-up of ornate South Indian bridal maggam embroidery with raised gold zardosi and pearls",
    label: "Maggam-Work Close-Up",
  },
  {
    src: "/images/garments/womens-pavadai-dhavani.png",
    alt: "Traditional South Indian Pavadai Dhavani half saree in burnt amber Kanjivaram silk",
    label: "Pavadai Dhavani",
  },
  {
    src: "/images/garments/womens-embroidery-work-blouse.jpg",
    alt: "Ivory silk blouse with delicate floral embroidery along neckline and sleeves",
    label: "Embroidery-Work Blouse",
  },
] as const;

const WHY_CHOOSE = [
  {
    title: "Custom-Drafted Fit",
    icon: BadgeCheck,
    description:
      "Individual measurements and fitting consultations tailored to your posture and comfort.",
  },
  {
    title: "Artisan Handwork",
    icon: Hammer,
    description:
      "Dedicated maggam, aari, and zari craftsmanship coordinated to your saree weave.",
  },
  {
    title: "Thoughtful Scheduling",
    icon: CalendarClock,
    description:
      "Clear booking schedules planned around your bridal and festive occasions.",
  },
  {
    title: "Personal Consultation",
    icon: MessageSquareHeart,
    description:
      "One-on-one fabric, neckline, and sleeve guidance at our boutique.",
  },
] as const;

export default function HomePage() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-surface py-12 lg:py-20">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6 order-2 lg:order-1 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-soft-beige border border-light-sand text-primary font-label-sm text-label-sm">
              <Sparkles className="h-4 w-4 text-secondary" aria-hidden="true" />
              <span>Bespoke South Indian Tailoring &amp; Bridal Studio</span>
            </div>
            <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-deep-brown">
              Crafted with care.
              <br />
              Designed for you.
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl mx-auto lg:mx-0">
              Custom South Indian tailoring for women and girls—bringing together traditional hand-embroidery, precise silhouettes, and thoughtful finishing for every occasion.
            </p>
            <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
              <Link
                href="/collections/women"
                className="w-full sm:w-auto bg-primary-container text-cream-surface font-label-lg text-label-lg px-6 py-3 rounded-lg hover:bg-primary transition-colors duration-200 inline-flex items-center justify-center gap-2"
              >
                <span>Explore Designs</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="w-full sm:w-auto bg-cream-surface text-deep-brown border border-light-sand font-label-lg text-label-lg px-6 py-3 rounded-lg hover:border-primary-container transition-colors duration-200 text-center"
              >
                Contact the Boutique
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 flex justify-center lg:justify-end order-1 lg:order-2">
            <div className="relative w-full max-w-md">
              <div className="hidden sm:block absolute -inset-4 bg-soft-beige/70 rounded-xl border border-light-sand -z-10" />
              <div className="bg-cream-surface p-3 sm:p-4 rounded-xl border border-light-sand">
                <div className="relative w-full aspect-[3/4] rounded-lg overflow-hidden">
                  <Image
                    src="/images/hero/blouse-sketch.png"
                    alt="Signature hand-sketched South Indian designer blouse illustration"
                    fill
                    priority
                    sizes="(max-width: 1024px) 92vw, 448px"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Prominent Promotional Offer Banner */}
      <OfferBanner />

      {/* Shop by Collection */}
      <section className="py-16 lg:py-24 bg-surface" id="collections">
        <div className="max-w-7xl mx-auto px-6">
          <MotionReveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div>
                <p className="font-label-sm text-label-sm text-secondary mb-2 uppercase tracking-wider">
                  Curated Wardrobe
                </p>
                <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-deep-brown">
                  Shop by Collection
                </h2>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
                Tailored ensembles crafted for women, girls, and brides—honouring heritage weaves with refined comfort.
              </p>
            </div>
          </MotionReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {COLLECTIONS.map((col, idx) => (
              <MotionReveal key={col.title} delay={idx * 0.05}>
                <article className="group bg-cream-surface border border-light-sand rounded-xl overflow-hidden hover:border-secondary transition-colors duration-200 flex flex-col h-full">
                  <Link href={col.href} className="block relative aspect-[3/4] overflow-hidden bg-soft-beige">
                    <Image
                      src={col.imageSrc}
                      alt={col.imageAlt}
                      fill
                      sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 24vw"
                      className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                  </Link>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-headline-sm text-headline-sm text-deep-brown mb-1">
                        {col.title}
                      </h3>
                      <p className="font-body-md text-body-md text-on-surface-variant">
                        {col.description}
                      </p>
                    </div>
                    <Link
                      href={col.href}
                      className="mt-4 inline-flex items-center gap-1 font-label-lg text-label-lg text-primary hover:text-secondary transition-colors"
                    >
                      <span>View Collection</span>
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Blouse Designs */}
      <section className="py-16 lg:py-24 bg-soft-beige/50 border-y border-light-sand" id="designs">
        <div className="max-w-7xl mx-auto px-6">
          <MotionReveal>
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="font-label-sm text-label-sm text-secondary mb-2 uppercase tracking-wider">
                Signature Silhouettes
              </p>
              <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-deep-brown mb-3">
                Featured Blouse Designs
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Every blouse is drafted to your exact measurements with customizable necklines, sleeve lengths, and handwork.
              </p>
            </div>
          </MotionReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURED_BLOUSES.map((item, idx) => {
              const Icon = item.icon;
              return (
                <MotionReveal key={item.title} delay={idx * 0.04}>
                  <Link
                    href="/collections/women?category=blouses"
                    className="block h-full bg-cream-surface border border-light-sand rounded-xl p-6 hover:border-primary-container transition-colors duration-200"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-soft-beige text-primary">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span
                        className={`font-label-sm text-label-sm px-2.5 py-1 rounded ${
                          item.badgeGold
                            ? "bg-tertiary-fixed text-deep-brown"
                            : "bg-soft-beige text-deep-brown"
                        }`}
                      >
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-deep-brown mb-2">
                      {item.title}
                    </h3>
                    <p className="font-body-md text-body-md text-on-surface-variant">
                      {item.description}
                    </p>
                  </Link>
                </MotionReveal>
              );
            })}
          </div>

          <div className="text-center mt-10">
            <Link
              href="/collections/women"
              className="inline-flex items-center gap-2 font-label-lg text-label-lg text-primary hover:text-secondary transition-colors"
            >
              <span>Browse All 13 Designer Blouse Styles</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Our Tailoring Services */}
      <section className="py-16 lg:py-24 bg-surface" id="services">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <p className="font-label-sm text-label-sm text-secondary mb-2 uppercase tracking-wider">
                Boutique Services
              </p>
              <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-deep-brown">
                Our Tailoring Services
              </h2>
            </div>
            <Link
              href="/services"
              className="font-label-lg text-label-lg text-primary hover:text-secondary transition-colors inline-flex items-center gap-1"
            >
              <span>View Service Offerings</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-cream-surface border border-light-sand rounded-xl overflow-hidden flex flex-col sm:flex-row">
              <div className="sm:w-2/5 relative aspect-[4/3] sm:aspect-auto bg-soft-beige shrink-0">
                <Image
                  src="/images/services/saree-pre-pleating.png"
                  alt="Neatly pre-pleated and folded South Indian silk sarees with gold zari borders"
                  fill
                  sizes="(max-width: 640px) 92vw, 240px"
                  className="object-cover"
                />
              </div>
              <div className="p-6 flex flex-col justify-between flex-1">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <h3 className="font-headline-sm text-headline-sm text-deep-brown">
                      Saree Pre-Pleating
                    </h3>
                    <span className="font-label-sm text-label-sm px-2.5 py-0.5 rounded bg-tertiary-fixed text-deep-brown">
                      50% Off with Bridal
                    </span>
                  </div>
                  <p className="font-body-md text-body-md text-on-surface-variant mb-4">
                    Crisp, ready-to-drape box folding and steam-pressed pleats tailored to your height and preferred pallu style.
                  </p>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-light-sand">
                  <span className="font-caption text-caption text-warm-grey">
                    [Availability Confirmed on Enquiry]
                  </span>
                  <Link
                    href="/contact?service=Saree%20Pre-Pleating"
                    className="font-label-lg text-label-lg text-primary hover:text-secondary transition-colors"
                  >
                    Enquire →
                  </Link>
                </div>
              </div>
            </div>

            <div className="bg-cream-surface border border-light-sand rounded-xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-soft-beige text-primary">
                    <Ruler className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-label-sm text-label-sm px-2.5 py-0.5 rounded bg-soft-beige text-deep-brown">
                    Bespoke Fit
                  </span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-deep-brown mb-2">
                  Custom Blouse Stitching
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant mb-4">
                  Individual pattern drafting with cotton lining, concealed seams, and custom neckline or sleeve finishes for everyday silk and bridal wear.
                </p>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-light-sand">
                <span className="font-caption text-caption text-warm-grey">
                  [Availability Confirmed on Enquiry]
                </span>
                <Link
                  href="/contact?service=Bridal%20Blouse"
                  className="font-label-lg text-label-lg text-primary hover:text-secondary transition-colors"
                >
                  Book Fitting →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Design Gallery Preview & Why Choose */}
      <section className="py-16 lg:py-24 bg-soft-beige/50 border-t border-light-sand" id="gallery">
        <div className="max-w-7xl mx-auto px-6 space-y-20">
          <div>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p className="font-label-sm text-label-sm text-secondary mb-2 uppercase tracking-wider">
                  Lookbook
                </p>
                <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-deep-brown">
                  Design Gallery Preview
                </h2>
              </div>
              <Link
                href="/gallery"
                className="font-label-lg text-label-lg text-primary hover:text-secondary transition-colors inline-flex items-center gap-1"
              >
                <span>Open Full Design Gallery</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {GALLERY_PREVIEW.map((item) => (
                <Link
                  key={item.label}
                  href="/gallery"
                  className="group relative aspect-[3/4] rounded-xl overflow-hidden border border-light-sand bg-cream-surface"
                >
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    quality={90}
                    sizes="(max-width: 1024px) 48vw, 25vw"
                    className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-cream-surface border border-light-sand rounded-xl p-8 lg:p-12" id="about">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <p className="font-label-sm text-label-sm text-secondary mb-2 uppercase tracking-wider">
                The Boutique Standard
              </p>
              <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-deep-brown">
                Why Choose Mithila Designers
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {WHY_CHOOSE.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="p-5 rounded-lg bg-surface border border-light-sand"
                  >
                    <Icon className="h-6 w-6 text-secondary mb-3" aria-hidden="true" />
                    <h3 className="font-title-md text-title-md text-deep-brown mb-1">
                      {pillar.title}
                    </h3>
                    <p className="font-body-md text-body-md text-on-surface-variant">
                      {pillar.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Contact / Enquiry CTA */}
      <section className="py-16 lg:py-24 bg-surface" id="contact">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="bg-cream-surface border border-light-sand rounded-xl p-8 lg:p-12">
            <p className="font-label-sm text-label-sm text-secondary mb-2 uppercase tracking-wider">
              Visit or Enquire
            </p>
            <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-deep-brown mb-4">
              Ready to Begin Your Bespoke Garment?
            </h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl mx-auto mb-8">
              Schedule a private fitting at our boutique or reach out to discuss your bridal blouse, saree pre-pleating, or custom tailoring requirements.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                href="/contact"
                className="bg-primary-container text-cream-surface font-label-lg text-label-lg px-6 py-3 rounded-lg hover:bg-primary transition-colors duration-200 inline-flex items-center gap-2"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                <span>Book an Appointment</span>
              </Link>
              <Link
                href="/contact"
                className="bg-cream-surface text-deep-brown border border-light-sand font-label-lg text-label-lg px-6 py-3 rounded-lg hover:border-primary-container transition-colors duration-200 inline-flex items-center gap-2"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Send an Enquiry</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
