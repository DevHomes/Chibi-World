import { parseChibiParams } from "../svg/sanitize";
import { type ChibiConfig, type CharacterId, SUPPORTED_CHARACTERS } from "../svg/types";
import type { ChibiPlacement } from "./layout";

export const TRANSFER_KEY = "chibi-world:studio-transfer:v1";
export const STUDIO_KEY = "chibi-world:studio-state:v1";
export const LAYERS_KEY = "chibi-world:composer-layers:v1";

// Use the same parameter parser as /api/chibi for both storage and rendering.
export function configParams(config: ChibiConfig): URLSearchParams {
  const { char, theme, speed, ledge, vibe, size, colors, text } = config;
  return new URLSearchParams({ char, theme, speed, ledge, vibe, size, ...colors, text });
}

export function readConfig(value: unknown): ChibiConfig | null {
  if (!value || typeof value !== "object") return null;
  const input = value as Record<string, unknown>;
  const colors = input.colors as Record<string, unknown> | undefined;
  if (!colors || typeof colors !== "object") return null;
  const entries = {
    char: input.char, theme: input.theme, speed: input.speed, ledge: input.ledge,
    vibe: input.vibe, size: input.size, text: input.text,
    hair: colors.hair, outfit: colors.outfit, shoes: colors.shoes, skin: colors.skin,
  };
  if (Object.values(entries).some(v => typeof v !== "string")) return null;
  const params = new URLSearchParams(entries as Record<string, string>);
  const parsed = parseChibiParams(params);
  // Reject invalid values instead of silently importing a different character.
  if (Array.from(configParams(parsed)).some(([key, val]) => key !== "text" && params.get(key)?.toLowerCase() !== val)) return null;
  return parsed;
}

export function defaultLayerConfig(char: CharacterId): ChibiConfig {
  return parseChibiParams(new URLSearchParams({ char, theme: "transparent", ledge: "none" }));
}

export function layerConfig(layer: { character: CharacterId; config?: ChibiConfig }): ChibiConfig {
  return layer.config ?? defaultLayerConfig(layer.character);
}

export function characterUrl(config: ChibiConfig): string {
  const params = configParams(config);
  // Keep theme colors, speech and ledges while removing the background rectangle.
  params.set("background", "transparent");
  return `/api/chibi?${params.toString()}`;
}

export function configKey(config: ChibiConfig): string {
  return configParams(config).toString();
}

export function readLayers(value: unknown, limit: number): ChibiPlacement[] | null {
  if (!Array.isArray(value) || value.length > limit) return null;
  const layers: ChibiPlacement[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== "object") return null;
    const { id, character, x, offset, size } = entry;
    if (typeof id !== "string" || !id || layers.some(layer => layer.id === id) ||
      !SUPPORTED_CHARACTERS.includes(character) || !Number.isFinite(x) || x < 0 || x > 1 ||
      !Number.isFinite(offset) || !Number.isFinite(size) || size < 1 || size > 2000) return null;
    const config = entry.config === undefined ? undefined : readConfig(entry.config);
    if (config === null || (config && config.char !== character)) return null;
    layers.push({ id, character, x, offset, size, ...(config ? { config } : {}) });
  }
  return layers;
}
