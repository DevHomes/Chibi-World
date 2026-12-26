# Chibi World

Create CSS-animated SVG chibis and compose animated GIF banners for your GitHub profile `README.md`.

- **100% GitHub README Compatible**: Pure inline CSS `@keyframes` + base64-inlined transparent PNG layers inside `<svg>` — zero `<script>`, zero external fonts, and zero external image requests.
- **4 Signature Characters**: `coder`, `gamer`, `cozy`, and `mascot`, each with tuned leg-swing animations (and wagging tail on `mascot`).
- **Auto-Theme Ready**: Supports `dark`, `light`, and `transparent` backgrounds, plus `<picture>` `prefers-color-scheme` snippets.
- **Lightweight**: Each generated SVG is ~63–84 KB and cached with `Cache-Control: public, max-age=86400, s-maxage=86400`.

---

## Showcase

Once deployed to Vercel (e.g. `https://readme-chibi.vercel.app`), you can embed any character directly in your GitHub profile `README.md`:

| Coder | Gamer | Cozy | Mascot |
| :---: | :---: | :---: | :---: |
| `char=coder` | `char=gamer` | `char=cozy` | `char=mascot` |
| Hoodie, cat-ear headset & coffee | Snapback, handheld & kick | Knit sweater, glasses & tea | Cat hoodie, boba & wagging tail |

---

## Usage Examples

### Markdown

```markdown
![Coder Chibi](https://your-domain.vercel.app/api/chibi?char=coder&theme=dark&text=coffee+%26+code)
```

### HTML

```html
<img
  src="https://your-domain.vercel.app/api/chibi?char=mascot&ledge=shelf&text=purr-fect+code"
  width="240"
  height="240"
  alt="Mascot Chibi"
/>
```

### Auto-Theme HTML (Adapts to Visitor's GitHub Dark/Light Mode)

```html
<picture>
  <source
    media="(prefers-color-scheme: dark)"
    srcset="https://your-domain.vercel.app/api/chibi?char=coder&theme=dark&text=coffee+%26+code"
  />
  <source
    media="(prefers-color-scheme: light)"
    srcset="https://your-domain.vercel.app/api/chibi?char=coder&theme=light&text=coffee+%26+code"
  />
  <img
    src="https://your-domain.vercel.app/api/chibi?char=coder&theme=dark&text=coffee+%26+code"
    width="240"
    height="240"
    alt="Coder Chibi"
  />
</picture>
```

---

## API Reference (`GET /api/chibi`)

| Parameter | Values | Default | Description |
| :--- | :--- | :--- | :--- |
| `char` | `coder` \| `gamer` \| `cozy` \| `mascot` | `coder` | Selects the chibi character |
| `theme` | `dark` \| `light` \| `transparent` | `dark` | Background & outline/bubble palette (`#0d1117`, `#ffffff`, or transparent) |
| `speed` | `slow` \| `normal` \| `fast` \| `still` | `normal` | Leg-swing animation speed (`2.6s`, `1.8s`, `1.0s`, or `0s`) |
| `ledge` | `line` \| `shelf` \| `none` | `line` | Sitting ledge style anchored at `y=168` (`none` pairs cleanly with Markdown `---`) |
| `vibe` | `original` \| `pastel` \| `warm` \| `cool` \| `cyber` \| `mono` | `original` | CSS color filter preset applied to the character |
| `size` | `sm` \| `md` \| `lg` | `md` | Output SVG dimensions (`180×180`, `240×240`, `300×300`) |
| `text` | Optional string (max 24 chars) | `""` | XML-escaped speech bubble above the character |

---

## Local Development

```bash
# Install dependencies
pnpm install

# Start dev server
pnpm run dev
```

- **Homepage**: `http://localhost:3000`
- **Character Studio**: `http://localhost:3000/studio`
- **Banner Composer**: `http://localhost:3000/composer`
- **Visual QA Sheet**: `http://localhost:3000/test`
- **SVG Endpoint**: `http://localhost:3000/api/chibi?char=coder`

### Re-extracting Character Assets

If you update `assets/chibis.webp` (or `assets/myimage.*`), regenerate the compressed PNG layers under `src/assets/`:

```bash
node scripts/prepare-coder.mjs
node scripts/prepare-characters.mjs
```

---

## Deploy to Vercel

Push this repository to GitHub and import it in Vercel — `next.config.ts` already configures `outputFileTracingIncludes` for `/api/chibi` so `src/assets/**/*` is bundled automatically.

## Animated Banner Composer

Open `/composer` to create a single animated GIF for a GitHub profile README. In Character Studio, choose **Use in Banner Composer** to import the current character and its settings as a new layer.

1. Upload a PNG, JPEG, or WebP banner, or use the included sample.
2. Add characters from the library or import customized characters from Studio. Select a layer to adjust its size, horizontal position, and sitting offset. Use the arrows to change stacking order and the spacing control to distribute characters.
3. Preview the original animations and export the GIF.
4. Download the GIF and commit it to your profile repository. Enter its published image URL in the composer to copy the README snippet. The composer does not host uploads or create a permanent URL.

Uploads are processed in the browser. Images are limited to 12 MB and 40 megapixels, and are resized to fit within 1000 × 600 pixels. The output includes space for dangling legs. GIF supports one-bit transparency and a limited palette, so gradients and translucent edges can lose detail.

Character settings and Composer layers are kept in session storage for the current browser tab. Customized layers retain their theme palette, speed, ledge, vibe, size and speech text. Composer removes the SVG background so the banner remains visible.

### Rendering

The character library uses transparent, ledge-free artwork from the existing `/api/chibi` endpoint. Imported characters retain their selected ledge and palette with a transparent background. The live preview uses the SVG directly. Export pauses the browser's CSS animations and samples their computed transforms and opacity into static SVG frames, then composites them onto a canvas. A local GIF encoder writes the frames without sending the banner to a server. Export samples six seconds at 100 ms intervals. Characters with periods that do not divide six seconds can have a visible transition at the loop boundary.

### Verification

```bash
pnpm run test
pnpm run lint
pnpm run typecheck
pnpm run build
```

The tests cover placement, dimensions, input validation, GIF decoding and timing, character configuration transfer, and the existing character renderer. The source lint check flags explicit `any`, `var`, and debugger statements.
