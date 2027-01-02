# Contributing to Chibi World

Welcome! Chibi World is a creative workshop for making animated chibis and GitHub profile banners. Contributions to its code, artwork, documentation, and usability are welcome. Please follow the [Code of Conduct](CODE_OF_CONDUCT.md) in all project spaces.

Character Studio lets visitors customize a character and send it to Banner Composer. Composer combines local images with animated layers and exports a GIF in the browser. The `/api/chibi` route also serves reusable animated SVGs.

## Before you start

- Use Node.js 24 LTS and pnpm 11.22.0 to match CI. The project uses pnpm's version 9 lockfile format. Project checks require Node.js 22.15+ on the 22.x line or Node.js 24 because the test loader uses `module.registerHooks()`.
- Have Git and a GitHub account available.
- For a substantial feature or a change to the character rendering approach, open an issue to discuss the idea first. Small fixes can go straight to a pull request.

## Set up locally

1. Fork [Chibi World](https://github.com/DevHomes/Chibi-World) using GitHub's **Fork** button.
2. Clone your fork, replacing `YOUR-USERNAME` with your GitHub username.

   ```bash
   git clone https://github.com/YOUR-USERNAME/Chibi-World.git
   cd Chibi-World
   git remote add upstream https://github.com/DevHomes/Chibi-World.git
   ```

3. Install dependencies and start the development server.

   ```bash
   pnpm install
   pnpm dev
   ```

4. Open [http://localhost:3000](http://localhost:3000). Studio is at `/studio` and Composer at `/composer`. Stop the server with Ctrl+C.

No environment variables are required for local development. For a reproducible install using the checked-in lockfile, run `pnpm install --frozen-lockfile`.

## Make a change

Create a branch from an up-to-date `main`. Use a short descriptive name with one of these prefixes.

- `feat/description` for a feature
- `fix/description` for a bug fix
- `docs/description` for documentation
- `refactor/description` for a focused refactor

For example, run `git switch -c docs/improve-setup`. Keep each change focused and explain the reason for it. Use a short, imperative commit message such as `docs: clarify local setup` or `fix: preserve layer position on resize`.

### Project map

| Path | Purpose |
| --- | --- |
| `src/app/` | Next.js pages, shared styles, and the `/api/chibi` route |
| `src/components/` | Studio, Composer, and shared interface components |
| `src/lib/svg/` | Character SVG rendering, parameter parsing, overlays, and animation definitions |
| `src/assets/` | Character image layers and their metadata |
| `src/lib/composer/` | Layer configuration, layout, browser rendering, and GIF encoding |
| `scripts/` | Source linting and character asset preparation scripts |
| `tests/` | Node.js tests for composition, rendering, and character transfer |

### Check your work

Run these commands from the repository root.

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Add or update tests for changed behavior. Tests use Node's test runner. For changes to the editors, also try Studio customization, **Use in Banner Composer**, image upload, layer arrangement, and GIF export in the browser. Check the resulting animation and the `/api/chibi` preview when changing rendering.

### Interface changes

- Follow the existing paper, forest-green, and sage design. Reuse existing components and styles where practical.
- Check desktop and narrow mobile layouts. Make sure controls remain visible and usable without horizontal scrolling.
- Preserve keyboard navigation, visible focus, descriptive labels, and readable contrast. Decorative elements should stay out of the way of controls and assistive technology.
- Include before-and-after screenshots for visible changes, with the viewport size and a brief explanation. Avoid including personal information.

### Characters, SVG, and GIFs

- Character artwork layers and metadata live in `src/assets/<character>/`. Character renderers live in `src/lib/svg/characters/`. Coordinate new artwork with maintainers and confirm permission to contribute it.
- When adding a character, review the shared IDs, defaults, labels, and supported options in `src/lib/svg/types.ts`, parameter handling, the renderer in `src/lib/svg/index.ts`, and the character's pivot origins. Preview all supported characters and check the tests.
- For SVG changes, preserve existing `/api/chibi` parameters and self-contained output. Review `src/lib/svg/animations.ts` and `overlays.ts` alongside the renderer. Check themes, speech text, and still and animated speeds.
- GIF export samples the existing SVG animations in the browser. Changes in `src/lib/composer/render.ts`, `gif.ts`, or `layout.ts` should be tested with multiple layers, different character settings, transparency, and a downloaded GIF. Keep preview and export aligned.

## Open a pull request

1. Push your branch to your fork, for example `git push -u origin docs/improve-setup`.
2. On GitHub, open a pull request from your branch to `DevHomes/Chibi-World:main`.
3. Fill in the template, link the related issue if there is one, and describe the checks you ran.
4. Review the CI results and respond to feedback. If a check fails, include the relevant error and update your branch when fixed.

First-time contributors are welcome to ask for help in an issue or pull request.
