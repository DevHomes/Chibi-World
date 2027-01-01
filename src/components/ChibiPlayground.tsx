"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { readConfig, STUDIO_KEY, TRANSFER_KEY } from "@/lib/composer/character-config";
import {
  Check,
  ArrowRight,
  Code2,
  Copy,
  FileCode2,
  Moon,
  RotateCcw,
  Shuffle,
  Sparkles,
  Sun,
  SunMoon,
  X,
} from "lucide-react";
import {
  CHARACTER_INFO,
  DEFAULT_COLORS,
  type CharacterId,
  type LedgeId,
  MAX_TEXT_LENGTH,
  SIZE_DIMENSIONS,
  type SizeId,
  SPEED_DURATIONS,
  type SpeedId,
  SUPPORTED_CHARACTERS,
  SUPPORTED_SIZES,
  SUPPORTED_VIBES,
  type ThemeId,
  VIBE_PRESETS,
  type VibeId,
} from "@/lib/svg/types";

const THEME_OPTIONS: { id: ThemeId; label: string }[] = [
  { id: "dark", label: "Dark" },
  { id: "light", label: "Light" },
  { id: "transparent", label: "Transparent" },
];

const SPEED_OPTIONS: { id: SpeedId; label: string; meta: string }[] = [
  { id: "slow", label: "Slow", meta: `${SPEED_DURATIONS.slow}s` },
  { id: "normal", label: "Normal", meta: `${SPEED_DURATIONS.normal}s` },
  { id: "fast", label: "Fast", meta: `${SPEED_DURATIONS.fast}s` },
  { id: "still", label: "Still", meta: "0s" },
];

const LEDGE_OPTIONS: { id: LedgeId; label: string }[] = [
  { id: "line", label: "Line" },
  { id: "shelf", label: "Shelf" },
  { id: "none", label: "None" },
];

const QUICK_PHRASES = [
  "coffee & code",
  "one more level!",
  "tea & chill",
  "purr-fect code",
];

const RANDOM_PHRASES = [
  "coffee & code",
  "one more level!",
  "tea & chill",
  "purr-fect code",
  "shipping to prod",
  "works on my machine",
  "brb refactoring",
  "lgtm, ship it!",
  "git push --force",
  "404 sleep not found",
];

