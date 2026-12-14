export type CollectionArea = "women" | "girls" | "kids" | "bridal" | "services";

export type WomenFilterCategory =
  | "blouses"
  | "churidar"
  | "kurtis"
  | "pavadai"
  | "frocks"
  | "lehenga";

export type GalleryFilterCategory =
  | "All"
  | "Blouses"
  | "Bridal"
  | "Churidar/Salwar"
  | "Kurtis"
  | "Traditional Wear"
  | "Girls' Wear"
  | "Kids' Girls' Wear"
  | "Handwork";

export interface GarmentItem {
  id: string;
  name: string;
  collection: CollectionArea;
  womenCategory?: WomenFilterCategory;
  galleryCategories: GalleryFilterCategory[];
  description: string;
  badge?: string;
  detailNote?: string;
  imageSrc: string;
  imageAlt: string;
  objectPosition?: "center" | "top" | "bottom";
  isReferenceSample: boolean;
}

export interface ServiceItem {
  id: string;
  name: string;
  category: "blouse" | "women" | "girls" | "saree" | "tailoring";
  description: string;
  imageSrc: string;
  imageAlt: string;
  isConfirmedByOwner: boolean;
  badge?: string;
}

export const WOMENS_DESIGNER_BLOUSES: GarmentItem[] = [
  {
    id: "traditional-silk-blouse",
    name: "Traditional Silk Blouse",
    collection: "women",
    womenCategory: "blouses",
    galleryCategories: ["Blouses", "Traditional Wear"],
    badge: "Signature",
    description:
      "Classic Kanjivaram silk tailoring with zari border placement and structured elbow sleeves.",
    imageSrc: "/images/garments/womens-traditional-silk-blouse.png",
    imageAlt: "Traditional South Indian silk blouse in maroon Kanjivaram silk with gold zari border",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "bridal-blouse",
    name: "Bridal Blouse",
    collection: "women",
    womenCategory: "blouses",
    galleryCategories: ["Blouses", "Bridal", "Handwork"],
    badge: "Bridal",
    description:
      "Heirloom bridal silhouette adorned with custom zardosi, pearls, and temple-inspired motifs.",
    imageSrc: "/images/garments/womens-bridal-blouse.png",
    imageAlt: "Ornate South Indian bridal maggam-work blouse with gold zari and pearl embroidery",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "embroidery-work-blouse",
    name: "Embroidery-Work Blouse",
    collection: "women",
    womenCategory: "blouses",
    galleryCategories: ["Blouses", "Handwork"],
    description:
      "Intricate resham and floral thread embroidery tailored across the neckline, back yoke, and sleeve borders.",
    imageSrc: "/images/garments/womens-embroidery-work-blouse.jpg",
    imageAlt: "South Indian embroidery-work silk blouse with floral thread detailing",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "zari-work-blouse",
    name: "Zari-Work Blouse",
    collection: "women",
    womenCategory: "blouses",
    galleryCategories: ["Blouses", "Handwork"],
    description:
      "Lustrous metallic zari weaving and custom border detailing for festive silk sarees.",
    imageSrc: "/images/garments/womens-zari-work-blouse.png",
    imageAlt: "South Indian zari-work silk blouse in mocha brown and antique gold brocade",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "maggam-work-blouse",
    name: "Maggam-Work Blouse",
    collection: "women",
    womenCategory: "blouses",
    galleryCategories: ["Blouses", "Bridal", "Handwork"],
    description:
      "Artisanal hand-frame embroidery with delicate beads, sequins, and antique gold threadwork.",
    imageSrc: "/images/garments/womens-maggam-work-blouse.png",
    imageAlt: "Maggam-work designer blouse in warm ivory silk with gold beadwork",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "aari-work-blouse",
    name: "Aari-Work Blouse",
    collection: "women",
    womenCategory: "blouses",
    galleryCategories: ["Blouses", "Handwork"],
    description:
      "Fine chain-stitch artistry with subtle resham threads and delicate zari highlights.",
    imageSrc: "/images/garments/womens-aari-work-blouse.png",
    imageAlt: "Aari-work South Indian silk blouse featuring fine chain-stitch floral patterns",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "princess-cut-blouse",
    name: "Princess-Cut Blouse",
    collection: "women",
    womenCategory: "blouses",
    galleryCategories: ["Blouses"],
    description:
      "Contoured seam architecture engineered for a seamless, sculpted fit without darts.",
    imageSrc: "/images/garments/womens-princess-cut-blouse.png",
    imageAlt: "Tailored princess-cut South Indian silk blouse in soft champagne beige",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "boat-neck-blouse",
    name: "Boat-Neck Blouse",
    collection: "women",
    womenCategory: "blouses",
    galleryCategories: ["Blouses"],
    description:
      "Graceful wide neckline that frames the collarbone, ideal for sheer and organza sarees.",
    imageSrc: "/images/garments/womens-boat-neck-blouse.png",
    imageAlt: "Boat-neck South Indian designer blouse in warm sand silk with gold piping",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "high-neck-blouse",
    name: "High-Neck Blouse",
    collection: "women",
    womenCategory: "blouses",
    galleryCategories: ["Blouses"],
    description:
      "Regal mandarin collar silhouette with understated embroidery for formal evening drapes.",
    imageSrc: "/images/garments/womens-high-neck-blouse.png",
    imageAlt: "High-neck mandarin collar South Indian silk blouse in deep espresso brown",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "designer-back-neck-blouse",
    name: "Designer Back-Neck Blouse",
    collection: "women",
    womenCategory: "blouses",
    galleryCategories: ["Blouses", "Bridal"],
    description:
      "Statement keyhole, temple-arch, or dori-tie back designs tailored with handmade latkans.",
    imageSrc: "/images/garments/womens-designer-back-neck-blouse.png",
    imageAlt: "Back-view of a South Indian designer back-neck silk blouse with keyhole cutout and tassels",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "elbow-sleeve-blouse",
    name: "Elbow-Sleeve Blouse",
    collection: "women",
    womenCategory: "blouses",
    galleryCategories: ["Blouses", "Traditional Wear"],
    description:
      "Timeless elbow-length sleeves that showcase handloom borders and temple jewellery.",
    imageSrc: "/images/garments/womens-elbow-sleeve-blouse.png",
    imageAlt: "Classic elbow-sleeve South Indian silk blouse in warm ivory and muted gold tissue",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "puff-sleeve-blouse",
    name: "Puff-Sleeve Blouse",
    collection: "women",
    womenCategory: "blouses",
    galleryCategories: ["Blouses", "Traditional Wear"],
    description:
      "Nostalgic gathered shoulders balanced with a crisp, modern bodice silhouette.",
    imageSrc: "/images/garments/womens-puff-sleeve-blouse.png",
    imageAlt: "Vintage-inspired puff-sleeve South Indian silk blouse in soft beige",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "contemporary-designer-blouse",
    name: "Contemporary Designer Blouse",
    collection: "women",
    womenCategory: "blouses",
    galleryCategories: ["Blouses"],
    description:
      "Modern cuts, structured pleating, and refined accents for reception and festive sarees.",
    imageSrc: "/images/garments/womens-contemporary-designer-blouse.png",
    imageAlt: "Contemporary designer South Indian blouse in textured raw silk and warm bronze",
    objectPosition: "top",
    isReferenceSample: true,
  },
];

