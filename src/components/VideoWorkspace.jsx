import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Download, X } from "lucide-react";
import UploadArea from "./UploadArea";
import useVideo from "../hooks/useVideo";
import useFrameNavigation from "../hooks/useFrameNavigation";
import { formatDuration, formatFileSize, formatTimestamp } from "../utils/videoMetadata";
import { downloadCurrentFrame } from "../utils/frameCapture";

const FRAME_RATES = [23.976, 24, 25, 29.97, 30, 50, 59.94, 60];

export default function VideoWorkspace() {
  const videoRef = useRef(null);
  const [captureMessage, setCaptureMessage] = useState("");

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

  const {
    currentTime,
    duration,
    frameRate,
    setFrameRate,
    seekTo,
    stepFrame
  } = useFrameNavigation(videoRef, video?.url);

  useEffect(() => {
    if (!video) return;

    function handleKeyboard(event) {
      const target = event.target;
      const tag = target?.tagName?.toLowerCase();

      if (
        ["input", "textarea", "select"].includes(tag) ||
        target?.isContentEditable
      ) return;

      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();

        const direction = event.key === "ArrowLeft" ? -1 : 1;
        stepFrame(direction, event.shiftKey ? 10 : 1);
      }
    }

    window.addEventListener("keydown", handleKeyboard);

    return () => window.removeEventListener("keydown", handleKeyboard);
  }, [video?.url, stepFrame]);

  async function handleCapture() {
    try {
      await downloadCurrentFrame(videoRef.current);
      setCaptureMessage("Frame saved as PNG.");
    } catch (captureError) {
      setCaptureMessage(captureError.message);
    }
  }

  function handleRemoveVideo() {
    clearVideo();
    setCaptureMessage("");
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
            onFileSelected={loadVideo}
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
              <UploadArea compact onFileSelected={loadVideo} />

              <button
                className="remove-video-button"
                type="button"
                onClick={handleRemoveVideo}
                aria-label="Remove video"
                title="Remove video"
              >
                <X size={17} />
              </button>
            </div>
          </header>

          <div className="video-layout">
            <section className="video-main" aria-label="Video preview and navigation">
              <figure className="video-figure">
                <video
                  ref={videoRef}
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

              <section className="frame-controls" aria-label="Frame navigation">
                <div className="frame-control-header">
                  <span>FRAME POSITION</span>
                  <div className="timecode">
                    <strong>{formatTimestamp(currentTime)}</strong>
                    <span> / {formatTimestamp(duration)}</span>
                  </div>
                </div>

                <input
                  className="seek-range"
                  type="range"
                  min="0"
                  max={duration}
                  step={Math.max(0.001, 1 / frameRate / 10)}
                  value={Math.min(currentTime, duration)}
                  onChange={(event) => seekTo(Number(event.target.value))}
                  disabled={!metadata || duration <= 0}
                  aria-label="Seek video position"
                />

                <div className="frame-control-footer">
                  <div className="step-controls">
                    <button
                      type="button"
                      className="step-button"
                      onClick={() => stepFrame(-1)}
                      disabled={!metadata || currentTime <= 0}
                      title="Previous frame (Left Arrow)"
                      aria-label="Previous frame"
                    >
                      <ChevronLeft size={19} />
                      <span>Previous</span>
                    </button>

                    <button
                      type="button"
                      className="step-button"
                      onClick={() => stepFrame(1)}
                      disabled={!metadata || currentTime >= duration}
                      title="Next frame (Right Arrow)"
                      aria-label="Next frame"
                    >
                      <span>Next</span>
                      <ChevronRight size={19} />
                    </button>
                  </div>

                  <label className="frame-rate-control">
                    <span>STEP RATE</span>
                    <select
                      value={frameRate}
                      onChange={(event) => setFrameRate(Number(event.target.value))}
                    >
                      {FRAME_RATES.map((rate) => (
                        <option value={rate} key={rate}>
                          {rate} FPS
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="frame-control-bottom">
                  <span className="shortcut-hint">
                    ← / → Step one frame · Shift + ← / → Step ten
                  </span>

                  <button
                    type="button"
                    className="capture-button"
                    onClick={handleCapture}
                    disabled={!metadata}
                  >
                    <Download size={15} />
                    Save frame
                  </button>
                </div>

                {captureMessage && (
                  <p className="capture-status" role="status">
                    {captureMessage}
                  </p>
                )}
              </section>
            </section>

            <aside className="video-information">
              <h3>VIDEO DETAILS</h3>

              <dl className="metadata-list">
                <div>
                  <dt>DURATION</dt>
                  <dd>{metadata ? formatDuration(metadata.duration) : "Reading..."}</dd>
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

          {error && <p className="video-error" role="alert">{error}</p>}
        </>
      )}
    </section>
  );
}
