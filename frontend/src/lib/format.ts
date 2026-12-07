export function utcTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-GB", { timeZone: "UTC" });
}

export function dateTime(iso: string): string {
  return new Date(iso).toLocaleString();
}

export function relativeSeconds(updatedAt: number, nowMs: number): string {
  if (!updatedAt) return "just now";
  const sec = Math.max(0, Math.floor((nowMs - updatedAt) / 1000));
  if (sec < 2) return "just now";
  if (sec < 60) return `${sec}s ago`;
  const min = Math.floor(sec / 60);
  return `${min}m ago`;
}

export function pct(value: number, digits = 1): string {
  return `${value.toFixed(digits)}%`;
}

export function num(value: number, digits = 1): string {
  return value.toFixed(digits);
}
