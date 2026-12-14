import Link from "next/link";
import Image from "next/image";
import { MapPin, Phone, Clock, Mail } from "lucide-react";
import { BoutiquePublicConfig, DEFAULT_BOUTIQUE_CONFIG } from "@/config/boutique";

export function PublicFooter({
  config = DEFAULT_BOUTIQUE_CONFIG,
}: {
  config?: BoutiquePublicConfig;
}) {
  return (
    <footer className="bg-soft-beige border-t border-light-sand w-full">
      <div className="w-full max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="relative h-9 w-9 rounded-full overflow-hidden border border-light-sand bg-cream-surface shrink-0">
              <Image
                src="/images/brand/logo.png"
                alt="Mithila Designers Logo"
                fill
                sizes="36px"
                className="object-cover"
              />
            </div>
            <span className="font-headline-md text-headline-md text-deep-brown">
              {config.brandName}
            </span>
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant">
            {config.tagline}
          </p>
        </div>

        <div>
          <h3 className="font-headline-sm text-headline-sm text-deep-brown mb-4">
            Collections
          </h3>
          <ul className="space-y-2 font-body-md text-body-md">
            <li>
              <Link href="/" className="text-on-surface-variant hover:text-secondary transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link href="/about" className="text-on-surface-variant hover:text-secondary transition-colors">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/collections/women" className="text-on-surface-variant hover:text-secondary transition-colors">
                Women&apos;s Collection
              </Link>
            </li>
            <li>
              <Link href="/collections/girls" className="text-on-surface-variant hover:text-secondary transition-colors">
                Girls&apos; Collection
              </Link>
            </li>
            <li>
              <Link href="/collections/kids" className="text-on-surface-variant hover:text-secondary transition-colors">
                Kids&apos; Collection (Girls Only)
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-headline-sm text-headline-sm text-deep-brown mb-4">
            Studio &amp; Services
          </h3>
          <ul className="space-y-2 font-body-md text-body-md">
            <li>
              <Link href="/bridal" className="text-on-surface-variant hover:text-secondary transition-colors">
                Bridal Studio
              </Link>
            </li>
            <li>
              <Link href="/services" className="text-on-surface-variant hover:text-secondary transition-colors">
                Services
              </Link>
            </li>
            <li>
              <Link href="/gallery" className="text-on-surface-variant hover:text-secondary transition-colors">
                Design Gallery
              </Link>
            </li>
            <li>
              <Link href="/contact" className="text-on-surface-variant hover:text-secondary transition-colors">
                Contact
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-headline-sm text-headline-sm text-deep-brown mb-4">
            Boutique Details
          </h3>
          <ul className="space-y-2.5 font-body-md text-body-md text-on-surface-variant">
            <li className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-primary shrink-0 mt-1" aria-hidden="true" />
              <span>{config.address}</span>
            </li>
            <li className="flex items-start gap-2">
              <Phone className="h-4 w-4 text-primary shrink-0 mt-1" aria-hidden="true" />
              <span>{config.phone}</span>
            </li>
            <li className="flex items-start gap-2">
              <Mail className="h-4 w-4 text-primary shrink-0 mt-1" aria-hidden="true" />
              <span>{config.email}</span>
            </li>
            <li className="flex items-start gap-2">
              <Clock className="h-4 w-4 text-primary shrink-0 mt-1" aria-hidden="true" />
              <span>{config.openingHours}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-light-sand">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-caption text-caption text-warm-grey">
            © {new Date().getFullYear()} {config.brandName}. Handcrafted South Indian Bespoke Tailoring &amp; Bridal Studio.
          </p>
        </div>
      </div>
    </footer>
  );
}
