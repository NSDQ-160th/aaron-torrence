export type Lane = "storyboard" | "film" | "still" | "web" | "name";

export interface Frame {
  src: string;
  alt: string;
  caption: string;
}

export interface Action {
  href: string;
  label: string;
  download?: boolean;
  external?: boolean;
}

export interface Piece {
  slug: string;
  lane: Lane;
  title: string;
  meta: string;
  summary: string;
  tags: string[];
  image: string;
  alt: string;
  width: number;
  height: number;
  plateClass?: string;
  storyMeta: string;
  paragraphs: string[];
  heroClass?: string;
  actions?: Action[];
  frames?: Frame[];
}

export const pieces: Piece[] = [
  {
    slug: "health-wellness",
    lane: "storyboard",
    title: "Visual Systems for Health & Wellness",
    meta: "Storyboard · 2026",
    summary:
      "A seven-page storyboard for visual systems aimed at fitness, physical therapy, hormone therapy, and weight-loss clinics.",
    tags: ["Storyboard", "Visual systems", "Motion"],
    image: "/files/health-wellness-storyboard.jpg",
    alt: "Storyboard cover: Visual Systems for Health and Wellness",
    width: 1800,
    height: 1012,
    storyMeta: "Storyboard · Capstone · 2026",
    paragraphs: [
      "The boards move in one pass: a home promise, an about frame, four concept clinics, a case study, motion and sound, a therapy-plan screen, and a contact frame. The clinic names inside the PDF are concepts for the storyboard.",
    ],
    actions: [
      {
        href: "/files/health-wellness-portfolio-storyboard.pdf",
        label: "Download the storyboard",
        download: true,
      },
      {
        href: "/files/health-wellness-portfolio-storyboard.pdf",
        label: "Open the PDF",
      },
    ],
  },
  {
    slug: "65-on-the-table",
    lane: "film",
    title: "65 on the table",
    meta: "Film · 2026 · Draft",
    summary:
      "A draft for review. One real still of an Irix 65mm on a Lumix. This is not a released film.",
    tags: ["Draft", "Camera study"],
    image: "/stills/irix-65.webp",
    alt: "Black and white still of an Irix 65mm lens on a Lumix, on a table",
    width: 1182,
    height: 665,
    storyMeta: "Film · Camera study · Draft for review",
    paragraphs: [
      "This chapter is a draft, not a finished film. The picture is a real frame: an Irix 65mm T1.5 on a Lumix, on a table. The closer frame is a crop of that same still. There is no moving cut yet. A reel file is what that needs.",
    ],
    frames: [
      {
        src: "/files/irix-65-lens.jpg",
        alt: "Crop of the same still, centered on the Irix 65mm T1.5 lens",
        caption: "Same still, cropped to the lens",
      },
    ],
  },
  {
    slug: "bare-trees",
    lane: "still",
    title: "Bare trees",
    meta: "Still · 2026 · Draft",
    summary:
      "A draft for review. The portrait, the branches, and the pack all come from one winter photograph.",
    tags: ["Draft", "One photograph"],
    image: "/stills/aaron-woods.webp",
    alt: "Aaron Torrence in a winter woods, bare trees behind him",
    width: 769,
    height: 1024,
    plateClass: "plate-portrait",
    heroClass: "story-hero-portrait",
    storyMeta: "Still · One photograph · Draft for review",
    paragraphs: [
      "This series is a draft for review. Every frame is the same photograph: Aaron in a winter woods, bare trees behind him. The large frame is the full picture. Branches is the sky above the hat. The pack is the jacket and strap at the bottom of that file. Separate photographs for a longer series are still to come.",
    ],
    frames: [
      {
        src: "/files/bare-trees-branches.jpg",
        alt: "Bare winter branches against a bright sky",
        caption: "Branches",
      },
      {
        src: "/files/bare-trees-gear.jpg",
        alt: "Jacket and pack strap from the same photograph",
        caption: "The pack",
      },
    ],
  },
  {
    slug: "kairos",
    lane: "web",
    title: "Kairos Rejuvenation",
    meta: "Web · 2026 · Hagerstown",
    summary:
      "The public website for the Hagerstown clinic: a home page, care paths, published pricing, and online booking.",
    tags: ["Website", "Booking", "Pricing"],
    image: "/files/kairos-home.jpg",
    alt: "Kairos Rejuvenation home page, with the clinic name and a way to book",
    width: 1440,
    height: 1500,
    plateClass: "plate-top",
    heroClass: "story-hero-top",
    storyMeta: "Web · Hagerstown · 2026",
    paragraphs: [
      "Aaron designed and built kairosrejuvenation.com. The home page leads with the clinic name, then the promise and a way to book. Medical, aesthetics, pricing, labs, and telehealth each have a page. Visits go to the clinic scheduler. Dr. Kristina Torrence is the Medical Director. These frames are the live site.",
    ],
    actions: [
      {
        href: "https://www.kairosrejuvenation.com",
        label: "Open the live site",
        external: true,
      },
    ],
    frames: [
      {
        src: "/files/kairos-services.jpg",
        alt: "Kairos services page",
        caption: "Services",
      },
      {
        src: "/files/kairos-pricing.jpg",
        alt: "Kairos pricing page with published rates",
        caption: "Pricing",
      },
    ],
  },
  {
    slug: "the-studio",
    lane: "name",
    title: "The studio",
    meta: "Working name · 2026 · Draft",
    summary: "A draft for review. A working name for the studio. The public name is still open.",
    tags: ["Draft", "Working name"],
    image: "/files/the-studio.jpg",
    alt: "Black card reading Working name, The studio",
    width: 1600,
    height: 1000,
    storyMeta: "Working name · Draft for review",
    paragraphs: [
      "This chapter is here so it can be reviewed while the public name is still open. There is no company URL yet, and the card is a stand-in, not a logo. Kairos Rejuvenation is a separate project and has its own chapter.",
    ],
  },
];

export function pieceBySlug(slug: string) {
  return pieces.find((piece) => piece.slug === slug);
}
