import { useState } from "react";
import { Download } from "lucide-react";
import useLocalStorage from "../hooks/useLocalStorage";
import { extractFrames } from "../utils/frameExtraction";

export default function FrameExtractor({ file, duration, onComplete }) {
  const [startTime, setStartTime] = useState("0");
const [endTime, setEndTime] = useState(() =>
  Number.isFinite(duration) ? duration.toFixed(3) : ""
);
  const [frameCount, setFrameCount] = useLocalStorage(
    "frameflow.frameCount",
    "12"
  );
  const [isExtracting, setIsExtracting] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setStatus("");

    const start = Number(startTime);
    const end = Number(endTime);
    const count = Number(frameCount);

    if (
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      start < 0 ||
      end <= start ||
      end > duration
    ) {
      setError("Enter a valid start and end time within the video duration.");
      return;
    }

    if (!Number.isInteger(count) || count < 1 || count > 100) {
      setError("Choose a frame count between 1 and 100.");
      return;
    }

    setIsExtracting(true);

    try {
      const extracted = await extractFrames({
        file,
        start,
        end,
        count,
        onStatus: setStatus
      });

      onComplete(extracted);
    } catch (processingError) {
      setError(processingError.message || "Frame extraction failed.");
      setStatus("");
    } finally {
      setIsExtracting(false);
    }
  }

  return (
    <section className="extractor-panel">
      <header className="extractor-heading">
        <div>
          <h3>Extract frames</h3>
          <p>Choose a section of your video and how many frames to extract.</p>
        </div>
      </header>

      <form onSubmit={handleSubmit}>
        <div className="extractor-fields">
          <label className="extractor-field">
            <span>START TIME</span>
            <div className="field-input">
              <input
                type="number"
                min="0"
                max={duration || undefined}
                step="0.001"
                value={startTime}
                onChange={(event) => setStartTime(event.target.value)}
                disabled={isExtracting}
                required
              />
              <span>SEC</span>
            </div>
          </label>

          <label className="extractor-field">
            <span>END TIME</span>
            <div className="field-input">
              <input
                type="number"
                min="0"
                max={duration || undefined}
                step="0.001"
                value={endTime}
                onChange={(event) => setEndTime(event.target.value)}
                disabled={isExtracting}
                required
              />
              <span>SEC</span>
            </div>
          </label>

          <label className="extractor-field">
            <span>NUMBER OF FRAMES</span>
            <div className="field-input">
              <input
                type="number"
                min="1"
                max="100"
                step="1"
                value={frameCount}
                onChange={(event) => setFrameCount(event.target.value)}
                disabled={isExtracting}
                required
              />
              <span>IMAGES</span>
            </div>
          </label>
        </div>

        <p className="extractor-hint">
          Frames are sampled evenly across the selected duration.
          Maximum 100 frames per extraction.
        </p>

        <div className="extractor-submit-row">
          <button
            className="extract-submit"
            type="submit"
            disabled={isExtracting || !duration}
          >
            <Download size={15} />
            {isExtracting ? "Processing..." : "Extract frames"}
          </button>

          {status && (
            <span className="extract-status" role="status">
              {status}
            </span>
          )}
        </div>

        {error && (
          <p className="video-error" role="alert">{error}</p>
        )}
      </form>
    </section>
  );
}