export const WOMENS_CHURIDAR_SALWAR: GarmentItem[] = [
  {
    id: "anarkali-churidar",
    name: "Anarkali Churidar",
    collection: "women",
    womenCategory: "churidar",
    galleryCategories: ["Churidar/Salwar"],
    description:
      "Graceful flared kalis with fitted bodice, zari yoke detailing, and coordinated churidar bottoms.",
    imageSrc: "/images/garments/churidar-anarkali.jpg",
    imageAlt: "South Indian Anarkali churidar in warm ivory silk with delicate zari yoke",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "straight-cut-churidar",
    name: "Straight-Cut Churidar",
    collection: "women",
    womenCategory: "churidar",
    galleryCategories: ["Churidar/Salwar"],
    description:
      "Clean, structured straight-cut kameez tailored with breathable lining and classic churidar gathers.",
    imageSrc: "/images/garments/churidar-straight-cut.png",
    imageAlt: "Tailored straight-cut churidar suit in soft beige chanderi silk",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "a-line-churidar",
    name: "A-Line Churidar",
    collection: "women",
    womenCategory: "churidar",
    galleryCategories: ["Churidar/Salwar"],
    description:
      "Subtle A-line drape offering balanced movement and comfortable everyday elegance.",
    imageSrc: "/images/garments/churidar-a-line.jpg",
    imageAlt: "A-line churidar set in handloom cotton-silk with fine neckline piping",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "punjabi-salwar-suit",
    name: "Punjabi Salwar Suit",
    collection: "women",
    womenCategory: "churidar",
    galleryCategories: ["Churidar/Salwar"],
    description:
      "Tailored short-to-mid length kurta paired with generously pleated Patiala salwar and dupatta.",
    imageSrc: "/images/garments/salwar-punjabi.jpg",
    imageAlt: "Punjabi salwar suit with pleated salwar and embroidered silk border",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "designer-salwar-suit",
    name: "Designer Salwar Suit",
    collection: "women",
    womenCategory: "churidar",
    galleryCategories: ["Churidar/Salwar", "Handwork"],
    description:
      "Bespoke neckline embroidery, scalloped sleeves, and coordinated organza or silk dupatta.",
    imageSrc: "/images/garments/salwar-designer.svg",
    imageAlt: "Designer salwar suit in warm champagne tones with bespoke hand embroidery",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "festive-churidar-set",
    name: "Festive Churidar Set",
    collection: "women",
    womenCategory: "churidar",
    galleryCategories: ["Churidar/Salwar", "Traditional Wear"],
    description:
      "Rich silk and brocade festive churidar sets crafted for family pujas and celebrations.",
    imageSrc: "/images/garments/churidar-festive.jpg",
    imageAlt: "Festive South Indian silk churidar set with antique gold zari border",
    objectPosition: "top",
    isReferenceSample: true,
  },
];

