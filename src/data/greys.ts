export const GREY_STOPS = [
  { name: "Light grey", hex: "#8B949C" },
  { name: "Medium grey", hex: "#555E66" },
  { name: "Saved grey", hex: "#343B41" },
  { name: "Charcoal", hex: "#21292E" },
  { name: "Black", hex: "#000000" },
] as const;

export const DEFAULT_GREY = "#343B41";
export const GREY_STORAGE_KEY = "arhan-quotation-grey";

export type GreyStop = (typeof GREY_STOPS)[number];

function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number) {
  return `#${[r, g, b]
    .map((channel) => Math.round(channel).toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()}`;
}

export function defaultGreyPosition() {
  const index = GREY_STOPS.findIndex((stop) => stop.hex.toUpperCase() === DEFAULT_GREY);
  return index < 0 ? 0.5 : index / (GREY_STOPS.length - 1);
}

export function greyAt(position: number) {
  const max = GREY_STOPS.length - 1;
  const scaled = Math.min(1, Math.max(0, position)) * max;
  const index = Math.min(max - 1, Math.floor(scaled));
  const t = scaled - index;
  const from = hexToRgb(GREY_STOPS[index].hex);
  const to = hexToRgb(GREY_STOPS[index + 1].hex);
  return rgbToHex(
    from[0] + (to[0] - from[0]) * t,
    from[1] + (to[1] - from[1]) * t,
    from[2] + (to[2] - from[2]) * t,
  );
}

export function positionForHex(hex: string) {
  const target = hex.toUpperCase();
  const exact = GREY_STOPS.findIndex((stop) => stop.hex.toUpperCase() === target);
  if (exact >= 0) return exact / (GREY_STOPS.length - 1);
  return defaultGreyPosition();
}

export function loadSavedGrey() {
  try {
    const raw = localStorage.getItem(GREY_STORAGE_KEY);
    if (!raw) {
      return { position: defaultGreyPosition(), hex: DEFAULT_GREY };
    }
    const parsed = JSON.parse(raw) as { position?: number; hex?: string };
    if (typeof parsed.position === "number" && typeof parsed.hex === "string") {
      return { position: parsed.position, hex: parsed.hex };
    }
  } catch {
    /* ignore */
  }
  return { position: defaultGreyPosition(), hex: DEFAULT_GREY };
}

export function saveGrey(position: number, hex: string) {
  localStorage.setItem(GREY_STORAGE_KEY, JSON.stringify({ position, hex }));
}

export function applyQuotationGrey(hex: string) {
  document.documentElement.style.setProperty("--quotation-grey", hex);
}
