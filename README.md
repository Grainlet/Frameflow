<div align="center">
  <h1>Frameflow</h1>
  <img src="https://i.ibb.co/ppwshBV/Frame-Flow-6.png" alt="Frameflow" width="220" />
  <img src="https://img.shields.io/badge/Star%20The-Project!-blue?style=plastic" alt="Star The">
  <p>Find the frame you want. Save it at the quality you need.</p>
</div>

---

Frameflow is a browser-based video frame tool. Load a video, move through it frame by frame, capture a single moment, or extract a set of frames from a chosen section.

## What it does

- **Frame-byframe navigation** — move through a video one frame at a timein either direction
- **Single-frame capture** — save the frame currently shown in the player
- **Range extraction** — choose start and end points, then set how many frames to extract from that section
- **Frame gallery** — review captures, sort them, select multiple frames, preview them or remove the ones you do not need
- **Export controls** — download frames as PNG or JPEG, choose an output resolution, and adjust JPEG quality
- **Batch downloads** — export a collection of selectd frames together
- **Video details** — see informtion such as duration, resolution, format, and file size
- **Local processing** — video files are handled in the browser 

## Using Frameflow

1. Open Frameflow and choose a video from your device or drag it into the upload area.
2. Use the video player, timeline and frame-step controls to find a moment.
3. Capture the displayed frame, or open the extraction tool to select a time range and frame count.
4. Review your captures in the gallery. Select the frames you want to keep or export.
5. Choose the export format and settings then download your frames.

Video playback depends on the codecs supported by the browser and device you are using.

## Local development

### Requirements

- Node.js 20.19+ or 22.12+
- npm

### Setup

Clone the repository and install its dependencies:

```bash
git clone https://github.com/Grainlet/Frameflow.git
cd Frameflow
npm install
```

Start the development server:

```bash
npm run dev
```

Vite will print the local address in the terminal, usually `http://localhost:5173`.

### Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server. |
| `npm run build` | Create the production build in `dist/`. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run ESLint. |
| `npm run deploy` | Build and publish `dist/` using `gh-pages`. |

## Built with

- [React](https://react.dev/) — interface
- [Canva](https://www.canva.com/) — Logo Design
- [Vite](https://vite.dev/) — development server and build tool
- [Lucide React](https://lucide.dev/) — interface icons
- [JSZip](https://stuk.github.io/jszip/) — packaged frame downloads
- Browser File, Video, Canvas, and IndexedDB APIs — local video handling, frame capture, and browser storage

---

<div align="center">
  Made by <a href="https://github.com/Grainlet">Gokul S</a>
  <br />
  <a href="https://github.com/Grainlet/Frameflow">GitHub repository</a>
</div>