export const WOMENS_KURTIS: GarmentItem[] = [
  {
    id: "straight-cut-kurti",
    name: "Straight-Cut Kurti",
    collection: "women",
    womenCategory: "kurtis",
    galleryCategories: ["Kurtis"],
    description:
      "Crisp, tailored straight-cut kurti with side slits and neat cuff finishing for work and daily wear.",
    imageSrc: "/images/garments/kurti-straight-cut.png",
    imageAlt: "Straight-cut handloom kurti in soft sand linen-silk",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "a-line-kurti",
    name: "A-Line Kurti",
    collection: "women",
    womenCategory: "kurtis",
    galleryCategories: ["Kurtis"],
    description:
      "Effortless A-line flare with clean shoulder tailoring and custom neckline options.",
    imageSrc: "/images/garments/kurti-a-line.jpg",
    imageAlt: "A-line kurti in warm ivory cotton-silk",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "flared-kurti",
    name: "Flared Kurti",
    collection: "women",
    womenCategory: "kurtis",
    galleryCategories: ["Kurtis"],
    description:
      "Fluid pleated or gathered waist silhouette designed for graceful everyday draping.",
    imageSrc: "/images/garments/kurti-flared.jpg",
    imageAlt: "Flared kurti in warm mocha and champagne handloom fabric",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "long-kurti",
    name: "Long Kurti",
    collection: "women",
    womenCategory: "kurtis",
    galleryCategories: ["Kurtis"],
    description:
      "Ankle-grazing long kurti tailored for festive evenings and understated ethnic styling.",
    imageSrc: "/images/garments/kurti-long.jpg",
    imageAlt: "Long tailored kurti in warm beige silk blend",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "embroidered-kurti",
    name: "Embroidered Kurti",
    collection: "women",
    womenCategory: "kurtis",
    galleryCategories: ["Kurtis", "Handwork"],
    description:
      "Subtle threadwork and motif accents along the placket, collar, and sleeve hems.",
    imageSrc: "/images/garments/kurti-embroidered.svg",
    imageAlt: "Embroidered kurti with fine threadwork along the neckline placket",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "casual-cotton-kurti",
    name: "Casual Cotton Kurti",
    collection: "women",
    womenCategory: "kurtis",
    galleryCategories: ["Kurtis"],
    description:
      "Breathable pure cotton tailoring with soft interior seams for warm-weather comfort.",
    imageSrc: "/images/garments/kurti-casual-cotton.svg",
    imageAlt: "Casual breathable cotton kurti in warm neutral handloom weave",
    objectPosition: "top",
    isReferenceSample: true,
  },
];

