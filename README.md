# Frameflow


Frameflow is a browser-based tool for capturing the perfect frame from your videos. Explore every moment with precise frame-by-frame controls and export high-resolution PNG images directly from your local video files.

## Features

-   **Frame-by-Frame Navigation**: Step through your video one frame at a time, forwards or backward, to find the exact moment you need.
-   **Full-Resolution Export**: Capture and download frames as PNG files at the video's original resolution without any quality loss.
-   **Private & Local**: All processing is done directly in your browser. Your video files never leave your computer.
-   **Precise Seeking**: Use the timeline slider for quick navigation and the step controls for fine-tuning your selection.
-   **Adjustable Frame Rate**: Set the correct FPS for your video (e.g., 24, 30, 60) to ensure accurate frame stepping.
-   **Keyboard Shortcuts**: Navigate efficiently with keyboard controls (`←` / `→` to step one frame, `Shift` + `←` / `→` to step ten frames).
-   **Drag & Drop Interface**: Easily load videos by dragging and dropping them into the workspace.
-   **Video Metadata**: Instantly view your video's duration, resolution, file size, and format.

## How to Use

1.  Open the Frameflow application in your browser.
2.  Drag and drop a supported video file (MP4, WebM, MOV, M4V) onto the upload area, or use the "Browse files" button to select one.
3.  Use the video player controls, seek bar, and frame-stepping buttons to navigate to the desired frame.
4.  Click the "Save frame" button to download the current frame as a high-quality PNG file.

## Technology Stack

-   **Frontend**: React
-   **Build Tool**: Vite
-   **Icons**: Lucide React
-   **Core APIs**: All functionality is built using standard browser APIs, including the File API, Media Source Extensions, and the Canvas API for local file handling and frame rendering.

## Local Development

To run Frameflow on your local machine, follow these steps.

### Prerequisites

-   Node.js (v18 or later)
-   npm, yarn, or pnpm

### Installation & Setup

1.  **Clone the repository:**
    ```sh
    git clone https://github.com/grainlet/frameflow.git
    ```

2.  **Navigate to the project directory:**
    ```sh
    cd frameflow
    ```

3.  **Install dependencies:**
    ```sh
    npm install
    ```

4.  **Start the development server:**
    ```sh
    npm run dev
    ```

The application will be available at `http://localhost:5173` (or the next available port).

## Available Scripts

-   `npm run dev`: Starts the development server with Hot Module Replacement (HMR).
-   `npm run build`: Bundles the application for production into the `dist` directory.
-   `npm run lint`: Lints the source code using ESLint to identify and fix problems.
-   `npm run preview`: Serves the production build locally to preview the final application.
