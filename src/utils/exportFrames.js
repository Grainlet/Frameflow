import JSZip from "jszip";

export async function downloadFramesAsZip(frames) {
  if (!frames.length) {
    throw new Error("There are no frames to download.");
  }

  const zip = new JSZip();

  frames.forEach((frame) => {
    zip.file(frame.name, frame.blob);
  });

  const archive = await zip.generateAsync({
    type: "blob",
    compression: "DEFLATE",
    compressionOptions: { level: 4 }
  });

  const url = URL.createObjectURL(archive);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = "frameflow-extracted-frames.zip";

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
