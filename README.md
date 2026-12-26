<div align="center">

# Chibi World

**A little character for your README.**

Create, customize, and animate chibis in a creative workshop for your GitHub profile. Arrange your cast on a banner and export it as a looping GIF.

[Explore the repository](https://github.com/Arjun2066/Chibi-World) · [Get started](#getting-started)

<sub>Next.js · React · TypeScript · Tailwind CSS</sub>

</div>

---

## The workshop

<div align="center">
  <img src="./assets/Screenshot%202026-12-26%20234827.png" alt="Chibi World homepage with four characters on an illustrated landscape" width="900" />
  <br />
  <sub>The Chibi World homepage and character studies.</sub>
</div>

## What you can make

- **Character Studio** — Choose a coder, gamer, cozy, or mascot chibi. Tune its theme, swing speed, size, vibe, ledge, and speech bubble.
- **Studio to Composer** — Send a customized character directly to the banner as a new layer. Add more characters or different versions of the same one.
- **Banner Composer** — Upload a PNG, JPEG, or WebP background. Position and resize chibis, adjust their sitting offsets, and change the layer order.
- **Animated GIF export** — Preview the composition, download the looping GIF, and copy a README snippet for its hosted URL.
- **SVG endpoint** — Generate a reusable animated character with `/api/chibi` and embed it directly in a README.

## Explore the experience

### Character Studio

Pick a character and experiment with its motion and appearance. The live preview shows how it looks in a GitHub-style README. Copy an SVG embed or select **Use in Banner Composer** to keep your settings in the next composition.

### Banner Composer

<div align="center">
  <img src="./assets/Screenshot%202026-12-26%20234918.png" alt="Banner Composer showing a sample banner, chibi layers, positioning controls, and GIF export" width="850" />
  <br />
  <sub>The Composer workspace with a sample banner and layer controls.</sub>
</div>

Upload your own background or start with the sample. Add chibis, arrange them in the live preview, then export the finished animation. GIFs are generated in the browser and can be uploaded to your profile repository.

## From chibi to banner

1. Open **Character Studio** and customize a chibi.
2. Select **Use in Banner Composer** to import it as a layer.
3. Upload a banner or background image.
4. Arrange the characters, resize them, and adjust their sitting offsets and stacking order.
5. Export the animated GIF, download it, and use the README snippet after hosting the file.

Character transfers and Composer layers use session storage in the current browser tab. Uploaded images and exported GIFs are processed locally in the browser.

## Use a character in your README

Once your instance is deployed, replace `YOUR_DEPLOYMENT` with its host:

```markdown
![Coder Chibi](https://YOUR_DEPLOYMENT/api/chibi?char=coder&theme=transparent&text=coffee+%26+code)
```

The endpoint also accepts `speed`, `ledge`, `vibe`, `size`, and `text`. Studio can generate Markdown, HTML, and auto-theme HTML for your current selection.

## Tech stack

- **Next.js** and **React** for the pages and API route
- **TypeScript** for application and rendering logic
- **Tailwind CSS** and custom CSS for the interface
- **SVG and CSS animations** for the characters
- **Canvas** and a local GIF encoder for browser-side export
- **Lucide React** for interface icons

## Getting started

Install dependencies and start the development server with pnpm.

```bash
pnpm install
pnpm run dev
```

Open [http://localhost:3000](http://localhost:3000). Studio is at [`/studio`](http://localhost:3000/studio) and Composer is at [`/composer`](http://localhost:3000/composer).

Run the project checks with

```bash
pnpm run lint
pnpm run typecheck
pnpm run test
pnpm run build
```

## Project structure

```text
assets/                 Project artwork and screenshots
public/                 Static assets
src/app/                Pages, styles, and the /api/chibi route
src/components/         Studio, Composer, and shared interface
src/lib/svg/            Character SVG rendering and animations
src/lib/composer/       Layer layout, GIF rendering, and transfer
src/assets/             Character image layers
tests/                  Rendering and composition tests
```

## Contributing

Issues, ideas, and pull requests are welcome. Fork the repository, create a branch, make your changes, and run the checks above before opening a pull request.

## License

The repository does not currently include a license file.
