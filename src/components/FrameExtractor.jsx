import { useState } from "react";
import { Download } from "lucide-react";
import useLocalStorage from "../hooks/useLocalStorage";
import { extractFrames } from "../utils/frameExtraction";
import {
  formatMinuteSecond,
  maskMinuteSecond,
  parseMinuteSecond
} from "../utils/timeInput";

export default function FrameExtractor({ file, duration, onComplete }) {
  const [startTime, setStartTime] = useState("00:00");
  const [endTime, setEndTime] = useState(() => formatMinuteSecond(duration));
  const [frameCount, setFrameCount] = useLocalStorage("frameflow.frameCount", "12");
  const [isExtracting, setIsExtracting] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const safeDuration =
    Number.isFinite(duration) && duration > 0 ? duration : 0;

  const parsedStart = parseMinuteSecond(startTime);
  const parsedEnd = parseMinuteSecond(endTime);

  const startValue = Math.min(
    safeDuration,
    Math.max(0, parsedStart ?? 0)
  );

  const endValue = Math.min(
    safeDuration,
    Math.max(0, parsedEnd ?? safeDuration)
  );

  const minimumGap = Math.min(1, safeDuration);

  const startPercent = safeDuration
    ? (startValue / safeDuration) * 100
    : 0;

  const endPercent = safeDuration
    ? (endValue / safeDuration) * 100
    : 100;

  function handleStartSlider(event) {
    const next = Number(event.target.value);
    const latestEnd = parseMinuteSecond(endTime) ?? safeDuration;

    const clamped = Math.max(
      0,
      Math.min(next, latestEnd - minimumGap)
    );

    setStartTime(formatMinuteSecond(clamped));
  }

  function handleEndSlider(event) {
    const next = Number(event.target.value);
    const latestStart = parseMinuteSecond(startTime) ?? 0;

    const clamped = Math.min(
      safeDuration,
      Math.max(next, latestStart + minimumGap)
    );

    setEndTime(formatMinuteSecond(clamped));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setStatus("");

    const start = parseMinuteSecond(startTime);
    const end = parseMinuteSecond(endTime);
    const count = Number(frameCount);

    if (start === null || end === null) {
      setError(
        "Enter times in MM:SS format. Seconds must be between 00 and 59."
      );
      return;
    }

    if (start >= end || end > duration) {
      setError("Choose a valid range within the video duration.");
      return;
    }

    if (!Number.isInteger(count) || count < 1 || count > 100) {
      setError("Choose between 1 and 100 frames.");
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

      await onComplete(extracted);
      setStatus("Extraction complete.");
    } catch (processingError) {
      setError(
        processingError.message || "Frame extraction failed."
      );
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
          <p>
            Choose a section of your video and the number of frames.
          </p>
        </div>
      </header>

      <form onSubmit={handleSubmit}>
        <div className="extract-range-block">
          <div className="extract-range-heading">
            <span>SELECT VIDEO RANGE</span>

            <span className="extract-range-duration">
              {formatMinuteSecond(safeDuration)}
            </span>
          </div>

          <div
            className="extract-range-slider"
            aria-label="Video extraction range"
          >
            <div className="extract-range-track" />

            <div
              className="extract-range-selection"
              style={{
                left: `${startPercent}%`,
                width: `${Math.max(0, endPercent - startPercent)}%`
              }}
            />

            <input
              className="extract-range-handle extract-range-start"
              type="range"
              min="0"
              max={safeDuration || 1}
              step={safeDuration < 1 ? 0.1 : 1}
              value={startValue}
              onChange={handleStartSlider}
              disabled={isExtracting || !safeDuration}
              aria-label="Extraction start time"
            />

            <input
              className="extract-range-handle extract-range-end"
              type="range"
              min="0"
              max={safeDuration || 1}
              step={safeDuration < 1 ? 0.1 : 1}
              value={endValue}
              onChange={handleEndSlider}
              disabled={isExtracting || !safeDuration}
              aria-label="Extraction end time"
            />
          </div>

          <div className="extract-range-values">
            <span>
              START <strong>{formatMinuteSecond(startValue)}</strong>
            </span>

            <span>
              END <strong>{formatMinuteSecond(endValue)}</strong>
            </span>
          </div>
        </div>

        <div className="extractor-fields">
          <label className="extractor-field">
            <span>START TIME</span>

            <input
              className="time-input"
              type="text"
              inputMode="numeric"
              maxLength={7}
              placeholder="00:00"
              value={startTime}
              onChange={(event) =>
                setStartTime(maskMinuteSecond(event.target.value))
              }
              disabled={isExtracting}
              required
            />
          </label>

          <label className="extractor-field">
            <span>END TIME</span>

            <input
              className="time-input"
              type="text"
              inputMode="numeric"
              maxLength={7}
              placeholder="00:00"
              value={endTime}
              onChange={(event) =>
                setEndTime(maskMinuteSecond(event.target.value))
              }
              disabled={isExtracting}
              required
            />
          </label>

          <label className="extractor-field">
            <span>NUMBER OF FRAMES</span>

            <input
              className="time-input"
              type="number"
              min="1"
              max="100"
              step="1"
              value={frameCount}
              onChange={(event) => setFrameCount(event.target.value)}
              disabled={isExtracting}
              required
            />
          </label>
        </div>

        <p className="extractor-hint">
          Drag either handle to adjust the range, or enter exact times below.
          Maximum 100 frames per extraction.
        </p>

        <div className="extractor-submit-row">
          <button
            className="extract-submit"
            type="submit"
            disabled={isExtracting}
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
          <p className="video-error" role="alert">
            {error}
          </p>
        )}
      </form>
    </section>
  );
}
