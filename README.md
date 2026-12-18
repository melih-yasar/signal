<div align="center">

# SIGNAL

**Sound Becomes Matter.**

An immersive audiovisual experiment that gives sound a living, three-dimensional form.

**Work in progress** — SIGNAL is an experimental project under active development. Features and behavior may change.

[Explore the experience](#experience) · [Get started](#getting-started) · [Privacy](#privacy) · [Tech stack](#built-with)

</div>

![SIGNAL's particle form, a luminous sphere of points](docs/signal.png)

## Experience

SIGNAL transforms shared live audio into a responsive sculpture. Choose a form, adjust its movement, and explore how its shape responds to the music.

- **Particle** — thousands of luminous points form a breathing, reactive structure.
- **Liquid** — a flowing surface swells and ripples with the sound.
- **Wave** — layered lines move with the music's frequency energy.
- **Make it yours** — adjust reactivity, motion, density, and luminosity; drag to rotate the sculpture.
- **Go immersive** — enter fullscreen or export the visualization as a PNG.

<details>
<summary>See the liquid form</summary>

![SIGNAL's liquid form](docs/liquid.png)

</details>

## Getting started

You'll need [Node.js](https://nodejs.org/) 20.9 or newer and npm.

```bash
git clone https://github.com/melih-yasar/signal.git
cd signal
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000) in your browser. To create and run a production build:

```bash
npm run build
npm start
```

## Connect audio

1. Start playing music in a browser tab or another application.
2. In SIGNAL, select **Connect Live Audio**.
3. Choose the tab or screen in the browser's sharing dialog and enable **Share audio** if offered.
4. Stop sharing using SIGNAL or the browser's sharing controls.

Browser and operating system support for sharing system or application audio varies. A website cannot automatically capture another app's audio without your permission. SIGNAL analyzes the shared audio locally and does not control the external player.

<details>
<summary>Controls and accessibility</summary>

Use the form selector to switch visualizations. The settings button opens controls for reactivity, motion, particle density, luminosity, auto rotation, and reduced effects. Drag the sculpture to rotate it; double-click it to reset its orientation. Interface controls can be operated with a keyboard. SIGNAL also respects the system reduced-motion preference.

</details>

## Privacy

Live audio is processed in the browser and is not recorded or uploaded by SIGNAL. Screen sharing can include a video track, which SIGNAL does not display or record. Visual preferences are stored locally in the browser.

The [privacy notice](src/app/privacy/page.tsx) is a **draft** and needs review and completion before publication, including the final hosting and applicable legal details.

## Built with

Next.js · TypeScript · React Three Fiber · Three.js · Web Audio API · Zustand · Tailwind CSS

The audio engine supplies smoothed frequency and loudness measurements to the WebGL scene without updating React state every frame. The visual forms use procedural geometry and shaders; no external 3D assets are required.

<details>
<summary>Development commands and deployment</summary>

```bash
npm run dev        # local development
npm run build      # production build
npm run start      # serve the production build
npm run lint       # lint the project
npm run typecheck  # check TypeScript
```

GitHub Pages requires a static export and, for a project site, a correctly configured base path. This repository has not yet been configured or verified for GitHub Pages deployment.

</details>
