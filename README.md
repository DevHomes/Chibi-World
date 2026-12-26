# Chibi World

<p align="center">
  <strong>Bring your GitHub profile to life, one chibi at a time.</strong>
</p>

<p align="center">
  Create animated chibi characters, customize their appearance, and compose them into personalized GitHub banners.
</p>

<p align="center">
  <a href="https://chibi-world-sand.vercel.app/">
    <img src="https://img.shields.io/badge/Live%20Demo-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
  </a>
  <a href="https://github.com/DevHomes/Chibi-World">
    <img src="https://img.shields.io/badge/Repository-181717?style=for-the-badge&logo=github&logoColor=white" alt="Repository" />
  </a>
  <a href="#getting-started">
    <img src="https://img.shields.io/badge/Getting%20Started-2ea44f?style=for-the-badge&logo=readthedocs&logoColor=white" alt="Getting Started" />
  </a>
  <a href="#add-a-chibi-to-your-github-readme">
    <img src="https://img.shields.io/badge/Character%20API-3178c6?style=for-the-badge&logo=typescript&logoColor=white" alt="Character API" />
  </a>
</p>


<p align="center">
  Next.js · React · TypeScript · Tailwind CSS
</p>

## Demo

<div align="center">
  <img src="./assets/chibi-banner%20%285%29.gif" alt="Animated Chibi World banner export" width="200" />
  <br />
  <sub>An animated banner exported from Composer.</sub>
</div>

---

## Overview

Chibi World is a creative toolkit for building personalized animated characters and bringing them into your GitHub profile.

Design individual characters in the **Character Studio**, combine them with your own backgrounds in the **Banner Composer**, and export the result as an animated GIF ready to use in your README.

<p align="center">
  <img src="./assets/Screenshot%202026-12-26%20234827.png" alt="Chibi World homepage" width="900" />
</p>

## Features

| Feature             | Description                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------ |
| Character Studio    | Customize characters, themes, animation speed, size, vibes, ledges, and speech bubbles.          |
| Character Transfer  | Send customized characters directly from Studio to Composer without losing their settings.       |
| Banner Composer     | Upload backgrounds and arrange multiple characters with positioning, sizing, and layer controls. |
| Animated GIF Export | Preview your composition and export it as a looping animated GIF.                                |
| Character API       | Generate reusable animated SVG characters through a configurable API endpoint.                   |
| README Integration  | Copy embed snippets to add your characters or exported banners to your GitHub profile.           |

## Explore Chibi World

### 1. Character Studio

Create a character that fits your personality. Experiment with different customization settings and preview the result as you make changes.

When you're happy with your design, use **Use in Banner Composer** to transfer it directly into your composition.

### 2. Banner Composer

Turn an ordinary banner into a personalized animated scene.

<p align="center">
  <img src="./assets/Screenshot%202026-12-26%20234918.png" alt="Chibi World Banner Composer interface" width="850" />
</p>

The Composer lets you:

- Upload PNG, JPEG, or WebP backgrounds.
- Add multiple chibi characters.
- Position and resize individual characters.
- Adjust sitting offsets and layer order.
- Preview character animations.
- Export the finished composition as an animated GIF.

The export is processed in the browser, so you can create and download your composition without uploading your background to a server.

## From Character to Banner

The two creative tools work together in a simple workflow:

1. Open Character Studio and customize a chibi.
2. Select **Use in Banner Composer** to transfer your character.
3. Upload your own banner or background image.
4. Arrange your characters and adjust their appearance and positions.
5. Preview the composition and export the animated GIF.
6. Host the GIF in your GitHub repository and embed it in your profile README.

Character settings are transferred through session storage in the current browser tab. Your existing Composer layers are preserved when importing another character.

## Add a Chibi to Your GitHub README

Chibi World also provides an API endpoint for generating individual animated SVG characters.

Once your instance is deployed, use the following Markdown:

## Demo 

<p align="center">
  <img src="https://raw.githubusercontent.com/DevHomes/Chibi-World/main/assets/chibi-banner%20%285%29.gif" width="200" />
</p>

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

## Contributions

First-time contributors are welcome. Read the [contribution guide](CONTRIBUTING.md) for setup, project conventions, and the pull request workflow, and the [Code of Conduct](CODE_OF_CONDUCT.md) for community expectations.

- [Report a bug](https://github.com/DevHomes/Chibi-World/issues/new?template=bug_report.yml) with steps to reproduce it.
- [Request a feature](https://github.com/DevHomes/Chibi-World/issues/new?template=feature_request.yml) and describe the problem it would solve.
- Open a pull request with a focused change and the checks you ran.

## License

The repository does not currently include a license file.
