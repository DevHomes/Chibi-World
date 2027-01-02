"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { OperationStatus } from "./OperationStatus";
import { SiteFooter, SiteHeader } from "./SiteChrome";
import { StudioAtmosphere } from "./StudioAtmosphere";
import { ArrowDown, ArrowUp, Check, Copy, Download, ImagePlus, Layers, Plus, RotateCcw, Trash2, Upload, WandSparkles } from "lucide-react";
import { CHARACTER_INFO, SIZE_DIMENSIONS, SUPPORTED_CHARACTERS, type CharacterId } from "@/lib/svg/types";
import { bannerDimensions, centerBounds, fitPlacement, layoutComposition, MAX_CHARACTERS, sittingBounds, spreadCharacters, validateImageFile, type ChibiPlacement } from "@/lib/composer/layout";
import { createSampleBanner, exportComposition, loadImage } from "@/lib/composer/render";
import { characterUrl, defaultLayerConfig, layerConfig, LAYERS_KEY, readConfig, readLayers, TRANSFER_KEY } from "@/lib/composer/character-config";

const initial = (): ChibiPlacement[] => [
  { id: "first", character: "coder", x: 0.42, offset: 0, size: 180 },
  { id: "second", character: "mascot", x: 0.63, offset: 0, size: 180 },
];

