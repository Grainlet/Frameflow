import { useMemo, useState } from "react";
import { Download, Trash2 } from "lucide-react";
import { formatTimestamp } from "../utils/videoMetadata";

export default function FrameGallery({
  frames,
  onDownload,
  onDeleteSelected,
  isZipping,
  error
}) {
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [sortOrder, setSortOrder] = useState("oldest");

  const sortedFrames = useMemo(() => {
    return [...frames].sort((a, b) =>
      sortOrder === "oldest"
        ? a.timestamp - b.timestamp
        : b.timestamp - a.timestamp
    );
  }, [frames, sortOrder]);

  const selectedFrames = sortedFrames.filter((frame) => selectedIds.has(frame.id));
  const allSelected = frames.length > 0 && selectedFrames.length === frames.length;

  function toggleFrame(id) {
    setSelectedIds((previous) => {
      const next = new Set(previous);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function toggleAll() {
    setSelectedIds(allSelected ? new Set() : new Set(frames.map((frame) => frame.id)));
  }

  async function handleDelete() {
    if (await onDeleteSelected(selectedFrames.map((frame) => frame.id))) {
      setSelectedIds(new Set());
    }
  }

  return (
    <section className="frame-gallery">
      <header className="gallery-header">
        <div>
          <span>YOUR COLLECTION</span>
          <h3>Extracted frames</h3>
          <p>{frames.length} images · {selectedFrames.length} selected</p>
        </div>

        <label className="gallery-sort">
          <span>SORT BY</span>
          <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
            <option value="oldest">Oldest first</option>
            <option value="newest">Newest first</option>
          </select>
        </label>
      </header>

      {error && <p className="video-error" role="alert">{error}</p>}

      {frames.length === 0 ? (
        <div className="gallery-empty">
          <h4>No extracted frames yet</h4>
          <p>Use Extract frames or Single frame to build your collection.</p>
        </div>
      ) : (
        <>
          <div className="gallery-toolbar">
            <button type="button" onClick={toggleAll}>
              {allSelected ? "Deselect all" : "Select all"}
            </button>

            <div>
              <button
                className="gallery-action"
                type="button"
                disabled={!selectedFrames.length || isZipping}
                onClick={() => onDownload(selectedFrames)}
              >
                <Download size={14} />
                Download selected
              </button>

              <button
                className="gallery-action"
                type="button"
                disabled={isZipping}
                onClick={() => onDownload(sortedFrames)}
              >
                Download all
              </button>

              <button
                className="gallery-delete"
                type="button"
                disabled={!selectedFrames.length}
                onClick={handleDelete}
              >
                <Trash2 size={14} />
                Delete selected
              </button>
            </div>
          </div>

          <ul className="frame-grid">
            {sortedFrames.map((frame, index) => {
              const selected = selectedIds.has(frame.id);

              return (
                <li className={`frame-card${selected ? " selected" : ""}`} key={frame.id}>
                  <figure>
                    <img src={frame.url} alt={`Extracted frame ${index + 1}`} loading="lazy" />
                    <figcaption>
                      <label className="frame-selection">
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => toggleFrame(frame.id)}
                        />
                        <span>FRAME {String(index + 1).padStart(3, "0")}</span>
                      </label>
                      <time>{formatTimestamp(frame.timestamp)}</time>
                      <a href={frame.url} download={frame.name} className="frame-download" aria-label={`Download frame ${index + 1}`}>
                        <Download size={14} />
                      </a>
                    </figcaption>
                  </figure>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
