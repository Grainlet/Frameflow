export function formatDuration(seconds) {
  if (!Number.isFinite(seconds)) return "—";

  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const remaining = total % 60;

  return [hours, minutes, remaining]
    .slice(hours > 0 ? 0 : 1)
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return "—";
  if (bytes === 0) return "0 Bytes";

  const units = ["Bytes", "KB", "MB", "GB"];
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );

  return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 2)} ${units[index]}`;
}


export function formatTimestamp(seconds) {
  if (!Number.isFinite(seconds)) return "00:00:00.000";

  const total = Math.max(0, Math.round(seconds * 1000));

  const hours = Math.floor(total / 3600000);
  const minutes = Math.floor((total % 3600000) / 60000);
  const remainingSeconds = Math.floor((total % 60000) / 1000);
  const milliseconds = total % 1000;

  const pad = (value, length = 2) =>
    String(value).padStart(length, "0");

  return `${pad(hours)}:${pad(minutes)}:${pad(remainingSeconds)}.${pad(milliseconds, 3)}`;
}