export function BannerComposer() {
  const [items, setItems] = useState<ChibiPlacement[]>(initial);
  const [selected, setSelected] = useState("first");
  const [history, setHistory] = useState<ChibiPlacement[][]>([]);
  const [banner, setBanner] = useState<{ src: string; width: number; height: number; name: string } | null>(null);
  const [error, setError] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [uploadState, setUploadState] = useState<"idle" | "loading" | "success">("idle");
  const uploading = uploadState === "loading";
  const [progress, setProgress] = useState<number | null>(null);
  const [result, setResult] = useState<{ url: string; bytes: number } | null>(null);
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const uploadRequest = useRef(0);
  const exportRef = useRef<string | null>(null);
  const initialized = useRef(false);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");
  const active = items.find(item => item.id === selected);
  const layout = useMemo(() => layoutComposition(banner?.width ?? 900, banner?.height ?? 260, items), [banner, items]);

  useEffect(() => {
    try {
      const sample = createSampleBanner();
      setBanner({ src: sample.toDataURL(), width: 900, height: 260, name: "Studio sample" });
    } catch {
      setUploadError("Could not create the sample banner. Try uploading an image.");
    }
  }, []);
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    try {
      const saved = readLayers(JSON.parse(sessionStorage.getItem(LAYERS_KEY) ?? "null"), MAX_CHARACTERS);
      const layers = saved ?? initial();
      const transfer = sessionStorage.getItem(TRANSFER_KEY);
      const config = transfer ? readConfig(JSON.parse(transfer)) : null;
      if (config && layers.length < MAX_CHARACTERS) {
        const item: ChibiPlacement = {
          id: crypto.randomUUID(), character: config.char, config, x: 0.5, offset: 0,
          size: SIZE_DIMENSIONS[config.size].width,
        };
        layers.push(item);
        sessionStorage.setItem(LAYERS_KEY, JSON.stringify(layers));
        sessionStorage.removeItem(TRANSFER_KEY);
        setSelected(item.id);
        setNotice("Customized character imported from Character Studio.");
      } else if (config) {
        setNotice("Composer is full. Remove a layer and reopen Composer to import your character.");
      } else if (transfer) {
        sessionStorage.removeItem(TRANSFER_KEY);
        setNotice("The transferred character could not be read.");
      }
      setItems(layers);
      if (!layers.some(layer => layer.id === "first") && !config) setSelected(layers[0]?.id ?? "");
    } catch { setNotice("Session storage could not be read."); }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { sessionStorage.setItem(LAYERS_KEY, JSON.stringify(items)); } catch { /* Storage is optional for editing. */ }
  }, [items, ready]);
  useEffect(() => () => { if (exportRef.current) URL.revokeObjectURL(exportRef.current); }, []);

  function invalidate() {
    if (exportRef.current) URL.revokeObjectURL(exportRef.current);
    exportRef.current = null; setResult(null); setCopied(false); setError("");
  }
  function update(next: ChibiPlacement[]) {
    setHistory(prev => [...prev.slice(-39), items]);
    setItems(next); invalidate();
  }
  function patch(values: Partial<ChibiPlacement>) {
    update(items.map(item => item.id === selected ? fitPlacement({ ...item, ...values }, banner?.width ?? 900, banner?.height ?? 260) : item));
  }
  function undo() {
    const previous = history[history.length - 1];
    if (!previous) return;
    setItems(previous); setHistory(history.slice(0, -1));
    if (!previous.some(item => item.id === selected)) setSelected(previous[0]?.id ?? "");
    invalidate();
  }
  function add(character: CharacterId) {
    if (items.length >= MAX_CHARACTERS) return;
    const item = { id: crypto.randomUUID(), character, x: 0.5, offset: 0, size: 180 };
    update([...items, fitPlacement(item, banner?.width ?? 900, banner?.height ?? 260)]); setSelected(item.id);
  }
  function remove() {
    const next = items.filter(item => item.id !== selected);
    update(next); setSelected(next[0]?.id ?? "");
  }
  function reorder(direction: number) {
    const index = items.findIndex(item => item.id === selected);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= items.length) return;
    const next = [...items]; [next[index], next[target]] = [next[target], next[index]]; update(next);
  }
  async function upload(file?: File) {
    if (!file || uploading || progress !== null) return;
    const request = ++uploadRequest.current;
    setUploadError("");
    setUploadState("loading");
    try {
      validateImageFile(file);
      const objectUrl = URL.createObjectURL(file);
      try {
        const image = await loadImage(objectUrl);
        if (image.naturalWidth * image.naturalHeight > 40000000) throw new Error("Image exceeds the 40 megapixel limit.");
        const dimensions = bannerDimensions(image.naturalWidth, image.naturalHeight);
        const canvas = document.createElement("canvas");
        canvas.width = dimensions.width; canvas.height = dimensions.height;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Canvas is unavailable.");
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        if (request !== uploadRequest.current) return;
        setBanner({ src: canvas.toDataURL("image/png"), ...dimensions, name: file.name });
        setItems(previous => previous.map(item => fitPlacement(item, dimensions.width, dimensions.height))); setHistory([]);
        invalidate();
        setUploadState("success");
      } finally { URL.revokeObjectURL(objectUrl); }
    } catch (err) {
      if (request !== uploadRequest.current) return;
      setUploadState("idle");
      const message = err instanceof Error ? err.message : "Unable to read image.";
      setUploadError(`${message} Try another file.`);
    }
  }
  async function exportGif() {
    if (!banner || uploading || progress !== null) return;
    invalidate(); setProgress(0);
    try {
      const image = await loadImage(banner.src);
      const blob = await exportComposition(layout, banner.height, image, setProgress);
      const objectUrl = URL.createObjectURL(blob);
      exportRef.current = objectUrl; setResult({ url: objectUrl, bytes: blob.size });
    } catch (err) {
      setError(`${err instanceof Error ? err.message : "GIF export failed."} Try exporting again.`);
    } finally { setProgress(null); }
  }
  const snippet = `<p align="center">\n  <img src="${url.trim().replace(/&/g, "&amp;").replace(/"/g, "&quot;") || "YOUR_BANNER_URL"}" width="100%" alt="Animated chibi banner" />\n</p>`;
  async function copySnippet() {
    try { await navigator.clipboard.writeText(snippet); setCopied(true); }
    catch { setError("Clipboard unavailable. Select and copy the snippet below."); }
  }

  return <div className="studio-site"><SiteHeader section="composer" />
  <StudioAtmosphere page="composer" />
  <main className="composer">
    <div className="composer-intro">
      <div className="composer-eyebrow"><span /> CREATIVE WORKSPACE</div>
      <h1>Animated Banner Composer</h1>
      <p>Give your GitHub profile a little life. Arrange your favorite chibis and export one animated banner.</p>
      {notice && <p role="status">{notice}</p>}
    </div>
    <fieldset disabled={progress !== null} className="composer-workspace">
      <section className="composer-preview-panel">
        <div className="composer-panel-head"><div><div className="composer-kicker">CANVAS</div><h2>Live preview</h2></div>
          <span className="composer-live"><i /> Animated</span></div>
        <div className="composer-stage">
          {banner && <div className="composition" style={{ aspectRatio: `${layout.width}/${layout.height}`, width: `min(100%, ${420 * layout.width / layout.height}px)` }}>
            <img className="composition-banner" src={banner.src} alt="Banner background" draggable={false}
              style={{ top: `${layout.top / layout.height * 100}%`, height: `${banner.height / layout.height * 100}%` }} />
            {layout.characters.map(({ placement, left, y }) => <button key={placement.id} type="button"
              className={`composition-character ${selected === placement.id ? "selected" : ""}`}
              aria-label={`Select ${CHARACTER_INFO[placement.character].label}`}
              onClick={() => setSelected(placement.id)}
              style={{ left: `${left / layout.width * 100}%`, top: `${y / layout.height * 100}%`, width: `${placement.size / layout.width * 100}%`, height: `${placement.size / layout.height * 100}%` }}>
              <img src={characterUrl(layerConfig(placement))} alt="" draggable={false} />
            </button>)}
          </div>}
        </div>
        <div className="composer-caption"><span>{layout.width} × {layout.height} px</span><span>Click a chibi to select it</span></div>
        <div className="composer-upload-row">
          <div><div className="composer-kicker">BACKGROUND</div><strong>{banner?.name ?? (uploadError ? "No banner" : "Loading sample")}</strong></div>
          <label className="composer-btn composer-upload-picker">
            <Upload size={16} /> {uploading ? "Loading banner…" : "Upload banner"}
            <input disabled={uploading || progress !== null} aria-busy={uploading} type="file" aria-label="Upload banner" accept="image/png,image/jpeg,image/webp"
              onChange={e => {
                const file = e.currentTarget.files?.[0];
                e.currentTarget.value = "";
                if (file) void upload(file);
              }} />
          </label>
        </div>
        <p className="composer-help">PNG, JPEG or WebP · up to 12 MB · resized to fit 1000 × 600</p>
        <div role="status">
          {uploading && <OperationStatus state="loading">Processing banner…</OperationStatus>}
          {uploadState === "success" && <OperationStatus state="success">Banner ready.</OperationStatus>}
        </div>
        {uploadError && <OperationStatus state="error">{uploadError}</OperationStatus>}
      </section>
      <aside className="composer-controls">
        <section className="composer-card">
          <div className="composer-kicker">01 / LIBRARY</div><h2>Choose chibis</h2>
          <p className="composer-help">Add up to {MAX_CHARACTERS} characters to your banner.</p>
          <div className="composer-library">{SUPPORTED_CHARACTERS.map(character =>
            <button key={character} onClick={() => add(character)} disabled={items.length >= MAX_CHARACTERS}>
              <img src={characterUrl(defaultLayerConfig(character))} alt="" /><span>{CHARACTER_INFO[character].label}</span><Plus size={14} />
            </button>)}</div>
        </section>
        <section className="composer-card">
          <div className="composer-kicker">02 / ARRANGE</div><h2>Layers & position</h2>
          <div className="composer-layers">{[...items].reverse().map(item =>
            <button key={item.id} className={selected === item.id ? "active" : ""} onClick={() => setSelected(item.id)}>
              <Layers size={15} /> {CHARACTER_INFO[item.character].label}
            </button>)}</div>
          {active && <div className="composer-sliders">
            <label>Horizontal <output>{Math.round(active.x * 100)}%</output><input type="range" min={centerBounds(banner?.width ?? 900, active.size).min * 100} max={centerBounds(banner?.width ?? 900, active.size).max * 100} step="0.1" value={active.x * 100} onChange={e => patch({ x: +e.target.value / 100 })} /></label>
            <label>Sitting offset <output>{active.offset} px</output><input type="range"
              min={sittingBounds(banner?.height ?? 260).min} max={sittingBounds(banner?.height ?? 260).max}
              value={active.offset} onChange={e => patch({ offset: +e.target.value })} /></label>
            <div className="composer-actions">
              <button className="composer-btn" onClick={() => patch({ offset: -(banner?.height ?? 260) })}>Top edge</button>
              <button className="composer-btn" onClick={() => patch({ offset: 0 })}>Bottom edge</button>
            </div>
            <label>Size <output>{active.size} px</output><input type="range" min={Math.min(80, active.size)} max={Math.max(1, Math.min(360, Math.floor((banner?.width ?? 900) / 0.52)))} value={active.size} onChange={e => patch({ size: +e.target.value })} /></label>
            <div className="composer-actions">
              <button className="composer-btn" onClick={() => reorder(1)} title="Bring forward"><ArrowUp size={15} /></button>
              <button className="composer-btn" onClick={() => reorder(-1)} title="Send backward"><ArrowDown size={15} /></button>
              <button className="composer-btn" onClick={remove}><Trash2 size={15} /> Remove</button>
            </div>
          </div>}
          <label className="composer-spacing">Character spacing
            <input type="range" min="5" max="45" defaultValue="20" onChange={e => update(spreadCharacters(items, +e.target.value / 100))} />
          </label>
          <div className="composer-actions">
            <button className="composer-btn" disabled={!history.length} onClick={undo}><RotateCcw size={15} /> Undo</button>
            <button className="composer-btn" onClick={() => { update(initial()); setSelected("first"); }}><WandSparkles size={15} /> Reset layers</button>
          </div>
        </section>
      </aside>
      <section id="banner-export" className="composer-export composer-card">
        <div className="composer-kicker">03 / EXPORT</div><h2>GitHub README</h2>
        <p className="composer-help">Export a looping GIF, upload it to your repository, then paste its image URL below.</p>
        <div className="composer-actions">
          <button className="composer-primary" disabled={!banner || uploading || progress !== null} aria-busy={progress !== null} onClick={() => void exportGif()}>{progress !== null ? `Rendering ${progress}%` : <><ImagePlus size={17} /> Export animated GIF</>}</button>
          {result && <a className="composer-btn" href={result.url} download="chibi-banner.gif"><Download size={16} /> Download GIF</a>}
        </div>
        <div role="status">
          {progress !== null && <OperationStatus state="loading">Rendering animated GIF…</OperationStatus>}
          {result && <OperationStatus state="success">GIF ready · {(result.bytes / 1024 / 1024).toFixed(2)} MB</OperationStatus>}
        </div>
        {error && <OperationStatus state="error">{error}</OperationStatus>}
        <label className="composer-url">Hosted GIF URL (optional)<input type="url" placeholder="https://raw.githubusercontent.com/..." value={url} onChange={e => setUrl(e.target.value)} /></label>
        <pre>{snippet}</pre>
        <button className="composer-btn" onClick={() => void copySnippet()}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? "Copied" : "Copy README snippet"}</button>
      </section>
    </fieldset>
  </main><SiteFooter /></div>;
}

