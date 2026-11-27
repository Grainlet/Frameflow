import { useMemo } from "react";
import { Camera } from "lucide-react";
import { formatMinuteSecond } from "../utils/timeInput";

export default function SingleFrameCapture({
  currentTime,
  duration,
  onSeek,
  onCapture,
  isCapturing,
  status
}) {
  const timestamp = useMemo(() => {
    const base = formatMinuteSecond(currentTime);
    const milliseconds = String(Math.floor((currentTime % 1) * 1000)).padStart(3, "0");
    return `${base}.${milliseconds}`;
  }, [currentTime]);

  return (
    <section className="single-frame-panel">
      <header className="single-frame-header">
        <div>
          <h3>Capture a single frame</h3>
          <p>Drag the timeline to choose the exact moment you want.</p>
        </div>
        <time>{timestamp}</time>
      </header>

      <label className="timeline-label" htmlFor="frame-timeline">
        VIDEO TIMELINE
      </label>

      <input
        id="frame-timeline"
        className="single-frame-timeline"
        type="range"
        min="0"
        max={duration}
        step="0.01"
        value={Math.min(currentTime, duration)}
        onChange={(event) => onSeek(Number(event.target.value))}
        disabled={!duration}
      />

      <div className="timeline-endpoints">
        <span>00:00</span>
        <span>{formatMinuteSecond(duration)}</span>
      </div>

      <div className="single-frame-actions">
        <button
          type="button"
          className="capture-button"
          onClick={onCapture}
          disabled={isCapturing || !duration}
        >
          <Camera size={16} />
          {isCapturing ? "Capturing..." : "Capture frame"}
        </button>

        {status && <span role="status" className="extract-status">{status}</span>}
      </div>
    </section>
  );
}
