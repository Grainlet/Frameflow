function waitForEvent(video, eventName, timeout = 20000) {
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      clearTimeout(timer);
      video.removeEventListener(eventName, onEvent);
      video.removeEventListener("error", onError);
    };

    const onEvent = () => {
      cleanup();
      resolve();
    };

    const onError = () => {
      cleanup();
      reject(new Error("The browser could not decode this video."));
    };

    const timer = setTimeout(() => {
      cleanup();
      reject(new Error(`Video processing timed out while waiting for ${eventName}.`));
    }, timeout);

    video.addEventListener(eventName, onEvent, { once: true });
    video.addEventListener("error", onError, { once: true });
  });
}

async function waitForPresentedFrame(video) {
  if (typeof video.requestVideoFrameCallback === "function") {
    return new Promise((resolve) => {
      let completed = false;

      const finish = (time) => {
        if (completed) return;
        completed = true;
        clearTimeout(fallback);
        resolve(time);
      };

      const fallback = setTimeout(() => {
        finish(video.currentTime);
      }, 1000);

      video.requestVideoFrameCallback((_, metadata) => {
        finish(metadata.mediaTime ?? video.currentTime);
      });
    });
  }

  await new Promise((resolve) => requestAnimationFrame(resolve));
  return video.currentTime;
}

async function seekVideo(video, timestamp) {
  const target = Math.min(
    Math.max(timestamp, 0),
    Math.max(0, video.duration - 0.001)
  );

  if (Math.abs(video.currentTime - target) > 0.0005) {
    const seekPromise = waitForEvent(video, "seeked");
    video.currentTime = target;
    await seekPromise;
  }

  if (video.readyState < 2) {
    await waitForEvent(video, "loadeddata");
  }

  return waitForPresentedFrame(video);
}

function captureCanvasFrame(video, canvas) {
  return new Promise((resolve, reject) => {
    const context = canvas.getContext("2d");

    if (!context) {
      reject(new Error("Could not initialize the canvas."));
      return;
    }

    try {
      context.drawImage(
        video,
        0,
        0,
        canvas.width,
        canvas.height
      );
    } catch {
      reject(new Error("Could not capture this video frame."));
      return;
    }

    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Could not export the captured frame."));
        return;
      }

      resolve(blob);
    }, "image/png");
  });
}

export async function extractFrames({
  file,
  start,
  end,
  count,
  onStatus
}) {
  if (!file || !Number.isFinite(start) || !Number.isFinite(end)) {
    throw new Error("Invalid video or extraction range.");
  }

  if (start < 0 || end <= start) {
    throw new Error("The extraction range is invalid.");
  }

  if (!Number.isInteger(count) || count < 1 || count > 100) {
    throw new Error("Choose between 1 and 100 frames.");
  }

  const sourceURL = URL.createObjectURL(file);
  const video = document.createElement("video");
  const canvas = document.createElement("canvas");
  const frames = [];

  video.preload = "auto";
  video.muted = true;
  video.playsInline = true;

  try {
    onStatus?.("Loading video...");

    const metadataPromise = waitForEvent(video, "loadedmetadata");

    video.src = sourceURL;
    video.load();

    await metadataPromise;

    if (!Number.isFinite(video.duration) || end > video.duration + 0.001) {
      throw new Error("The extraction range exceeds the video duration.");
    }

    if (!video.videoWidth || !video.videoHeight) {
      throw new Error("The video has no accessible image dimensions.");
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    if (video.readyState < 2) {
      onStatus?.("Preparing video decoder...");
      await waitForEvent(video, "loadeddata");
    }

    for (let index = 0; index < count; index++) {
      const timestamp = count === 1
        ? (start + end) / 2
        : start + (index * (end - start) / count);

      onStatus?.(`Extracting frame ${index + 1} of ${count}...`);

      const actualTimestamp = await seekVideo(video, timestamp);
      const blob = await captureCanvasFrame(video, canvas);
      const url = URL.createObjectURL(blob);

      frames.push({
        id: `${Date.now()}_${index}`,
        name: `frame-${String(index + 1).padStart(3, "0")}.png`,
        blob,
        url,
        timestamp: actualTimestamp,
        requestedTimestamp: timestamp
      });
    }

    onStatus?.("Extraction complete.");

    return frames;
  } catch (error) {
    frames.forEach((frame) => URL.revokeObjectURL(frame.url));
    throw error;
  } finally {
    video.pause();
    video.removeAttribute("src");
    video.load();
    URL.revokeObjectURL(sourceURL);
    canvas.width = 0;
    canvas.height = 0;
  }
}