export const WOMENS_TRADITIONAL_WEAR: GarmentItem[] = [
  {
    id: "pavadai-dhavani-half-saree",
    name: "Pavadai Dhavani / Half Saree",
    collection: "women",
    womenCategory: "pavadai",
    galleryCategories: ["Traditional Wear"],
    description:
      "Classic South Indian pleated silk skirts paired with custom-embroidered blouses and dhavanis.",
    imageSrc: "/images/garments/womens-pavadai-dhavani.png",
    imageAlt: "Traditional South Indian Pavadai Dhavani half saree in burnt amber and champagne gold Kanjivaram silk",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "womens-long-frock",
    name: "Long Frock",
    collection: "women",
    womenCategory: "frocks",
    galleryCategories: ["Traditional Wear"],
    description:
      "Floor-length ethnic gowns crafted from Kanjivaram and Banarasi silks with bespoke yokes.",
    imageSrc: "/images/garments/womens-long-frock.png",
    imageAlt: "Floor-length South Indian silk long frock in warm mocha brown and gold zari border",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "womens-lehenga-choli",
    name: "Lehenga Choli",
    collection: "women",
    womenCategory: "lehenga",
    galleryCategories: ["Traditional Wear", "Bridal"],
    description:
      "Celebratory panelled skirts, hand-worked cholis, and gossamer dupattas tailored for weddings.",
    imageSrc: "/images/garments/womens-lehenga-choli.png",
    imageAlt: "Bespoke South Indian lehenga choli in warm ivory and champagne gold raw silk",
    objectPosition: "top",
    isReferenceSample: true,
  },
];

export const GIRLS_COLLECTION_ITEMS: GarmentItem[] = [
  {
    id: "girls-pattu-pavadai",
    name: "Pattu Pavadai",
    collection: "girls",
    galleryCategories: ["Girls' Wear", "Traditional Wear"],
    badge: "Signature Silk",
    detailNote: "Bespoke Tailoring",
    description:
      "Traditional pure silk skirt and matching embroidered blouse with rich gold zari borders.",
    imageSrc: "/images/garments/girls-pattu-pavadai.png",
    imageAlt: "Young South Indian girl wearing a traditional magenta pattu pavadai silk skirt and blouse",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "girls-half-saree",
    name: "Girls' Half Saree",
    collection: "girls",
    galleryCategories: ["Girls' Wear", "Traditional Wear"],
    badge: "Festive Classic",
    detailNote: "Custom Drape Fit",
    description:
      "Graceful Langa Voni sets crafted in lightweight tissue and Kanchipuram silk for coming-of-age celebrations.",
    imageSrc: "/images/garments/girls-half-saree.png",
    imageAlt: "South Indian girl wearing a traditional Langa Voni half saree in jewel-toned silk with zari border",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "girls-designer-frock",
    name: "Designer Girls' Frock",
    collection: "girls",
    galleryCategories: ["Girls' Wear"],
    detailNote: "Soft Cotton Lining",
    description:
      "Contemporary flared silhouettes blending handloom brocade with effortless comfort for receptions and parties.",
    imageSrc: "/images/garments/girls-designer-frock.png",
    imageAlt: "Young South Indian girl wearing an elegant designer ethnic frock in champagne silk",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "girls-lehenga",
    name: "Girls' Lehenga",
    collection: "girls",
    galleryCategories: ["Girls' Wear"],
    detailNote: "Handcrafted Details",
    description:
      "Twirl-worthy festive lehengas paired with hand-finished cholis and sheer organza dupattas.",
    imageSrc: "/images/garments/girls-lehenga.png",
    imageAlt: "Young South Indian girl wearing a festive burnt amber and gold silk lehenga choli",
    objectPosition: "top",
    isReferenceSample: true,
  },
];

