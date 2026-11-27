import { useCallback, useEffect, useState } from "react";

export default function useFrameNavigation(videoRef, videoUrl) {
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [frameRate, setFrameRate] = useState(30);

  const syncTime = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    setCurrentTime(video.currentTime || 0);
    setDuration(Number.isFinite(video.duration) ? video.duration : 0);
  }, [videoRef]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const events = ["loadedmetadata", "timeupdate", "seeked", "durationchange"];

    events.forEach((event) => video.addEventListener(event, syncTime));

    syncTime();

    return () => {
      events.forEach((event) => video.removeEventListener(event, syncTime));
    };
  }, [videoUrl, syncTime]);

  const seekTo = useCallback((time) => {
    const video = videoRef.current;

    if (!video || !Number.isFinite(time)) return;

    const maxTime = Number.isFinite(video.duration)
      ? video.duration
      : time;

    const target = Math.min(Math.max(time, 0), maxTime);

    video.currentTime = target;
    setCurrentTime(target);
  }, [videoRef]);

  const stepFrame = useCallback((direction, count = 1) => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.currentTime)) return;

    video.pause();

    const frameDuration = 1 / frameRate;
    seekTo(video.currentTime + direction * count * frameDuration);
  }, [videoRef, frameRate, seekTo]);

  return {
    currentTime,
    duration,
    frameRate,
    setFrameRate,
    seekTo,
    stepFrame
  };
}
