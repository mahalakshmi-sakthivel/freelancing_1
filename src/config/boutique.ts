export interface BoutiquePublicConfig {
  brandName: string;
  tagline: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  openingHours: string;
  exactOfferText: string;
  isAddressConfirmed: boolean;
  isPhoneConfirmed: boolean;
  isEmailConfirmed: boolean;
  isHoursConfirmed: boolean;
}

/**
 * Default public boutique configuration.
 * Unconfirmed business details stay explicitly marked as placeholders until
 * the owner supplies and confirms them in Admin Settings.
 */
export const DEFAULT_BOUTIQUE_CONFIG: BoutiquePublicConfig = {
  brandName: "Mithila Designers",
  tagline:
    "Handcrafted South Indian bespoke tailoring, bridal maggam blouses, and saree pre-pleating.",
  address: "[Boutique Address — To Be Confirmed]",
  phone: "[Phone / WhatsApp — To Be Confirmed]",
  whatsapp: "[WhatsApp — To Be Confirmed]",
  email: "[Email — To Be Confirmed]",
  openingHours: "[Opening Hours — To Be Confirmed]",
  exactOfferText:
    "Get 50% OFF on Saree Pre-Pleating when you book Bridal Blouse Stitching.",
  isAddressConfirmed: false,
  isPhoneConfirmed: false,
  isEmailConfirmed: false,
  isHoursConfirmed: false,
};

export const PUBLIC_NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/collections/women", label: "Women's Collection" },
  { href: "/collections/girls", label: "Girls' Collection" },
  { href: "/collections/kids", label: "Kids' Collection" },
  { href: "/bridal", label: "Bridal Studio" },
  { href: "/services", label: "Services" },
  { href: "/gallery", label: "Design Gallery" },
  { href: "/contact", label: "Contact" },
] as const;

export const ADMIN_NAV_LINKS = [
  { href: "/admin/dashboard", label: "Overview", icon: "LayoutDashboard" },
  { href: "/admin/customers", label: "Customers", icon: "Users" },
  { href: "/admin/search", label: "Search", icon: "Search" },
  { href: "/admin/orders", label: "Orders", icon: "ShoppingBag" },
  { href: "/admin/measurements", label: "Measurements", icon: "Ruler" },
  { href: "/admin/payments", label: "Payments", icon: "IndianRupee" },
  { href: "/admin/refunds", label: "Refunds", icon: "RotateCcw" },
  { href: "/admin/history", label: "History", icon: "History" },
  { href: "/admin/backups", label: "Backups", icon: "DatabaseBackup" },
  { href: "/admin/settings", label: "Settings", icon: "Settings" },
] as const;