export const KIDS_GIRLS_ONLY_ITEMS: GarmentItem[] = [
  {
    id: "kids-pavadai",
    name: "Kids' Pavadai",
    collection: "kids",
    galleryCategories: ["Kids' Girls' Wear", "Traditional Wear"],
    detailNote: "Girls Only • Soft Waistband",
    description:
      "Featherlight silk pavadai sets with soft elasticated waistbands for effortless movement and comfort.",
    imageSrc: "/images/garments/kids-pavadai.png",
    imageAlt: "Little South Indian girl wearing a traditional kids pattu pavadai in soft pastel silk",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "kids-baby-frock",
    name: "Baby Frock",
    collection: "kids",
    galleryCategories: ["Kids' Girls' Wear"],
    detailNote: "Girls Only • Mulmul Lining",
    description:
      "Heirloom-quality baby girl frocks with breathable cotton-mulmul interiors and delicate hand-smocking.",
    imageSrc: "/images/garments/kids-baby-frock.png",
    imageAlt: "Baby girl wearing a handmade silk baby frock with soft cotton lining and delicate smocking",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "kids-anarkali",
    name: "Kids' Anarkali",
    collection: "kids",
    galleryCategories: ["Kids' Girls' Wear"],
    badge: "Festive Favorite",
    detailNote: "Girls Only • Breathable Silk",
    description:
      "Flowing champagne gold and burnt amber silk Anarkali dresses tailored for joyous family celebrations.",
    imageSrc: "/images/garments/kids-anarkali.png",
    imageAlt: "Little South Indian girl wearing a festive champagne gold and amber silk Anarkali dress",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "kids-girls-ethnic-wear",
    name: "Girls' Ethnic Wear",
    collection: "kids",
    galleryCategories: ["Kids' Girls' Wear"],
    detailNote: "Girls Only • Custom Sizing",
    description:
      "Playful yet refined kurti-sharara and festive ethnic co-ord sets designed exclusively for young girls.",
    imageSrc: "/images/garments/kids-girls-ethnic-wear.png",
    imageAlt: "Young girl wearing a festive ethnic kurti and sharara set in warm terracotta handloom silk",
    objectPosition: "top",
    isReferenceSample: true,
  },
];

export const BRIDAL_STUDIO_ITEMS: GarmentItem[] = [
  {
    id: "bridal-front-view",
    name: "Bridal Blouse — Front View",
    collection: "bridal",
    galleryCategories: ["Bridal", "Blouses"],
    description:
      "Contoured princess-cut or katori structuring with custom neckline depth, ensuring clean drape and poised support beneath bridal necklaces.",
    imageSrc: "/images/bridal/bridal-front-view.png",
    imageAlt: "South Indian bridal blouse front view in rich mocha brown silk with gold zari piping",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "bridal-back-neck",
    name: "Bridal Blouse — Back-Neck Design",
    collection: "bridal",
    galleryCategories: ["Bridal", "Blouses"],
    description:
      "Architectural temple arches, keyholes, and scalloped silhouettes finished with handcrafted latkans and precision hook-and-eye closures.",
    imageSrc: "/images/bridal/bridal-back-neck.png",
    imageAlt: "Ornate South Indian bridal blouse back-neck design with scalloped arch and gold embroidery",
    objectPosition: "top",
    isReferenceSample: true,
  },
  {
    id: "bridal-maggam-detail",
    name: "Maggam-Work Close-Up",
    collection: "bridal",
    galleryCategories: ["Bridal", "Handwork"],
    description:
      "Intricate needlework crafted on a traditional wooden frame, layering antique dabka, cutdana, and pearl clusters for sculptural richness.",
    imageSrc: "/images/bridal/bridal-maggam-detail.jpg",
    imageAlt: "Close-up of traditional South Indian maggam-work embroidery with raised zardosi coils and pearls",
    objectPosition: "center",
    isReferenceSample: true,
  },
  {
    id: "bridal-aari-detail",
    name: "Aari / Embroidery Close-Up",
    collection: "bridal",
    galleryCategories: ["Bridal", "Handwork"],
    description:
      "Fluid chain-stitch artistry rendering botanicals, peacocks, and temple motifs in silk resham threads that lie supple against the skin.",
    imageSrc: "/images/bridal/bridal-aari-detail.png",
    imageAlt: "Close-up of fine aari chain-stitch lotus and paisley embroidery on silk",
    objectPosition: "center",
    isReferenceSample: true,
  },
  {
    id: "bridal-zari-detail",
    name: "Zari / Detail-Work Close-Up",
    collection: "bridal",
    galleryCategories: ["Bridal", "Handwork"],
    description:
      "Luminous metallic zari borders, kasab accents, and custom sleeve cuffs calibrated to echo the weave and tone of Kanjeevaram silk.",
    imageSrc: "/images/bridal/bridal-zari-detail.jpg",
    imageAlt: "Macro view of gold zari threadwork and kasab borders on handloom silk",
    objectPosition: "center",
    isReferenceSample: true,
  },
  {
    id: "bridal-coordinated-styling",
    name: "Coordinated Bridal Styling",
    collection: "bridal",
    galleryCategories: ["Bridal"],
    badge: "By Owner Approval",
    description:
      "Harmonized blouse, saree border, and trousseau coordination—available when confirmed during your bridal consultation.",
    imageSrc: "/images/bridal/bridal-coordinated-styling.jpg",
    imageAlt: "Coordinated South Indian bridal blouse and Kanjivaram silk saree flat-lay",
    objectPosition: "center",
    isReferenceSample: true,
  },
];

