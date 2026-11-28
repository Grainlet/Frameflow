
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
      reject(new Error(`Timed out waiting for ${eventName}.`));
    }, timeout);

    video.addEventListener(eventName, onEvent, { once: true });
    video.addEventListener("error", onError, { once: true });
  });
}

async function waitForPresentedFrame(video) {
  if (typeof video.requestVideoFrameCallback === "function") {
    await new Promise((resolve) => {
      let completed = false;
      let callbackId;

      const finish = () => {
        if (completed) return;

        completed = true;
        clearTimeout(fallback);

        if (
          callbackId !== undefined &&
          typeof video.cancelVideoFrameCallback === "function"
        ) {
          video.cancelVideoFrameCallback(callbackId);
        }

        resolve();
      };

      callbackId = video.requestVideoFrameCallback(finish);
      const fallback = setTimeout(finish, 120);
    });
  } else {
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }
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

  await waitForPresentedFrame(video);

  return video.currentTime;
}

function createCaptureSurface(video) {
  const canvas = document.createElement("canvas");

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Could not initialize the canvas.");
  }

  return { canvas, context };
}

function releaseCaptureSurface(surface) {
  if (!surface) return;

  surface.canvas.width = 0;
  surface.canvas.height = 0;
}

function captureCanvasFrame(video, surface) {
  return new Promise((resolve, reject) => {
    const { canvas, context } = surface;

    if (!video.videoWidth || !video.videoHeight) {
      reject(new Error("The video frame is not ready."));
      return;
    }

    context.drawImage(
      video,
      0,
      0,
      canvas.width,
      canvas.height
    );

    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Could not export the captured frame."));
      } else {
        resolve(blob);
      }
    }, "image/png");
  });
}

function createFrameRecord(blob, timestamp, index) {
  const id = `frame_${Date.now()}_${Math.random()
    .toString(36)
    .slice(2, 9)}`;

  return {
    id,
    name: `frame-${String(index).padStart(3, "0")}-${Math.round(
      timestamp * 1000
    )}ms.png`,
    blob,
    url: URL.createObjectURL(blob),
    timestamp,
    requestedTimestamp: timestamp
  };
}

export async function captureCurrentFrame(video) {
  if (!video || video.readyState < 2 || !video.videoWidth) {
    throw new Error("The video frame is not ready.");
  }

  if (video.seeking) {
    await waitForEvent(video, "seeked");
  }

  await waitForPresentedFrame(video);

  const surface = createCaptureSurface(video);

  try {
    const timestamp = video.currentTime;
    const blob = await captureCanvasFrame(video, surface);

    return createFrameRecord(blob, timestamp, 1);
  } finally {
    releaseCaptureSurface(surface);
  }
}

export async function extractFrames({
  file,
  start,
  end,
  count,
  onStatus
}) {
  if (
    !file ||
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start < 0 ||
    end <= start
  ) {
    throw new Error("Please provide a valid extraction range.");
  }

  if (!Number.isInteger(count) || count < 1 || count > 100) {
    throw new Error("Choose between 1 and 100 frames.");
  }

  const sourceURL = URL.createObjectURL(file);
  const video = document.createElement("video");
  const frames = [];

  let surface = null;

  video.preload = "auto";
  video.muted = true;
  video.playsInline = true;

  try {
    onStatus?.("Loading video...");

    const metadataPromise = waitForEvent(video, "loadedmetadata");

    video.src = sourceURL;
    video.load();

    await metadataPromise;

    if (
      !Number.isFinite(video.duration) ||
      end > video.duration + 0.001
    ) {
      throw new Error("The extraction range exceeds the video duration.");
    }

    if (!video.videoWidth || !video.videoHeight) {
      throw new Error("The video has no accessible image dimensions.");
    }

    if (video.readyState < 2) {
      onStatus?.("Preparing video decoder...");
      await waitForEvent(video, "loadeddata");
    }

    // Create one canvas and context for the entire batch.
    surface = createCaptureSurface(video);

    for (let index = 0; index < count; index++) {
      const timestamp = count === 1
        ? (start + end) / 2
        : start + index * ((end - start) / count);

      onStatus?.(`Extracting frame ${index + 1} of ${count}...`);

      const actualTimestamp = await seekVideo(video, timestamp);
      const blob = await captureCanvasFrame(video, surface);

      frames.push(
        createFrameRecord(blob, actualTimestamp, index + 1)
      );
    }

    onStatus?.("Extraction complete.");

    return frames;
  } catch (error) {
    frames.forEach((frame) => URL.revokeObjectURL(frame.url));
    throw error;
  } finally {
    releaseCaptureSurface(surface);

    video.pause();
    video.removeAttribute("src");
    video.load();

    URL.revokeObjectURL(sourceURL);
  }
}
