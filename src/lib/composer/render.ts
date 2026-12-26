import type { ChibiConfig } from "../svg/types";
import { characterUrl, configKey, layerConfig } from "./character-config";
import { type Composition } from "./layout";
import { GifWriter } from "./gif";

const svgCache = new Map<string, Promise<string>>();
async function characterSvg(config: ChibiConfig) {
  const key = configKey(config);
  let pending = svgCache.get(key);
  if (!pending) {
    pending = fetch(characterUrl(config)).then(async response => {
      if (!response.ok) throw new Error("Could not load character artwork.");
      return response.text();
    }).catch(error => { svgCache.delete(key); throw error; });
    svgCache.set(key, pending);
  }
  return pending;
}
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not decode image."));
    image.src = src;
  });
}

/** Sample the browser's implementation of the original SVG CSS animations. */
async function createSampler(config: ChibiConfig) {
  const source = await characterSvg(config);
  const parsed = new DOMParser().parseFromString(source, "image/svg+xml");
  if (parsed.querySelector("parsererror")) throw new Error("Invalid character SVG.");
  const host = document.createElement("div");
  host.style.cssText = "position:fixed;left:-10000px;top:0;width:240px;height:240px;pointer-events:none";
  const shadow = host.attachShadow({ mode: "open" });
  const svg = document.importNode(parsed.documentElement, true) as unknown as SVGSVGElement;
  shadow.append(svg);
  document.body.append(host);
  // Force style resolution before collecting CSS animations.
  svg.getBoundingClientRect();
  const animations = svg.getAnimations({ subtree: true });
  if (!animations.length && config.speed !== "still") { host.remove(); throw new Error("The browser could not initialize character animations."); }
  animations.forEach(animation => animation.pause());
  return {
    dispose: () => host.remove(),
    async frame(time: number) {
      animations.forEach(animation => { animation.currentTime = time; });
      const clone = svg.cloneNode(true) as SVGSVGElement;
      const originalNodes = [svg, ...svg.querySelectorAll<SVGElement>("*")];
      const clonedNodes = [clone, ...clone.querySelectorAll<SVGElement>("*")];
      originalNodes.forEach((node, index) => {
        if (!node.matches(".chibi-character,.left-leg,.right-leg,.leg-left,.leg-right,.chibi-body,.head-group,.mascot-tail,.motion-lines,.motion-left,.motion-right")) return;
        const style = getComputedStyle(node);
        const target = clonedNodes[index];
        target.style.animation = "none";
        target.style.transform = style.transform;
        target.style.transformOrigin = style.transformOrigin;
        target.style.transformBox = "view-box";
        target.style.opacity = style.opacity;
        target.style.filter = style.filter;
      });
      clone.querySelectorAll("style").forEach(node => node.remove());
      const blob = new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml" });
      const url = URL.createObjectURL(blob);
      try { return await loadImage(url); } finally { URL.revokeObjectURL(url); }
    },
  };
}

export const EXPORT_FRAME_MS = 100;
export const EXPORT_FRAMES = 60;

export async function exportComposition(
  layout: Composition, bannerHeight: number, banner: HTMLImageElement | HTMLCanvasElement,
  onProgress: (progress: number) => void,
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = layout.width; canvas.height = layout.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas is unavailable in this browser.");
  const samplers = new Map<string, Awaited<ReturnType<typeof createSampler>>>();
  try {
    for (const { placement } of layout.characters) {
      const config = layerConfig(placement);
      const key = configKey(config);
      if (!samplers.has(key)) samplers.set(key, await createSampler(config));
    }
    const gif = new GifWriter(canvas.width, canvas.height);
    for (let i = 0; i < EXPORT_FRAMES; i++) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(banner, 0, layout.top, layout.width, bannerHeight);
      const frames = new Map<string, HTMLImageElement>();
      for (const [id, sampler] of samplers) frames.set(id, await sampler.frame(i * EXPORT_FRAME_MS));
      for (const { placement, left, y } of layout.characters) {
        ctx.drawImage(frames.get(configKey(layerConfig(placement)))!, left, y, placement.size, placement.size);
      }
      gif.addFrame(ctx.getImageData(0, 0, canvas.width, canvas.height).data, EXPORT_FRAME_MS);
      onProgress(Math.round((i + 1) / EXPORT_FRAMES * 100));
      // Yield to paint progress and keep the editor responsive.
      await new Promise(resolve => setTimeout(resolve, 0));
    }
    return gif.finish();
  } finally { samplers.forEach(sampler => sampler.dispose()); }
}

export function createSampleBanner() {
  const canvas = document.createElement("canvas");
  canvas.width = 900; canvas.height = 260;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createLinearGradient(0, 0, 900, 260);
  gradient.addColorStop(0, "#183a46"); gradient.addColorStop(0.55, "#315f65"); gradient.addColorStop(1, "#74638b");
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 900, 260);
  ctx.strokeStyle = "#ffffff18";
  for (let x = 0; x < 900; x += 28) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 260); ctx.stroke(); }
  for (let y = 0; y < 260; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(900, y); ctx.stroke(); }
  ctx.fillStyle = "#a9e9d5"; ctx.font = "600 15px sans-serif"; ctx.fillText("✦  CHIBI WORLD STUDIO", 38, 51);
  ctx.fillStyle = "#f0f7f6"; ctx.font = "bold 44px sans-serif"; ctx.fillText("Hello, GitHub!", 36, 112);
  ctx.fillStyle = "#d0e5e4"; ctx.font = "18px sans-serif"; ctx.fillText("A little corner of the internet", 39, 148);
  return canvas;
}

