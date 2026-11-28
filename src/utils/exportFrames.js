
import JSZip from "jszip";

const RESOLUTION_LIMITS = {
  original: null,
  high: 1920,
  medium: 1280,
  low: 720
};

function normalizeSettings(settings = {}) {
  const format = settings.format === "jpg" ? "jpg" : "png";

  return {
    format,
    resolution: RESOLUTION_LIMITS[settings.resolution] !== undefined
      ? settings.resolution
      : "original",
    quality: Math.min(
      100,
      Math.max(1, Number(settings.quality) || 90)
    )
  };
}

async function loadImage(blob) {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(blob);

      return {
        image: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close()
      };
    } catch {
      // Fall back to an HTML image if createImageBitmap fails.
    }
  }

  const url = URL.createObjectURL(blob);
  const image = new Image();

  try {
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(
        new Error("Could not read an extracted frame.")
      );
      image.src = url;
    });

    return {
      image,
      width: image.naturalWidth,
      height: image.naturalHeight,
      cleanup: () => URL.revokeObjectURL(url)
    };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

function getOutputDimensions(width, height, resolution) {
  const limit = RESOLUTION_LIMITS[resolution];

  if (!limit) {
    return { width, height };
  }

  const longestSide = Math.max(width, height);

  if (longestSide <= limit) {
    return { width, height };
  }

  const scale = limit / longestSide;

  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale))
  };
}

function canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Could not convert the frame."));
          return;
        }

        resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

async function prepareFrameForExport(frame, settings = {}) {
  if (!frame?.blob) {
    throw new Error("An extracted frame is missing its image data.");
  }

  const options = normalizeSettings(settings);
  const { format, resolution, quality } = options;

  const mimeType = format === "jpg"
    ? "image/jpeg"
    : "image/png";

  const extension = format === "jpg" ? "jpg" : "png";

  const imageData = await loadImage(frame.blob);

  let canvas;

  try {
    const dimensions = getOutputDimensions(
      imageData.width,
      imageData.height,
      resolution
    );

    canvas = document.createElement("canvas");
    canvas.width = dimensions.width;
    canvas.height = dimensions.height;

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Could not initialize the export canvas.");
    }

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";

    // JPEG does not support transparency, so use a white background.
    if (format === "jpg") {
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
    }

    context.drawImage(
      imageData.image,
      0,
      0,
      dimensions.width,
      dimensions.height
    );

    const outputBlob = await canvasToBlob(
      canvas,
      mimeType,
      format === "jpg" ? quality / 100 : undefined
    );

    const originalName = frame.name || "frame.png";
    const baseName = originalName.replace(/\.[^/.]+$/, "");

    return {
      blob: outputBlob,
      name: `${baseName}.${extension}`
    };
  } finally {
    imageData.cleanup();

    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
    }
  }
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = filename;

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 2000);
}

export async function downloadFrame(frame, settings = {}) {
  const exported = await prepareFrameForExport(frame, settings);
  triggerDownload(exported.blob, exported.name);
}

export async function downloadFramesAsZip(frames, settings = {}) {
  if (!frames.length) {
    throw new Error("There are no frames to download.");
  }

  const zip = new JSZip();

  // Process frames one at a time to avoid excessive memory usage.
  for (const frame of frames) {
    const exported = await prepareFrameForExport(frame, settings);

    zip.file(exported.name, exported.blob);
  }

  const archive = await zip.generateAsync({
    type: "blob",
    compression: "DEFLATE",
    compressionOptions: { level: 3 }
  });

  triggerDownload(archive, "frameflow-extracted-frames.zip");
}
