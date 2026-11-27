import { Download, Images } from "lucide-react";
import { formatTimestamp } from "../utils/videoMetadata";

export default function FrameGallery({
  frames,
  onDownloadAll,
  isZipping,
  error
}) {
  return (
    <section className="frame-gallery">
      <header className="gallery-header">
        <div>
          <span>YOUR COLLECTION</span>
          <h3>Extracted frames</h3>
          <p>{frames.length} images available</p>
        </div>

        <button
          className="gallery-download-all"
          type="button"
          onClick={onDownloadAll}
          disabled={!frames.length || isZipping}
        >
          <Download size={15} />
          {isZipping ? "Preparing ZIP..." : "Download all"}
        </button>
      </header>

      {error && (
        <p className="video-error" role="alert">{error}</p>
      )}

      {frames.length === 0 ? (
        <div className="gallery-empty">
          <Images size={30} strokeWidth={1.5} />
          <h4>No extracted frames yet</h4>
          <p>Switch to Extract frames to create your collection.</p>
        </div>
      ) : (
        <ul className="frame-grid">
          {frames.map((frame, index) => (
            <li className="frame-card" key={frame.id}>
              <figure>
                <img
                  src={frame.url}
                  alt={`Extracted frame ${index + 1}`}
                  loading="lazy"
                />

                <figcaption>
                  <div>
                    <span>FRAME {String(index + 1).padStart(3, "0")}</span>
                    <time>{formatTimestamp(frame.timestamp)}</time>
                  </div>

                  <a
                    className="frame-download"
                    href={frame.url}
                    download={frame.name}
                    aria-label={`Download frame ${index + 1}`}
                    title="Download image"
                  >
                    <Download size={15} />
                  </a>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
