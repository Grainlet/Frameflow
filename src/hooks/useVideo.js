import { useCallback, useEffect, useState } from "react";
import useLocalStorage from "./useLocalStorage";

const SUPPORTED_FORMATS = new Set(["mp4", "webm", "mov", "m4v"]);

export default function useVideo() {
  const [video, setVideo] = useState(null);
  const [metadata, setMetadata] = useState(null);
  const [error, setError] = useState("");
  const [recentVideo, setRecentVideo] = useLocalStorage(
    "frameflow.recentVideo",
    null
  );

  const loadVideo = useCallback((file) => {
    if (!file) return false;

    const extension = file.name.split(".").pop().toLowerCase();

    if (!SUPPORTED_FORMATS.has(extension)) {
      setError("Unsupported format. Please choose MP4, WEBM, MOV or M4V.");
      return false;
    }

    if (file.size === 0) {
      setError("This file is empty. Please choose another video.");
      return false;
    }

    const url = URL.createObjectURL(file);

    setVideo({ file, url });
    setMetadata(null);
    setError("");

    return true;
  }, []);

  const handleMetadataLoaded = useCallback((event) => {
    if (!video) return;

    const element = event.currentTarget;
    const details = {
      duration: Number.isFinite(element.duration) ? element.duration : null,
      width: element.videoWidth,
      height: element.videoHeight
    };

    setMetadata(details);

    setRecentVideo({
      name: video.file.name,
      size: video.file.size,
      duration: details.duration,
      width: details.width,
      height: details.height,
      lastOpened: Date.now()
    });
  }, [video, setRecentVideo]);

  const handlePlaybackError = useCallback(() => {
    setError(
      "This video could not be decoded. Try an MP4 (H.264) or WebM video."
    );
  }, []);

  const clearVideo = useCallback(() => {
    setVideo(null);
    setMetadata(null);
    setError("");
  }, []);

 const videoUrl = video?.url;

useEffect(() => {
  return () => {
    if (videoUrl) URL.revokeObjectURL(videoUrl);
  };
}, [videoUrl]);

  return {
    video,
    metadata,
    error,
    recentVideo,
    loadVideo,
    handleMetadataLoaded,
    handlePlaybackError,
    clearVideo
  };
}
