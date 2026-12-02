// Central place for all business details. Edit these values to update the whole site.

export const site = {
  name: "Roaming Giants Safari",
  tagline: "Discover the Wild. Experience the Giants.",
  country: "Sri Lanka",
  // TODO: replace with your real details
  phoneDisplay: "+94 71 145 0094",
  phoneHref: "tel:+94711450094",
  whatsappNumber: "94711450094", // international format, digits only — used for WhatsApp links
  email: "hello@roaminggiantssafari.lk",
  address: "Habarana Junction, North Central Province, Sri Lanka",
  hours: "Daily · 5:00 AM – 7:00 PM",
  social: {
    facebook: "#",
    instagram: "#",
    tripadvisor: "#",
  },
};

export const navLinks = [
  { id: "home", label: "Home" },
  { id: "about", label: "About Us" },
  { id: "packages", label: "Packages" },
  { id: "gallery", label: "Gallery" },
  { id: "booking", label: "Booking" },
  { id: "contact", label: "Contact" },
] as const;

export type SafariPackage = {
  id: string;
  name: string;
  park: string;
  duration: string;
  time: string;
  price: number; // USD per jeep
  badge?: string;
  highlights: string[];
  accent: string;
};

// TODO: replace prices and details with your real offers
export const packages: SafariPackage[] = [
  {
    id: "sunrise",
    name: "Sunrise Safari",
    park: "Minneriya National Park",
    duration: "Half day · 4 hrs",
    time: "5:30 AM – 9:30 AM",
    price: 65,
    highlights: [
      "Misty dawn over the tank",
      "Herds at the water's edge",
      "Bird watching & tea break",
    ],
    accent: "#ffb627",
  },
  {
    id: "gathering",
    name: "The Gathering Sunset",
    park: "Minneriya & Kaudulla",
    duration: "Half day · 4 hrs",
    time: "2:00 PM – 6:30 PM",
    price: 75,
    badge: "Most popular",
    highlights: [
      "Witness hundreds of elephants",
      "Golden-hour photography",
      "Expert tracker guide",
    ],
    accent: "#ff7a1a",
  },
  {
    id: "fullday",
    name: "Full-Day Wild Explorer",
    park: "Hurulu Eco Park & Kaudulla",
    duration: "Full day · 10 hrs",
    time: "6:00 AM – 4:00 PM",
    price: 140,
    highlights: [
      "Two parks in one day",
      "Picnic lunch in the wild",
      "Leopard & sloth bear chances",
    ],
    accent: "#7ed957",
  },
  {
    id: "photo",
    name: "Private Photo Safari",
    park: "Park of your choice",
    duration: "Flexible · up to 6 hrs",
    time: "You choose",
    price: 180,
    highlights: [
      "Private modified jeep",
      "Photographer-guide on board",
      "Bean bags & camera mounts",
    ],
    accent: "#4fd1c5",
  },
];

export const gallery = [
  { src: "/images/gallery-1.jpg", title: "Giants at the tank", tone: ["#f7a440", "#3b2a14"] },
  { src: "/images/gallery-2.jpg", title: "Open-top jeep adventure", tone: ["#7ed957", "#10240f"] },
  { src: "/images/gallery-3.jpg", title: "Mother & calf", tone: ["#ff7a1a", "#2b1208"] },
  { src: "/images/gallery-4.jpg", title: "The Gathering", tone: ["#ffd166", "#33270a"] },
  { src: "/images/gallery-5.jpg", title: "Golden hour herd", tone: ["#ff9f43", "#2a1505"] },
  { src: "/images/gallery-6.jpg", title: "Close encounter", tone: ["#4fd1c5", "#082322"] },
  { src: "/images/gallery-7.jpg", title: "Through the lens", tone: ["#a3e635", "#16210a"] },
  { src: "/images/gallery-8.jpg", title: "Sunset trails", tone: ["#fb923c", "#2a1306"] },
];