export const STUDIO_SUPPORTING_VISUALS = [
  {
    id: "saree-pre-pleating-visual",
    title: "Saree Pre-Pleating & Box Folding",
    imageSrc: "/images/services/saree-pre-pleating.png",
    imageAlt: "Neatly pre-pleated and folded South Indian silk sarees with gold zari borders",
  },
  {
    id: "saree-fall-edging-visual",
    title: "Saree Fall Stitching & Edging",
    imageSrc: "/images/services/saree-fall-edging.jpg",
    imageAlt: "Fine hand-finished saree fall stitching and pico edging on silk saree border",
  },
  {
    id: "tailoring-workspace-visual",
    title: "Tailoring Workspace",
    imageSrc: "/images/services/tailoring-workspace.jpg",
    imageAlt: "Clean South Indian boutique tailoring workspace with sewing machine and folded silks",
  },
  {
    id: "measuring-pattern-prep-visual",
    title: "Measuring & Pattern Preparation",
    imageSrc: "/images/services/measuring-pattern-prep.svg",
    imageAlt: "Bespoke pattern drafting table with measuring tape, chalk, and paper blouse patterns",
  },
  {
    id: "fabric-textile-texture-visual",
    title: "Handloom Silk & Textile Textures",
    imageSrc: "/images/services/fabric-textile-texture.svg",
    imageAlt: "Close-up of rich South Indian handloom Kanjivaram silk and zari border weave",
  },
  {
    id: "embroidery-handwork-visual",
    title: "Embroidery & Handwork Craft",
    imageSrc: "/images/services/embroidery-handwork-closeup.png",
    imageAlt: "Close-up of artisan hand embroidery frame with silk threads, beads, and zari needles",
  },
] as const;

