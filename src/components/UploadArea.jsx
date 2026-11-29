import { useRef, useState } from "react";
import { Upload } from "lucide-react";

export default function UploadArea({
  onFileSelected,
  recentVideo,
  compact = false
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  function handleFiles(files) {
    const file = files?.[0];

    if (file) onFileSelected(file);
    if (inputRef.current) inputRef.current.value = "";
  }

  function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);
    handleFiles(event.dataTransfer.files);
  }

  function handleDragLeave(event) {
    if (
      event.relatedTarget instanceof Node &&
      event.currentTarget.contains(event.relatedTarget)
    ) {
      return;
    }

    setIsDragging(false);
  }

  return (
    <>
      <section
        className={`upload-dropzone${isDragging ? " is-dragging" : ""}${compact ? " compact" : ""}`}
        aria-label="Video upload area"
        onDragEnter={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          className="file-input"
          type="file"
          accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v"
          aria-label="Choose a video file"
          onChange={(event) => handleFiles(event.target.files)}
        />

        {compact ? (
          <button
            className="replace-button"
            type="button"
            onClick={() => inputRef.current?.click()}
          >
            Replace video
          </button>
        ) : (
          <>
            <span className="upload-icon">
              <Upload size={23} strokeWidth={1.7} />
            </span>

            <h3>DROP YOUR VIDEO HERE</h3>
            <p>or choose a file from your device</p>

            <button
              className="upload-button"
              type="button"
              onClick={() => inputRef.current?.click()}
            >
              Browse files
            </button>

            <span className="upload-formats">
              MP4, WEBM, MOV, M4V
            </span>
          </>
        )}
      </section>

      {!compact && recentVideo?.name && (
        <p className="recent-video">
          RECENT FILE <span>{recentVideo.name}</span>
          <span className="recent-note">If you like the project, don't forget to star it on GitHub!</span>
        </p>
      )}
    </>
  );
}
