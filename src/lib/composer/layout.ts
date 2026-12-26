import { LEDGE_Y, type CharacterId, type ChibiConfig } from "../svg/types";

export interface ChibiPlacement {
  id: string;
  character: CharacterId;
  /** Omitted for ordinary Composer characters, which use transparent defaults. */
  config?: ChibiConfig;
  /** Center as a fraction of banner width. */
  x: number;
  /** Offset from the banner edge, in output pixels. */
  offset: number;
  /** Width of the original 240-unit SVG viewport, in pixels. */
  size: number;
}

export interface Composition {
  width: number;
  height: number;
  top: number;
  bottom: number;
  characters: { placement: ChibiPlacement; left: number; y: number; scale: number }[];
}

export const MAX_WIDTH = 1000;
export const MAX_HEIGHT = 600;
export const MAX_FILE_BYTES = 12 * 1024 * 1024;
export const MAX_CHARACTERS = 8;

export function bannerDimensions(width: number, height: number) {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1)
    throw new Error("Invalid image dimensions.");
  const scale = Math.min(1, MAX_WIDTH / width, MAX_HEIGHT / height);
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

export function layoutComposition(width: number, height: number, placements: ChibiPlacement[]): Composition {
  // Artwork occupies approximately y=40..210 of the original 240-unit viewport.
  const raw = placements.map(placement => {
    const scale = placement.size / 240;
    return { placement, left: placement.x * width - placement.size / 2,
      y: height + placement.offset - LEDGE_Y * scale, scale };
  });
  const top = Math.ceil(Math.max(0, ...raw.map(c => -(c.y + (c.placement.config?.text ? 0 : 34) * c.scale))));
  const bottom = Math.ceil(Math.max(0, ...raw.map(c => c.y + 216 * c.scale - height)));
  return { width, height: top + height + bottom, top, bottom,
    characters: raw.map(c => ({ ...c, y: c.y + top })) };
}

export function spreadCharacters(items: ChibiPlacement[], spacing: number): ChibiPlacement[] {
  const step = Math.min(spacing, 0.9 / Math.max(1, items.length - 1));
  return items.map((item, index) => ({ ...item, x: 0.5 + (index - (items.length - 1) / 2) * step }));
}

export function validateImageFile(file: { type: string; size: number }) {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type))
    throw new Error("Choose a PNG, JPEG, or WebP image.");
  if (file.size > MAX_FILE_BYTES || file.size === 0)
    throw new Error("Choose a nonempty image smaller than 12 MB.");
}

/** Keep the visible artwork inside the banner while allowing transparent SVG margins to overhang. */
export function centerBounds(width: number, size: number) {
  const margin = Math.min(0.5, size * 0.26 / width);
  return { min: margin, max: 1 - margin };
}
/** At the minimum, the character's sitting point aligns with the banner top. */
export function sittingBounds(height: number) {
  return { min: -height, max: 80 };
}

export function fitPlacement(item: ChibiPlacement, width: number, height: number): ChibiPlacement {
  const size = Math.min(item.size, Math.max(1, Math.floor(width / 0.52)));
  const { min, max } = centerBounds(width, size);
  const offsetBounds = sittingBounds(height);
  return { ...item, size, x: Math.max(min, Math.min(max, item.x)),
    offset: Math.max(offsetBounds.min, Math.min(offsetBounds.max, item.offset)) };
}
