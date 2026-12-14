import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const ebGaramond = localFont({
  src: [
    {
      path: "./fonts/eb-garamond-latin.woff2",
      weight: "400 700",
      style: "normal",
    },
    {
      path: "./fonts/eb-garamond-latin-italic.woff2",
      weight: "400 700",
      style: "italic",
    },
  ],
  variable: "--font-eb-garamond",
  display: "swap",
});

const inter = localFont({
  src: [
    {
      path: "./fonts/inter-latin.woff2",
      weight: "300 700",
      style: "normal",
    },
  ],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Mithila Designers — Bespoke South Indian Tailoring & Bridal Studio",
    template: "%s | Mithila Designers",
  },
  description:
    "Bespoke South Indian tailoring for women and girls—handcrafted bridal maggam blouses, traditional pattu pavadai, and saree pre-pleating.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${ebGaramond.variable} ${inter.variable}`}>
      <body className="bg-surface text-deep-brown font-sans antialiased selection:bg-tertiary-fixed selection:text-deep-brown">
        {children}
      </body>
    </html>
  );
}
