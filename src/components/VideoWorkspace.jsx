import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import UploadArea from "./UploadArea";
import FrameExtractor from "./FrameExtractor";
import FrameGallery from "./FrameGallery";
import useVideo from "../hooks/useVideo";
import { formatDuration, formatFileSize } from "../utils/videoMetadata";
import { downloadFramesAsZip } from "../utils/exportFrames";

export default function VideoWorkspace() {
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
  const [frames, setFrames] = useState([]);
  const [isZipping, setIsZipping] = useState(false);
  const [galleryError, setGalleryError] = useState("");
  const frameUrls = useRef([]);

  useEffect(() => {
    return () => {
      frameUrls.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  function clearGallery() {
    frameUrls.current.forEach((url) => URL.revokeObjectURL(url));
    frameUrls.current = [];
    setFrames([]);
  }

  function handleFileSelected(file) {
    if (loadVideo(file)) {
      clearGallery();
      setActiveTab("extract");
      setGalleryError("");
    }
  }

  function handleRemoveVideo() {
    clearGallery();
    clearVideo();
    setActiveTab("extract");
    setGalleryError("");
  }

  function handleExtractionComplete(extractedFrames) {
    const previousUrls = frameUrls.current;

    frameUrls.current = extractedFrames.map((frame) => frame.url);
    setFrames(extractedFrames);
    setGalleryError("");
    setActiveTab("gallery");

    previousUrls.forEach((url) => URL.revokeObjectURL(url));
  }

  async function handleDownloadAll() {
    setGalleryError("");
    setIsZipping(true);

    try {
      await downloadFramesAsZip(frames);
    } catch (downloadError) {
      setGalleryError(downloadError.message);
    } finally {
      setIsZipping(false);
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

          {error && <p className="video-error" role="alert">{error}</p>}
        </>
      ) : (
        <>
          <header className="workspace-header">
            <div className="workspace-heading">
              <span>VIDEO WORKSPACE</span>
              <h2>YOUR VIDEO</h2>
            </div>

            <div className="workspace-actions">
              <UploadArea compact onFileSelected={handleFileSelected} />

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

          <nav className="workspace-tabs" aria-label="Video tools">
            <button
              type="button"
              className={`workspace-tab${activeTab === "extract" ? " active" : ""}`}
              aria-pressed={activeTab === "extract"}
              onClick={() => setActiveTab("extract")}
            >
              Extract frames
            </button>

            <button
              type="button"
              className={`workspace-tab${activeTab === "gallery" ? " active" : ""}`}
              aria-pressed={activeTab === "gallery"}
              onClick={() => setActiveTab("gallery")}
            >
              Gallery <span>{frames.length}</span>
            </button>
          </nav>

          {activeTab === "extract" ? (
            <div className="video-layout">
              <section className="video-main">
                <figure className="video-figure">
                  <video
                    key={video.url}
                    className="video-player"
                    src={video.url}
                    controls
                    playsInline
                    preload="metadata"
                    onLoadedMetadata={handleMetadataLoaded}
                    onError={handlePlaybackError}
                  />
                  <figcaption>{video.file.name}</figcaption>
                </figure>

                {metadata && Number.isFinite(metadata.duration) && metadata.duration > 0 ? (
  <FrameExtractor
    key={video.url}
    file={video.file}
    duration={metadata.duration}
    onComplete={handleExtractionComplete}
  />
) : (
  <p className="extract-status">Loading video metadata...</p>
)}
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
                    <dd>{formatFileSize(video.file.size)}</dd>
                  </div>

                  <div>
                    <dt>FORMAT</dt>
                    <dd>{video.file.name.split(".").pop().toUpperCase()}</dd>
                  </div>
                </dl>
              </aside>
            </div>
          ) : (
            <FrameGallery
              frames={frames}
              onDownloadAll={handleDownloadAll}
              isZipping={isZipping}
              error={galleryError}
            />
          )}

          {error && <p className="video-error" role="alert">{error}</p>}
        </>
      )}
    </section>
  );
}
