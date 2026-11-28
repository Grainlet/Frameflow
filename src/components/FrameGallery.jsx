
import { useEffect, useMemo, useState } from "react";
import {
  Download,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { formatTimestamp } from "../utils/videoMetadata";

export default function FrameGallery({
  frames,
  onDownload,
  onDownloadSingle,
  onDeleteSelected,
  isZipping,
  error
}) {
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [sortOrder, setSortOrder] = useState("oldest");
  const [previewIndex, setPreviewIndex] = useState(null);

  const [exportFormat, setExportFormat] = useState("png");
  const [exportResolution, setExportResolution] = useState("original");
  const [exportQuality, setExportQuality] = useState(90);

  const sortedFrames = useMemo(() => {
    return [...frames].sort((a, b) =>
      sortOrder === "oldest"
        ? a.timestamp - b.timestamp
        : b.timestamp - a.timestamp
    );
  }, [frames, sortOrder]);

  const selectedFrames = sortedFrames.filter((frame) =>
    selectedIds.has(frame.id)
  );

  const allSelected =
    frames.length > 0 && selectedFrames.length === frames.length;

  const frameCount = sortedFrames.length;

  const previewFrame =
    previewIndex !== null ? sortedFrames[previewIndex] ?? null : null;

  const exportSettings = {
    format: exportFormat,
    resolution: exportResolution,
    quality: exportQuality
  };

  // Full-screen preview keyboard controls.
  useEffect(() => {
    if (previewIndex === null || frameCount === 0) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setPreviewIndex(null);
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();

        setPreviewIndex((current) =>
          current === null
            ? null
            : (current - 1 + frameCount) % frameCount
        );
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();

        setPreviewIndex((current) =>
          current === null
            ? null
            : (current + 1) % frameCount
        );
      }
    }

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [previewIndex, frameCount]);

  function toggleFrame(id) {
    setSelectedIds((previous) => {
      const next = new Set(previous);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  }

  function toggleAll() {
    setSelectedIds(
      allSelected
        ? new Set()
        : new Set(frames.map((frame) => frame.id))
    );
  }

  async function handleDelete() {
    if (!selectedFrames.length) return;

    const deleted = await onDeleteSelected(
      selectedFrames.map((frame) => frame.id)
    );

    if (deleted) {
      setSelectedIds(new Set());
      setPreviewIndex(null);
    }
  }

  function showPrevious() {
    setPreviewIndex((current) =>
      current === null
        ? null
        : (current - 1 + frameCount) % frameCount
    );
  }

  function showNext() {
    setPreviewIndex((current) =>
      current === null
        ? null
        : (current + 1) % frameCount
    );
  }

  function openPreview(index) {
    setPreviewIndex(index);
  }

  return (
    <section className="frame-gallery">
      <header className="gallery-header">
        <div>
          <span>YOUR COLLECTION</span>
          <h3>Extracted frames</h3>
          <p>
            {frames.length} images · {selectedFrames.length} selected
          </p>
        </div>

        <label className="gallery-sort">
          <span>SORT BY</span>

          <select
            value={sortOrder}
            onChange={(event) => {
              setSortOrder(event.target.value);
              setPreviewIndex(null);
            }}
          >
            <option value="oldest">Oldest first</option>
            <option value="newest">Newest first</option>
          </select>
        </label>
      </header>

      {error && (
        <p className="video-error" role="alert">
          {error}
        </p>
      )}

      {frames.length === 0 ? (
        <div className="gallery-empty">
          <h4>No extracted frames yet</h4>
          <p>
            Use Extract frames or Single frame to build your collection.
          </p>
        </div>
      ) : (
        <>
          {/* Export settings */}

          <div className="gallery-export-settings">
            <label>
              <span>FORMAT</span>

              <select
                value={exportFormat}
                onChange={(event) =>
                  setExportFormat(event.target.value)
                }
              >
                <option value="png">PNG</option>
                <option value="jpg">JPG</option>
              </select>
            </label>

            <label>
              <span>RESOLUTION</span>

              <select
                value={exportResolution}
                onChange={(event) =>
                  setExportResolution(event.target.value)
                }
              >
                <option value="original">Original</option>
                <option value="high">High · 1920px</option>
                <option value="medium">Medium · 1280px</option>
                <option value="low">Low · 720px</option>
              </select>
            </label>

            <label className="export-quality">
              <span>
                JPG QUALITY <strong>{exportQuality}%</strong>
              </span>

              <input
                type="range"
                min="50"
                max="100"
                step="5"
                value={exportQuality}
                disabled={exportFormat !== "jpg"}
                onChange={(event) =>
                  setExportQuality(Number(event.target.value))
                }
              />
            </label>
          </div>

          {/* Gallery toolbar */}

          <div className="gallery-toolbar">
            <button type="button" onClick={toggleAll}>
              {allSelected ? "Deselect all" : "Select all"}
            </button>

            <div>
              <button
                className="gallery-action"
                type="button"
                disabled={!selectedFrames.length || isZipping}
                onClick={() =>
                  onDownload(selectedFrames, exportSettings)
                }
              >
                <Download size={14} />
                Download selected
              </button>

              <button
                className="gallery-action"
                type="button"
                disabled={isZipping}
                onClick={() =>
                  onDownload(sortedFrames, exportSettings)
                }
              >
                Download all
              </button>

              <button
                className="gallery-delete"
                type="button"
                disabled={!selectedFrames.length || isZipping}
                onClick={handleDelete}
              >
                <Trash2 size={14} />
                Delete selected
              </button>
            </div>
          </div>

          {/* Frame grid */}

          <ul className="frame-grid">
            {sortedFrames.map((frame, index) => {
              const selected = selectedIds.has(frame.id);

              return (
                <li
                  className={`frame-card${selected ? " selected" : ""}`}
                  key={frame.id}
                >
                  <figure>
                    <button
                      className="frame-preview-button"
                      type="button"
                      onClick={() => openPreview(index)}
                      aria-label={`View frame ${index + 1} full screen`}
                    >
                      <img
                        src={frame.url}
                        alt={`Extracted frame ${index + 1}`}
                        loading="lazy"
                      />

                      <span className="frame-preview-label">
                        VIEW
                      </span>
                    </button>

                    <figcaption>
                      <label className="frame-selection">
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => toggleFrame(frame.id)}
                        />

                        <span>
                          FRAME {String(index + 1).padStart(3, "0")}
                        </span>
                      </label>

                      <time>
                        {formatTimestamp(frame.timestamp)}
                      </time>

                      <button
                        type="button"
                        className="frame-download"
                        disabled={isZipping}
                        onClick={() =>
                          onDownloadSingle(frame, exportSettings)
                        }
                        aria-label={`Download frame ${index + 1}`}
                      >
                        <Download size={14} />
                      </button>
                    </figcaption>
                  </figure>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {/* Full-screen image preview */}

      {previewFrame && (
        <div
          className="frame-lightbox"
          onClick={() => setPreviewIndex(null)}
        >
          <div
            className="frame-lightbox-content"
            role="dialog"
            aria-modal="true"
            aria-label="Full-screen frame preview"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="frame-lightbox-header">
              <div>
                <strong>
                  FRAME {String(previewIndex + 1).padStart(3, "0")}
                </strong>

                <span>
                  {formatTimestamp(previewFrame.timestamp)}
                </span>
              </div>

              <button
                type="button"
                className="frame-lightbox-close"
                onClick={() => setPreviewIndex(null)}
                aria-label="Close preview"
              >
                <X size={21} />
              </button>
            </header>

            <div className="frame-lightbox-stage">
              <button
                type="button"
                className="frame-lightbox-nav"
                onClick={showPrevious}
                aria-label="Previous frame"
                disabled={frameCount < 2}
              >
                <ChevronLeft size={25} />
              </button>

              <img
                src={previewFrame.url}
                alt={`Frame at ${formatTimestamp(
                  previewFrame.timestamp
                )}`}
              />

              <button
                type="button"
                className="frame-lightbox-nav"
                onClick={showNext}
                aria-label="Next frame"
                disabled={frameCount < 2}
              >
                <ChevronRight size={25} />
              </button>
            </div>

            <footer className="frame-lightbox-footer">
              <span>
                {previewIndex + 1} / {frameCount}
              </span>

              <button
                type="button"
                className="frame-lightbox-download"
                disabled={isZipping}
                onClick={() =>
                  onDownloadSingle(previewFrame, exportSettings)
                }
              >
                <Download size={15} />
                Download frame
              </button>
            </footer>
          </div>
        </div>
      )}
    </section>
  );
}
