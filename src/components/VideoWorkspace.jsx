
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

import UploadArea from "./UploadArea";
import FrameExtractor from "./FrameExtractor";
import SingleFrameCapture from "./SingleFrameCapture";
import FrameGallery from "./FrameGallery";

import useVideo from "../hooks/useVideo";

import {
  formatDuration,
  formatFileSize
} from "../utils/videoMetadata";

import {
  captureCurrentFrame
} from "../utils/frameExtraction";

import {
  downloadFramesAsZip,
  downloadFrame
} from "../utils/exportFrames";

import {
  getVideoKey,
  saveFrameRecords,
  getFrameRecords,
  deleteFrameRecords
} from "../utils/frameDatabase";

export default function VideoWorkspace() {
  const videoRef = useRef(null);
  const frameUrls = useRef(new Map());
  const restoreToken = useRef(0);

  const {
    video,
    metadata,
    error,
    recentVideo,
    loadVideo,
    handleMetadataLoaded,
    handlePlaybackError,
    clearVideo
  } = useVideo();

  const [activeTab, setActiveTab] = useState("extract");
  const [currentTime, setCurrentTime] = useState(0);
  const [frames, setFrames] = useState([]);
  const [galleryError, setGalleryError] = useState("");
  const [isZipping, setIsZipping] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [captureStatus, setCaptureStatus] = useState("");

  function releaseFrameURLs() {
    frameUrls.current.forEach((url) => {
      URL.revokeObjectURL(url);
    });

    frameUrls.current.clear();
  }

  function clearGallery() {
    releaseFrameURLs();
    setFrames([]);
  }

  useEffect(() => {
    return () => {
      restoreToken.current++;

      frameUrls.current.forEach((url) => {
        URL.revokeObjectURL(url);
      });

      frameUrls.current.clear();
    };
  }, []);

  async function handleFileSelected(file) {
    if (!loadVideo(file)) return;

    const token = ++restoreToken.current;

    clearGallery();

    setCurrentTime(0);
    setActiveTab("extract");
    setGalleryError("");
    setCaptureStatus("");

    try {
      const records = await getFrameRecords(getVideoKey(file));

      if (token !== restoreToken.current) return;

      const restoredFrames = records.map((record) => {
        const url = URL.createObjectURL(record.blob);

        frameUrls.current.set(record.id, url);

        return {
          ...record,
          url
        };
      });

      setFrames(restoredFrames);
    } catch (storageError) {
      if (token === restoreToken.current) {
        setGalleryError(
          `Could not restore gallery: ${storageError.message}`
        );
      }
    }
  }

  function handleRemoveVideo() {
    restoreToken.current++;

    clearGallery();
    clearVideo();

    setCurrentTime(0);
    setActiveTab("extract");
    setGalleryError("");
    setCaptureStatus("");
  }

  function handleLoadedMetadata(event) {
    handleMetadataLoaded(event);

    setCurrentTime(
      event.currentTarget.currentTime || 0
    );
  }

  function handleSeek(value) {
    const player = videoRef.current;

    if (!player) return;

    player.currentTime = value;
    setCurrentTime(value);
  }

  async function addFramesToGallery(newFrames) {
    if (!video?.file || !newFrames.length) return;

    newFrames.forEach((frame) => {
      frameUrls.current.set(frame.id, frame.url);
    });

    setFrames((previous) => [
      ...previous,
      ...newFrames
    ]);

    setGalleryError("");

    try {
      await saveFrameRecords(
        getVideoKey(video.file),
        newFrames
      );
    } catch (storageError) {
      setGalleryError(
        `Images are available for this session, but could not be saved permanently: ${storageError.message}`
      );
    }
  }

  async function handleSingleCapture() {
    const player = videoRef.current;

    if (!player || isCapturing) return;

    setIsCapturing(true);
    setCaptureStatus("");
    setGalleryError("");

    try {
      const frame = await captureCurrentFrame(player);

      await addFramesToGallery([frame]);

      setCaptureStatus("Frame added to gallery.");
    } catch (captureError) {
      setCaptureStatus(captureError.message);
    } finally {
      setIsCapturing(false);
    }
  }

  // Download selected frames or the entire gallery as a ZIP.
  async function handleDownload(downloadFrames, exportSettings) {
    setIsZipping(true);
    setGalleryError("");

    try {
      await downloadFramesAsZip(
        downloadFrames,
        exportSettings
      );
    } catch (downloadError) {
      setGalleryError(downloadError.message);
    } finally {
      setIsZipping(false);
    }
  }

  // Download one frame using the current export settings.
  async function handleDownloadSingle(frame, exportSettings) {
    setIsZipping(true);
    setGalleryError("");

    try {
      await downloadFrame(frame, exportSettings);
    } catch (downloadError) {
      setGalleryError(downloadError.message);
    } finally {
      setIsZipping(false);
    }
  }

  async function handleDeleteSelected(ids) {
    try {
      await deleteFrameRecords(ids);

      const idSet = new Set(ids);

      frames
        .filter((frame) => idSet.has(frame.id))
        .forEach((frame) => {
          URL.revokeObjectURL(frame.url);
          frameUrls.current.delete(frame.id);
        });

      setFrames((previous) =>
        previous.filter((frame) => !idSet.has(frame.id))
      );

      setGalleryError("");

      return true;
    } catch (deleteError) {
      setGalleryError(
        `Could not delete frames: ${deleteError.message}`
      );

      return false;
    }
  }

  return (
    <section
      className={`workspace${video ? " has-video" : ""}`}
      id="workspace"
    >
      {!video ? (
        <>
          <header className="workspace-heading">
            <span>VIDEO WORKSPACE</span>
            <h2>SELECT A VIDEO TO BEGIN</h2>
          </header>

          <UploadArea
            onFileSelected={handleFileSelected}
            recentVideo={recentVideo}
          />

          {error && (
            <p className="video-error" role="alert">
              {error}
            </p>
          )}
        </>
      ) : (
        <>
          {/* Workspace header */}

          <header className="workspace-header">
            <div className="workspace-heading">
              <span>VIDEO WORKSPACE</span>
              <h2>YOUR VIDEO</h2>
            </div>

            <div className="workspace-actions">
              <UploadArea
                compact
                onFileSelected={handleFileSelected}
              />

              <button
                className="remove-video-button"
                type="button"
                onClick={handleRemoveVideo}
                aria-label="Remove video"
              >
                <X size={17} />
              </button>
            </div>
          </header>

          {/* Video player and metadata */}

          <div className="video-layout">
            <section className="video-main">
              <figure className="video-figure">
                <video
                  ref={videoRef}
                  key={video.url}
                  className="video-player"
                  src={video.url}
                  controls
                  playsInline
                  preload="metadata"
                  onLoadedMetadata={handleLoadedMetadata}
                  onTimeUpdate={(event) =>
                    setCurrentTime(
                      event.currentTarget.currentTime
                    )
                  }
                  onSeeked={(event) =>
                    setCurrentTime(
                      event.currentTarget.currentTime
                    )
                  }
                  onError={handlePlaybackError}
                />

                <figcaption>
                  {video.file.name}
                </figcaption>
              </figure>
            </section>

            <aside className="video-information">
              <h3>VIDEO DETAILS</h3>

              <dl className="metadata-list">
                <div>
                  <dt>DURATION</dt>
                  <dd>
                    {metadata
                      ? formatDuration(metadata.duration)
                      : "Reading..."}
                  </dd>
                </div>

                <div>
                  <dt>RESOLUTION</dt>
                  <dd>
                    {metadata
                      ? `${metadata.width} × ${metadata.height}`
                      : "Reading..."}
                  </dd>
                </div>

                <div>
                  <dt>FILE SIZE</dt>
                  <dd>
                    {formatFileSize(video.file.size)}
                  </dd>
                </div>

                <div>
                  <dt>FORMAT</dt>
                  <dd>
                    {video.file.name
                      .split(".")
                      .pop()
                      .toUpperCase()}
                  </dd>
                </div>
              </dl>
            </aside>
          </div>

          {/* Workspace tabs */}

          <nav
            className="workspace-tabs"
            aria-label="Video tools"
          >
            <button
              type="button"
              className={`workspace-tab${
                activeTab === "extract" ? " active" : ""
              }`}
              aria-pressed={activeTab === "extract"}
              onClick={() => setActiveTab("extract")}
            >
              Extract frames
            </button>

            <button
              type="button"
              className={`workspace-tab${
                activeTab === "single" ? " active" : ""
              }`}
              aria-pressed={activeTab === "single"}
              onClick={() => setActiveTab("single")}
            >
              Single frame
            </button>

            <button
              type="button"
              className={`workspace-tab${
                activeTab === "gallery" ? " active" : ""
              }`}
              aria-pressed={activeTab === "gallery"}
              onClick={() => setActiveTab("gallery")}
            >
              Gallery <span>{frames.length}</span>
            </button>
          </nav>

          {/* Bulk frame extraction */}

          {activeTab === "extract" && metadata && (
            <FrameExtractor
              key={video.url}
              file={video.file}
              duration={metadata.duration}
              onComplete={addFramesToGallery}
            />
          )}

          {/* Single-frame capture */}

          {activeTab === "single" && metadata && (
            <SingleFrameCapture
              currentTime={currentTime}
              duration={metadata.duration}
              onSeek={handleSeek}
              onCapture={handleSingleCapture}
              isCapturing={isCapturing}
              status={captureStatus}
            />
          )}

          {/* Frame gallery */}

          {activeTab === "gallery" && (
            <FrameGallery
              frames={frames}
              onDownload={handleDownload}
              onDownloadSingle={handleDownloadSingle}
              onDeleteSelected={handleDeleteSelected}
              isZipping={isZipping}
              error={galleryError}
            />
          )}

          {error && (
            <p className="video-error" role="alert">
              {error}
            </p>
          )}
        </>
      )}
    </section>
  );
}
