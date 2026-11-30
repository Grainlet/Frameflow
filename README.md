<div align="center">
  <h1>Frameflow</h1>
  <img src="https://i.ibb.co/Fb334Ysq/image.png" alt="Frameflow" width="220" />
  <p>Find the frame you want. Save it at the quality you need.</p>
  <img src="https://img.shields.io/badge/Star%20The-Project!-blue?style=plastic" alt="Star The">

</div>

---

Frameflow is a browser-based video frame tool. Load a video, move through it frame by frame, capture a single moment, or extract a set of frames from a chosen section.

## The idea

I wanted to build a simple tool that makes finding and extracting specific frames from videos easier. Most of the time, getting a particular frame requires manually pausing, taking screenshots, or working through a video editor. Frameflow brings these features together in one browser-based tool.

The goal was to make frame extraction precise and convenient, with individual frame navigation, singleframe capture, range extraction, a gallery to manage captures, and flexible export settings

## Problems and struggles

One of the biggest challenges was working with video directly in the browser. Different browsers and devices support different video formats and codecs, so not every video plays or processes the same way

Getting accurate frameframe navigation and making sure captures matched the selected timestamp also required attention. I had to work through issues involving video seeking, frame extraction, export quality, and handling multiple captures

Building the gallery and batch export system was another challenge. I wanted users to be able to preview, sort, select, and export multiple frames without making the interface complicated.

There were also development and integration issues along the way, particularly with Vite, browser APIs, and video-processing compatibility. Solving these problems helped me understand browser-based media handling much better.

## Tech stack

React — building the user interface and components

Vite — development environment and production builds

JavaScript — application logic and video handling

Lucide React — interface icons

JSZip — packaging multiple captured frames for download

File API — loading videos from the user's device

HTML Video API — video playback and seeking

Canvas API — capturing and exporting video frames

IndexedDB — browser-side storage

## AI - DISCLOSURE
No AI was used directly in the making of frameflow, however GPT was used to debug some crtical core mechanism errors which i could not find a solution online

## What it does

- **Framebyframe navigation** — move through a video one frame at a timein either direction
- **Singleframe capture** — save the frame currently shown in the player
- **Range extraction** — choose start and end points, then set how many frames to extract from that section
- **Frame gallery** — review captures, sort them, select multiple frames, preview them or remove the ones you do not need
- **Export controls** — download frames as PNG or JPEG, choose an output resolution, and adjust JPEG quality
- **Batch downloads** — export a collection of selectd frames together
- **Video details** — see informtion such as duration, resolution, format, and file size
- **Local processing** — video files are handled in the browser 

## Using Frameflow

1. Open Frameflow and choose a video from your device or drag it into the upload area
2. Use the video player, timeline and frame-step controls to find a moment
3. Capture the displayed frame, or open the extraction tool to select a time range and frame count
4. Review your captures in the gallery. Select the frames you want to keep or export
5. Choose the export format and settings then download your frames

Video playback depends on the codecs supported by the browser and device you are using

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

---


<table>
  <tr>
    <td width="50%">
      <img src="https://i.ibb.co/NgNF3gxb/Capture.png" alt="Frameflow Home" width="100%">
      <p align="center">Home & Video Upload</p>
    </td>
    <td width="50%">
      <img src="https://i.ibb.co/GQ3DhS1J/Capture.png" alt="Frameflow Editor" width="100%">
      <p align="center">Video Editor</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="https://i.ibb.co/tMcHrBzN/Capture.png" alt="Frameflow Gallery" width="100%">
      <p align="center">Frame Gallery</p>
    </td>
    <td width="50%">
      <img src="https://i.ibb.co/4wmdHgxd/Capture.png" alt="Frameflow Export" width="100%">
      <p align="center">Export Settings</p>
    </td>
  </tr>
</table>


---

<div align="center">
  Made by <a href="https://github.com/Grainlet">Gokul :)</a>
  <br />
  <a href="https://github.com/Grainlet/Frameflow">GitHub repository</a>
</div>