export const SERVICES_CATALOG: ServiceItem[] = [
  {
    id: "bridal-blouse-stitching",
    name: "Bridal Blouse Stitching",
    category: "blouse",
    badge: "Eligible for 50% Pre-Pleating Offer",
    description:
      "Bespoke bridal blouse pattern drafting, lining, and embroidery coordination tailored to your exact measurements.",
    imageSrc: "/images/garments/womens-bridal-blouse.png",
    imageAlt: "Bridal blouse stitching showcase",
    isConfirmedByOwner: false,
  },
  {
    id: "designer-blouse-stitching",
    name: "Designer Blouse Stitching",
    category: "blouse",
    description:
      "Custom necklines, princess-cut structures, boat necks, puff sleeves, and statement back designs.",
    imageSrc: "/images/garments/womens-designer-back-neck-blouse.png",
    imageAlt: "Designer blouse stitching showcase",
    isConfirmedByOwner: false,
  },
  {
    id: "custom-blouse-stitching",
    name: "Custom Blouse Stitching",
    category: "blouse",
    description:
      "Everyday and festive silk blouses stitched with comfortable cotton lining and concealed seam finishes.",
    imageSrc: "/images/garments/womens-traditional-silk-blouse.png",
    imageAlt: "Custom silk blouse stitching",
    isConfirmedByOwner: false,
  },
  {
    id: "churidar-salwar-stitching",
    name: "Churidar / Salwar Stitching",
    category: "women",
    description:
      "Custom-fitted Anarkali, straight-cut, A-line, and Punjabi salwar suits tailored to personal ease preferences.",
    imageSrc: "/images/garments/churidar-anarkali.jpg",
    imageAlt: "Churidar and salwar stitching",
    isConfirmedByOwner: false,
  },
  {
    id: "kurti-stitching",
    name: "Kurti Stitching",
    category: "women",
    description:
      "Tailored straight, A-line, flared, long, and casual cotton kurtis cut for clean posture and breathability.",
    imageSrc: "/images/garments/kurti-straight-cut.png",
    imageAlt: "Custom kurti stitching",
    isConfirmedByOwner: false,
  },
  {
    id: "pavadai-dhavani-stitching",
    name: "Pavadai Dhavani Stitching",
    category: "women",
    description:
      "Pleated half-saree skirts with matched blouses and dhavani finishing for festive and ceremony wear.",
    imageSrc: "/images/garments/womens-pavadai-dhavani.png",
    imageAlt: "Pavadai dhavani half saree stitching",
    isConfirmedByOwner: false,
  },
  {
    id: "girls-clothing-stitching",
    name: "Girls' Clothing Stitching",
    category: "girls",
    description:
      "Custom pattu pavadai, girls' half sarees, designer frocks, and lehengas with adjustable seam allowances.",
    imageSrc: "/images/garments/girls-pattu-pavadai.png",
    imageAlt: "Girls pattu pavadai stitching",
    isConfirmedByOwner: false,
  },
  {
    id: "kids-girls-wear-stitching",
    name: "Kids' Girls' Wear Stitching",
    category: "girls",
    description:
      "Female children's wear only—soft-lined kids' pavadai, baby frocks, kids' Anarkalis, and ethnic sets.",
    imageSrc: "/images/garments/kids-anarkali.png",
    imageAlt: "Kids girls Anarkali stitching",
    isConfirmedByOwner: false,
  },
  {
    id: "alterations",
    name: "Alterations",
    category: "tailoring",
    description:
      "Thoughtful garment resizing, sleeve and neckline adjustments, and fitting refinements for existing outfits.",
    imageSrc: "/images/services/tailoring-workspace.jpg",
    imageAlt: "Tailoring alterations workspace",
    isConfirmedByOwner: false,
  },
  {
    id: "saree-pre-pleating",
    name: "Saree Pre-Pleating",
    category: "saree",
    badge: "50% OFF with Bridal Blouse Stitching",
    description:
      "Crisp, ready-to-drape box folding and steam-pressed pleats tailored to your height and preferred pallu width.",
    imageSrc: "/images/services/saree-pre-pleating.png",
    imageAlt: "Neatly pre-pleated silk sarees",
    isConfirmedByOwner: false,
  },
  {
    id: "saree-fall-stitching",
    name: "Saree Fall Stitching / Edging",
    category: "saree",
    description:
      "Colour-matched saree fall attachment and delicate pico edging for clean drape and border protection.",
    imageSrc: "/images/services/saree-fall-edging.jpg",
    imageAlt: "Saree fall stitching and pico edging",
    isConfirmedByOwner: false,
  },
  {
    id: "custom-measurements",
    name: "Custom Measurements",
    category: "tailoring",
    description:
      "Individual measurement sessions with preserved revision history linked to each bespoke order.",
    imageSrc: "/images/services/measuring-pattern-prep.svg",
    imageAlt: "Measuring and pattern preparation",
    isConfirmedByOwner: false,
  },
];

export const ALL_GALLERY_ITEMS: GarmentItem[] = [
  ...WOMENS_DESIGNER_BLOUSES,
  ...WOMENS_CHURIDAR_SALWAR,
  ...WOMENS_KURTIS,
  ...WOMENS_TRADITIONAL_WEAR,
  ...GIRLS_COLLECTION_ITEMS,
  ...KIDS_GIRLS_ONLY_ITEMS,
  ...BRIDAL_STUDIO_ITEMS,
];
