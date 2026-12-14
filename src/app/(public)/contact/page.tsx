import type { Metadata } from "next";
import { Suspense } from "react";
import { MapPin, Phone, Mail, Clock, Info } from "lucide-react";
import { DEFAULT_BOUTIQUE_CONFIG } from "@/config/boutique";
import { EnquiryForm } from "@/components/public/EnquiryForm";

export const metadata: Metadata = {
  title: "Contact & Enquiry",
  description:
    "Send a bespoke tailoring or bridal blouse stitching enquiry to Mithila Designers.",
};

async function ContactFormWithParams({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const params = await searchParams;
  return <EnquiryForm defaultService={params.service ?? ""} />;
}

export default function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const cfg = DEFAULT_BOUTIQUE_CONFIG;

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 md:py-16">
      <section className="max-w-2xl mb-10 md:mb-14">
        <p className="font-label-sm text-label-sm text-secondary tracking-widest uppercase mb-2">
          Bespoke Consultation
        </p>
        <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-deep-brown mb-4">
          Contact &amp; Enquiry
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant">
          Whether you are planning a custom bridal trousseau, intricate maggam-work blouse, or everyday bespoke tailoring, share your requirements below and our studio will respond promptly.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <section
          aria-labelledby="boutique-contact-heading"
          className="lg:col-span-5 space-y-6"
        >
          <div className="bg-cream-surface border border-light-sand rounded-xl p-6 md:p-8 space-y-6">
            <div>
              <h2
                id="boutique-contact-heading"
                className="font-headline-sm text-headline-sm text-deep-brown mb-1"
              >
                Boutique Contact Information
              </h2>
              <p className="font-body-md text-body-md text-warm-grey">
                Confirmed studio contact details will appear here once updated by the owner.
              </p>
            </div>

            <div className="space-y-5 pt-2 border-t border-light-sand">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-soft-beige flex items-center justify-center shrink-0 text-primary">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-label-sm text-label-sm text-warm-grey mb-0.5">
                    Studio Address
                  </p>
                  <p className="font-body-md text-body-md text-deep-brown font-medium">
                    {cfg.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-soft-beige flex items-center justify-center shrink-0 text-primary">
                  <Phone className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-label-sm text-label-sm text-warm-grey mb-0.5">
                    Phone &amp; WhatsApp
                  </p>
                  <p className="font-body-md text-body-md text-deep-brown font-medium">
                    {cfg.phone}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-soft-beige flex items-center justify-center shrink-0 text-primary">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-label-sm text-label-sm text-warm-grey mb-0.5">
                    Email
                  </p>
                  <p className="font-body-md text-body-md text-deep-brown font-medium">
                    {cfg.email}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-soft-beige flex items-center justify-center shrink-0 text-primary">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-label-sm text-label-sm text-warm-grey mb-0.5">
                    Opening Hours
                  </p>
                  <p className="font-body-md text-body-md text-deep-brown font-medium">
                    {cfg.openingHours}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-surface-container-low border border-light-sand rounded-lg p-4 flex items-start gap-3">
              <Info className="h-5 w-5 text-secondary shrink-0 mt-0.5" aria-hidden="true" />
              <p className="font-caption text-caption text-on-surface-variant leading-relaxed">
                Private bridal fittings and custom measurement sessions are recommended by prior appointment to ensure dedicated artisan attention.
              </p>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="enquiry-form-heading"
          className="lg:col-span-7"
          id="enquiry-form"
        >
          <div className="bg-cream-surface border border-light-sand rounded-xl p-6 md:p-8">
            <div className="mb-6">
              <h2
                id="enquiry-form-heading"
                className="font-headline-sm text-headline-sm text-deep-brown mb-1"
              >
                Send an Enquiry
              </h2>
              <p className="font-body-md text-body-md text-warm-grey">
                Share your garment preferences and preferred way to connect.
              </p>
            </div>

            <Suspense fallback={null}>
              <ContactFormWithParams searchParams={searchParams} />
            </Suspense>
          </div>
        </section>
      </div>
    </div>
  );
}
