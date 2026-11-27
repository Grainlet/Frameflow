export function formatMinuteSecond(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(total / 60);
  const remaining = total % 60;

  return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
}

export function maskMinuteSecond(value) {
  const digits = value.replace(/\D/g, "").slice(0, 6);
  if (!digits) return "";

  const padded = digits.padStart(4, "0");
  const minutes = padded.slice(0, -2).replace(/^0+(?=\d)/, "");

  return `${minutes.padStart(2, "0")}:${padded.slice(-2)}`;
}

export function parseMinuteSecond(value) {
  const match = /^(\d{2,4}):(\d{2})$/.exec(value);
  if (!match) return null;

  const minutes = Number(match[1]);
  const seconds = Number(match[2]);

  if (seconds > 59) return null;
  return minutes * 60 + seconds;
}
