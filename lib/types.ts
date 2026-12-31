export type EventItem = {
  id: string;
  title: string;
  kind: "own" | "partner";
  status: "past" | "upcoming";
  dateLabel: string;
  startsOn: string | null;
  location: string;
  format: string;
  summary: string;
  description: string;
  facts: [string, string][];
  link: string | null;
  posterUrl?: string | null;
};

export type TeamMember = {
  name: string;
  role: string;
  color: string;
  photo: string | null;
  photoPosition: string | null;
};

export type SiteStats = {
  community: number;
  builders: number;
  workshops: number;
  partnerships: number;
};

export type Product = {
  id: string;
  name: string;
  category: "tshirts" | "hoodies" | "accessories" | "stickers";
  pricePaise: number;
  description: string;
  sizes: string[];
  colors: { name: string; hex: string }[];
  images: string[];
  stock: number | null;
};