export function ChibiPlayground() {
  const router = useRouter();
  const [transferError, setTransferError] = useState("");
  const [char, setChar] = useState<CharacterId>("coder");
  const [theme, setTheme] = useState<ThemeId>("dark");
  const [speed, setSpeed] = useState<SpeedId>("normal");
  const [ledge, setLedge] = useState<LedgeId>("line");
  const [vibe, setVibe] = useState<VibeId>("original");
  const [size, setSize] = useState<SizeId>("md");
  const [text, setText] = useState<string>("coffee & code");
  const [readmeMode, setReadmeMode] = useState<"dark" | "light">("dark");
  const [origin, setOrigin] = useState<string>("");
  const [copiedType, setCopiedType] = useState<
    "markdown" | "html" | "auto-html" | null
  >(null);

  useEffect(() => {
    setOrigin(window.location.origin);
    try {
      const saved = readConfig(JSON.parse(sessionStorage.getItem(STUDIO_KEY) ?? "null"));
      if (saved) {
        setChar(saved.char); setTheme(saved.theme); setSpeed(saved.speed);
        setLedge(saved.ledge); setVibe(saved.vibe); setSize(saved.size); setText(saved.text);
      }
    } catch { /* Storage may be unavailable. */ }
  }, []);

  const currentConfig = { char, theme, speed, ledge, vibe, size, text, colors: DEFAULT_COLORS[char] };
  const useInComposer = () => {
    const config = readConfig(currentConfig);
    if (!config) { setTransferError("Could not validate this character."); return; }
    try {
      sessionStorage.setItem(STUDIO_KEY, JSON.stringify(config));
      sessionStorage.setItem(TRANSFER_KEY, JSON.stringify(config));
      router.push("/composer");
    } catch { setTransferError("Session storage is unavailable. Please enable it to transfer your character."); }
  };

  const dims = SIZE_DIMENSIONS[size];
  const charMeta = CHARACTER_INFO[char];

  const buildApiPath = (overrideTheme?: ThemeId) => {
    const params = new URLSearchParams();
    const targetTheme = overrideTheme ?? theme;
    params.set("char", char);
    if (targetTheme !== "dark") params.set("theme", targetTheme);
    if (speed !== "normal") params.set("speed", speed);
    if (ledge !== "line") params.set("ledge", ledge);
    if (vibe !== "original") params.set("vibe", vibe);
    if (size !== "md") params.set("size", size);

    const trimmed = text.trim();
    if (trimmed) params.set("text", trimmed);

    return `/api/chibi?${params.toString()}`;
  };

  // Build clean relative URL (omits default params for tidy GitHub README embeds)
  const apiPath = useMemo(
    () => buildApiPath(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [char, theme, speed, ledge, vibe, size, text],
  );

  const fallbackSiteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://your-domain.vercel.app"
  ).replace(/\/+$/, "");
  const baseUrl = origin || fallbackSiteUrl;
  const absoluteUrl = `${baseUrl}${apiPath}`;
  const darkUrl = `${baseUrl}${buildApiPath("dark")}`;
  const lightUrl = `${baseUrl}${buildApiPath("light")}`;

  const markdownSnippet = `![${charMeta.label} Chibi](${absoluteUrl})`;
  const htmlSnippet = `<img src="${absoluteUrl}" width="${dims.width}" height="${dims.height}" alt="${charMeta.label} Chibi" />`;
  const autoThemeHtmlSnippet = `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="${darkUrl}" />
  <source media="(prefers-color-scheme: light)" srcset="${lightUrl}" />
  <img src="${darkUrl}" width="${dims.width}" height="${dims.height}" alt="${charMeta.label} Chibi" />
</picture>`;

  const handleSelectChar = (nextChar: CharacterId) => {
    setChar(nextChar);
    // If the speech bubble still holds another character's default phrase, swap it cleanly
    const isDefaultPhrase = SUPPORTED_CHARACTERS.some(
      (c) => CHARACTER_INFO[c].defaultText === text,
    );
    if (isDefaultPhrase) {
      setText(CHARACTER_INFO[nextChar].defaultText);
    }
  };

  const handleThemeChange = (nextTheme: ThemeId) => {
    setTheme(nextTheme);
    if (nextTheme === "dark") setReadmeMode("dark");
    if (nextTheme === "light") setReadmeMode("light");
  };

  const handleRandomize = () => {
    const pick = <T,>(arr: readonly T[]): T =>
      arr[Math.floor(Math.random() * arr.length)];
    const nonStillSpeeds: readonly SpeedId[] = ["slow", "normal", "fast"];
    setChar(pick(SUPPORTED_CHARACTERS));
    setVibe(pick(SUPPORTED_VIBES));
    setSpeed(pick(nonStillSpeeds));
    setText(pick(RANDOM_PHRASES));
  };

  const handleReset = () => {
    setChar("coder");
    setTheme("dark");
    setSpeed("normal");
    setLedge("line");
    setVibe("original");
    setSize("md");
    setText("coffee & code");
    setReadmeMode("dark");
  };

  const handleCopy = async (kind: "markdown" | "html" | "auto-html") => {
    const content =
      kind === "markdown"
        ? markdownSnippet
        : kind === "html"
          ? htmlSnippet
          : autoThemeHtmlSnippet;
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = content;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopiedType(kind);
    window.setTimeout(() => {
      setCopiedType((prev) => (prev === kind ? null : prev));
    }, 1800);
  };

  const isReadmeDark = readmeMode === "dark";

  return (
    <div className="studio-playground">
      <div className="studio-intro">
        <p className="ink-label"><span className="ink-dash" /> WORKSHOP / 01</p>
        <h1>Character Studio</h1>
        <p>Choose a character, tune its motion, and copy an animated embed.</p>
        <div className="studio-intro-actions">
          <button type="button" onClick={handleRandomize}><Shuffle size={16} /> Randomize</button>
          <button type="button" onClick={handleReset}><RotateCcw size={16} /> Reset</button>
          <button type="button" className="studio-transfer" onClick={useInComposer}>Use in Banner Composer <ArrowRight size={16} /></button>
        </div>
        {transferError && <p role="alert">{transferError}</p>}
      </div>
      {/* Main Two-Column Playground */}
      <main className="studio-grid mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[390px_minmax(0,1fr)] lg:gap-8 lg:py-8">
        {/* LEFT PANEL — Customizer Controls */}
        <section
          aria-label="Chibi customization controls"
          className="space-y-5 rounded-2xl border border-(--control-border) bg-(--paper-light) p-5 shadow-xl shadow-black/25"
        >
          {/* Character Selector Grid */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-(--muted)">
                Character
              </label>
              <span className="text-[11px] text-(--detail)">{charMeta.tagline}</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {SUPPORTED_CHARACTERS.map((id) => {
                const active = char === id;
                const info = CHARACTER_INFO[id];
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectChar(id)}
                    aria-pressed={active}
                    className={`group flex flex-col items-center rounded-xl border p-2 transition ${
                      active
                        ? "border-(--selection) bg-(--sage) ring-2 ring-(--ring)"
                        : "border-(--control-border) bg-(--control) hover:border-(--selection) hover:bg-(--chip)"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/api/chibi?char=${id}&theme=transparent&ledge=none&speed=still&size=sm`}
                      width={56}
                      height={56}
                      alt={info.label}
                      className="h-14 w-14 object-contain transition-transform group-hover:scale-105"
                    />
                    <span
                      className={`mt-1 text-[11px] font-semibold ${
                        active ? "text-(--forest)" : "text-(--ink)"
                      }`}
                    >
                      {info.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Theme */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-(--muted)">
              Theme
            </label>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-(--control-border) bg-(--control) p-1">
              {THEME_OPTIONS.map((opt) => {
                const active = theme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleThemeChange(opt.id)}
                    aria-pressed={active}
                    className={`rounded-lg px-2 py-2 text-xs font-semibold transition ${
                      active
                        ? "bg-(--forest) text-(--paper-light) shadow-sm"
                        : "text-(--muted) hover:bg-(--control-hover) hover:text-(--ink)"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Swing Speed */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-(--muted)">
              Swing Speed
            </label>
            <div className="grid grid-cols-4 gap-1.5 rounded-xl border border-(--control-border) bg-(--control) p-1">
              {SPEED_OPTIONS.map((opt) => {
                const active = speed === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSpeed(opt.id)}
                    aria-pressed={active}
                    className={`flex flex-col items-center rounded-lg px-1.5 py-1.5 transition ${
                      active
                        ? "bg-(--forest) text-(--paper-light) shadow-sm"
                        : "text-(--muted) hover:bg-(--control-hover) hover:text-(--ink)"
                    }`}
                  >
                    <span className="text-xs font-semibold">{opt.label}</span>
                    <span
                      className={`font-mono text-[10px] ${
                        active ? "text-(--paper-light)" : "text-(--detail)"
                      }`}
                    >
                      {opt.meta}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ledge Style & Size */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-(--muted)">
                Ledge
              </label>
              <div className="grid grid-cols-3 gap-1 rounded-xl border border-(--control-border) bg-(--control) p-1">
                {LEDGE_OPTIONS.map((opt) => {
                  const active = ledge === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLedge(opt.id)}
                      aria-pressed={active}
                      className={`rounded-lg px-1.5 py-1.5 text-[11px] font-semibold transition ${
                        active
                          ? "bg-(--forest) text-(--paper-light) shadow-sm"
                          : "text-(--muted) hover:bg-(--control-hover) hover:text-(--ink)"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-(--muted)">
                Size
              </label>
              <div className="grid grid-cols-3 gap-1 rounded-xl border border-(--control-border) bg-(--control) p-1">
                {SUPPORTED_SIZES.map((s) => {
                  const active = size === s;
                  const meta = SIZE_DIMENSIONS[s];
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      aria-pressed={active}
                      title={`${meta.width}×${meta.height}px`}
                      className={`rounded-lg px-1.5 py-1.5 text-[11px] font-semibold transition ${
                        active
                          ? "bg-(--forest) text-(--paper-light) shadow-sm"
                          : "text-(--muted) hover:bg-(--control-hover) hover:text-(--ink)"
                      }`}
                    >
                      {meta.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Vibe / Color Filter Presets */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-(--muted)">
                Vibe Filter
              </label>
              <span className="font-mono text-[11px] text-(--detail)">
                {VIBE_PRESETS[vibe].label}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {SUPPORTED_VIBES.map((v) => {
                const active = vibe === v;
                const preset = VIBE_PRESETS[v];
                return (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setVibe(v)}
                    aria-pressed={active}
                    className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition ${
                      active
                        ? "border-(--selection) bg-(--sage) text-(--forest) ring-1 ring-(--ring)"
                        : "border-(--control-border) bg-(--control) text-(--ink) hover:border-(--selection) hover:text-(--ink)"
                    }`}
                  >
                    <span
                      className="h-4 w-4 shrink-0 rounded-full border border-white/20 shadow-inner"
                      style={{ background: preset.swatch }}
                    />
                    <span className="text-xs font-semibold">{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Speech Bubble */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="speech-bubble-input"
                className="text-xs font-semibold uppercase tracking-wider text-(--muted)"
              >
                Speech Bubble
              </label>
              <span className="font-mono text-[11px] text-(--detail)">
                {Array.from(text).length}/{MAX_TEXT_LENGTH}
              </span>
            </div>
            <div className="relative">
              <input
                id="speech-bubble-input"
                type="text"
                value={text}
                maxLength={MAX_TEXT_LENGTH}
                onChange={(e) => setText(e.target.value)}
                placeholder="Optional short message..."
                className="w-full rounded-xl border border-(--control-border) bg-(--field) px-3 py-2.5 pr-8 text-sm text-(--ink) outline-none transition placeholder:text-(--detail) focus:border-(--selection)"
              />
              {text && (
                <button
                  type="button"
                  onClick={() => setText("")}
                  aria-label="Clear speech bubble text"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-(--detail) transition hover:bg-(--control-hover) hover:text-(--ink)"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PHRASES.map((phrase) => (
                <button
                  key={phrase}
                  type="button"
                  onClick={() => setText(phrase)}
                  className="rounded-full border border-(--control-border) bg-(--chip) px-2.5 py-1 text-[11px] text-(--muted) transition hover:border-(--selection) hover:text-(--ink)"
                >
                  {phrase}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* RIGHT PANEL — Mock GitHub README Preview + Embed Output */}
        <div className="flex flex-col gap-6">
          {/* Mock GitHub README Card */}
          <section
            aria-label="Mock GitHub README preview"
            className={`overflow-hidden rounded-2xl border shadow-2xl shadow-black/30 transition-colors duration-200 ${
              isReadmeDark
                ? "border-[#30363d] bg-[#0d1117] text-[#e6edf3]"
                : "border-[#d0d7de] bg-[#ffffff] text-[#1f2328]"
            }`}
          >
            {/* GitHub README header bar */}
            <div
              className={`flex flex-wrap items-center justify-between gap-3 border-b px-4 py-2.5 ${
                isReadmeDark
                  ? "border-[#30363d] bg-[#161b22] text-[#8b949e]"
                  : "border-[#d0d7de] bg-[#f6f8fa] text-[#656d76]"
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-medium">
                <svg
                  viewBox="0 0 16 16"
                  className="h-4 w-4 fill-current"
                  aria-hidden="true"
                >
                  <path d="M0 1.75A.75.75 0 0 1 .75 1h4.253c1.227 0 2.317.59 3 1.501A3.743 3.743 0 0 1 11.006 1h4.245a.75.75 0 0 1 .75.75v10.5a.75.75 0 0 1-.75.75h-4.507a2.25 2.25 0 0 0-1.591.659l-.622.621a.75.75 0 0 1-1.06 0l-.622-.621A2.25 2.25 0 0 0 5.258 13H.75a.75.75 0 0 1-.75-.75Zm7.251 10.324.004-5.073-.002-2.253A2.25 2.25 0 0 0 5.003 2.5H1.5v9h3.757a3.75 3.75 0 0 1 1.994.574ZM8.755 4.75l-.004 7.322a3.752 3.752 0 0 1 1.992-.572H14.5v-9h-3.495a2.25 2.25 0 0 0-2.25 2.25Z" />
                </svg>
                <span className={isReadmeDark ? "text-[#e6edf3]" : "text-[#1f2328]"}>
                  README.md
                </span>
                <span className="opacity-60">•</span>
                <span className="font-mono text-[11px]">
                  {dims.width}×{dims.height} via &lt;img&gt;
                </span>
              </div>

              {/* Light / Dark GitHub canvas toggle */}
              <div
                className={`inline-flex items-center rounded-lg border p-0.5 ${
                  isReadmeDark
                    ? "border-[#30363d] bg-[#0d1117]"
                    : "border-[#d0d7de] bg-white"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setReadmeMode("light")}
                  aria-pressed={!isReadmeDark}
                  aria-label="Light GitHub background"
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition ${
                    !isReadmeDark
                      ? "bg-[#e6edf3] text-[#1f2328]"
                      : "text-[#8b949e] hover:text-[#e6edf3]"
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" />
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => setReadmeMode("dark")}
                  aria-pressed={isReadmeDark}
                  aria-label="Dark GitHub background"
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition ${
                    isReadmeDark
                      ? "bg-[#21262d] text-[#f0f6fc]"
                      : "text-[#656d76] hover:text-[#1f2328]"
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" />
                  Dark
                </button>
              </div>
            </div>

            {/* Mock README Content */}
            <div className="px-6 py-7 sm:px-8">
              <div
                className={`border-b pb-3 ${
                  isReadmeDark ? "border-[#21262d]" : "border-[#d8dee4]"
                }`}
              >
                <h2 className="text-xl font-semibold tracking-tight">
                  Hi there, I&apos;m Alex 👋
                </h2>
              </div>

              <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="max-w-sm space-y-3 text-sm leading-relaxed">
                  <p className={isReadmeDark ? "text-[#c9d1d9]" : "text-[#24292f]"}>
                    Full-stack developer building cozy open-source tools, clean UIs,
                    and caffeinated side projects.
                  </p>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span
                      className={`rounded-md border px-2 py-0.5 font-mono ${
                        isReadmeDark
                          ? "border-[#30363d] bg-[#161b22] text-[#7ee787]"
                          : "border-[#d0d7de] bg-[#f6f8fa] text-[#1a7f37]"
                      }`}
                    >
                      TypeScript
                    </span>
                    <span
                      className={`rounded-md border px-2 py-0.5 font-mono ${
                        isReadmeDark
                          ? "border-[#30363d] bg-[#161b22] text-[#79c0ff]"
                          : "border-[#d0d7de] bg-[#f6f8fa] text-[#0969da]"
                      }`}
                    >
                      Next.js
                    </span>
                    <span
                      className={`rounded-md border px-2 py-0.5 font-mono ${
                        isReadmeDark
                          ? "border-[#30363d] bg-[#161b22] text-[#d2a8ff]"
                          : "border-[#d0d7de] bg-[#f6f8fa] text-[#8250df]"
                      }`}
                    >
                      SVG
                    </span>
                  </div>
                </div>

                {/* True <img> embed rendering /api/chibi */}
                <div
                  className={`flex shrink-0 items-center justify-center rounded-xl p-2 transition ${
                    theme === "transparent"
                      ? isReadmeDark
                        ? "readme-checker-dark ring-1 ring-[#30363d]"
                        : "readme-checker-light ring-1 ring-[#d0d7de]"
                      : ""
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={apiPath}
                    width={dims.width}
                    height={dims.height}
                    alt={`Animated ${charMeta.label} chibi character sitting on a ledge`}
                    className="block select-none"
                    style={{
                      width: `${dims.width}px`,
                      height: `${dims.height}px`,
                    }}
                  />
                </div>
              </div>

              <div
                className={`mt-6 rounded-lg border border-dashed px-3.5 py-2 font-mono text-[11px] ${
                  isReadmeDark
                    ? "border-[#30363d] text-[#8b949e]"
                    : "border-[#d0d7de] text-[#656d76]"
                }`}
              >
                &lt;img src=&quot;
                <span className={isReadmeDark ? "text-[#79c0ff]" : "text-[#0969da]"}>
                  {apiPath}
                </span>
                &quot; /&gt;
              </div>
            </div>
          </section>

          {/* Embed Snippets Card */}
          <section
            aria-label="Copy embed code"
            className="space-y-4 rounded-2xl border border-(--control-border) bg-(--paper-light) p-5 shadow-xl shadow-black/25"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-(--ink)">Embed in your README</h3>
                <p className="text-xs text-(--muted)">
                  Self-contained CSS-animated SVG — zero scripts, fonts, or external URLs.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy("markdown")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-(--forest) px-3.5 py-2 text-xs font-semibold text-(--paper-light) transition hover:bg-(--button-hover) active:scale-[0.98]"
                >
                  {copiedType === "markdown" ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Copied Markdown
                    </>
                  ) : (
                    <>
                      <FileCode2 className="h-3.5 w-3.5" />
                      Copy Markdown
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy("html")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-(--control-border) bg-(--chip) px-3.5 py-2 text-xs font-semibold text-(--ink) transition hover:border-(--selection) hover:bg-(--control-hover) active:scale-[0.98]"
                >
                  {copiedType === "html" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-(--forest)" />
                      Copied HTML
                    </>
                  ) : (
                    <>
                      <Code2 className="h-3.5 w-3.5" />
                      Copy HTML
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy("auto-html")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-(--badge-border) bg-(--sage) px-3.5 py-2 text-xs font-semibold text-(--forest) transition hover:border-(--selection) hover:bg-(--control-hover) active:scale-[0.98]"
                >
                  {copiedType === "auto-html" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-(--forest)" />
                      Copied Auto-Theme
                    </>
                  ) : (
                    <>
                      <SunMoon className="h-3.5 w-3.5" />
                      Copy Auto-Theme HTML
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-(--detail)">
                    Markdown
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy("markdown")}
                    className="inline-flex items-center gap-1 text-[11px] text-(--muted) hover:text-(--forest)"
                  >
                    <Copy className="h-3 w-3" />
                    Copy
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-xl border border-(--control-border) bg-(--code) p-3 font-mono text-[11px] leading-relaxed text-(--forest)">
                  <code>{markdownSnippet}</code>
                </pre>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-(--detail)">
                    HTML
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy("html")}
                    className="inline-flex items-center gap-1 text-[11px] text-(--muted) hover:text-(--forest)"
                  >
                    <Copy className="h-3 w-3" />
                    Copy
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-xl border border-(--control-border) bg-(--code) p-3 font-mono text-[11px] leading-relaxed text-(--forest)">
                  <code>{htmlSnippet}</code>
                </pre>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-(--detail)">
                    Auto-Theme HTML (&lt;picture&gt;)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy("auto-html")}
                    className="inline-flex items-center gap-1 text-[11px] text-(--muted) hover:text-(--forest)"
                  >
                    <Copy className="h-3 w-3" />
                    Copy
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-xl border border-(--control-border) bg-(--code) p-3 font-mono text-[11px] leading-relaxed text-(--muted)">
                  <code>{autoThemeHtmlSnippet}</code>
                </pre>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
