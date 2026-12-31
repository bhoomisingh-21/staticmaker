// Ad templates drawn in code (HTML + CSS), never by an image model.
// Every template copies a real, proven static-ad FORMAT from the swipe file
// (see the "Static Ads Funnel Board" doc: ad numbers are in `inspired`), and fills it
// with the user's own product photo, prices, brand colours and words.

export type Stage = "tofu" | "mofu" | "bofu";
export type Size = "1:1" | "4:5" | "9:16";
export type Lang = "en" | "hl" | "hi";

export const DIMS: Record<Size, [number, number]> = { "1:1": [1080, 1080], "4:5": [1080, 1350], "9:16": [1080, 1920] };

// How a field is edited in /make:
//   text = one line, long = a paragraph, list = one item per line
export type Field = { key: string; label: string; kind?: "text" | "long" | "list"; hint?: string };

export type Brand = {
  name: string;
  logo?: string;      // image address the browser can draw (already proxied)
  primary: string;    // the brand's main colour
  second: string;     // a second brand colour
  ink: string;        // darkest brand colour (text)
  paper: string;      // lightest brand colour (backgrounds)
  site?: string;      // yourbrand.in, shown in a few formats
};

export type Product = {
  name: string;
  image: string;      // product photo the browser can draw (already proxied or a data: URL)
  cut?: boolean;      // the image is a cut-out (transparent background): draw it with no box behind it
  gift?: string;      // a free gift's cut-out, drawn beside the product where the layout has a product spot
  scale?: number;     // drawn bigger/smaller than the format designed it (asked for in chat)
  ar?: number;        // the product's own shape (width / height of the cut-out), so its spot can be fitted to it
  price?: number | null;
  was?: number | null; // MRP / compare-at price, only if higher than price
};

export type AdData = {
  brand: Brand;
  product: Product;
  photo?: string;     // optional lifestyle photo (uploaded or from the AI photoshoot)
  remix?: string;     // a remixed picture of the whole ad with this product and no words (Remix this template): it is the
                      // background, and only the words, labels and logo are drawn on top
  remixBg?: boolean;  // the remix is only a restyled background: the product layers are still drawn on top
  bare?: boolean;     // draw only the template's own background and shapes (no words, labels, logo or product): what a remix starts from
  t: Record<string, string>; // the template's own words, keyed by Field.key
  lang: Lang;
  adj?: Adj;          // the smart layout's changes for this product (sizes, moves, colours), in % of the ad
};

// Smart layout: small, safe changes to one coded template so it suits this product. pro = the product spot
// (s = scale around its base, dx/dy = move); L = per layer by index (move, text scale, colour, hide).
export type Adj = { pro?: { s?: number; dx?: number; dy?: number }; L?: Record<number, { dx?: number; dy?: number; s?: number; c?: string; hide?: boolean }>; by?: string };

// Groups used by the gallery's filter chips
export type Group = "native" | "notes" | "proof" | "compare" | "offer" | "letter";
export const GROUPS: Record<Group, string> = {
  native: "Screenshots & apps",
  notes: "Notes, posters & doodles",
  proof: "Reviews & results",
  compare: "Comparisons",
  offer: "Offers & urgency",
  letter: "Brand letters & news",
};

export type Template = {
  id: string;
  name: string;
  stage: Stage;
  group: Group;
  inspired: number[];   // ad numbers in the funnel board doc
  why: string;          // one line: why this format works
  tip?: string;         // honesty note shown in the editor (e.g. "use a real review")
  usesPhoto?: boolean;  // looks best with a lifestyle photo
  fields: Field[];
  // Sample words. {product} {brand} {price} {was} {off} {site} are filled in from the user's product.
  sample: { en: Record<string, string>; hl: Record<string, string> };
  render: (d: AdData, w: number, h: number) => string;
  // Library statics drawn in code (lib/statics): their own shape, tone tags and the picture they copy
  size?: Size;
  fit?: string[];
  fam?: string[];
  cat?: string;
  libStage?: string;
  thumb?: string;
  spec?: { L: { t: string; b: (number | undefined)[]; k?: string; c?: string }[]; w: Record<string, string> }; // a coded library layout's layers (for the smart layout)
};
