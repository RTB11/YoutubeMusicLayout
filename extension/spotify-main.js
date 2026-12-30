// Chạy trong open.spotify.com: đọc thanh phát nhạc và báo lại mỗi giây
const pick = id => document.querySelector(`[data-testid="${id}"]`);
const clock = id => {
  const text = pick(id)?.textContent.trim() || "";
  return { left: text.startsWith("-"), seconds: text.replace("-", "").split(":").reduce((a, x) => a * 60 + (Number(x) || 0), 0) };
};
let lastKey = "", lastPos = -1, movedAt = 0, anchor = 0;

setInterval(() => {
  const meta = navigator.mediaSession?.metadata;
  const title = meta?.title || pick("context-item-info-title")?.textContent;
  if (!title) return;
  const author = meta?.artist || pick("context-item-info-artist")?.textContent || "";
  const art = meta?.artwork?.[meta.artwork.length - 1]?.src || pick("now-playing-widget")?.querySelector("img")?.src || "";

  const position = clock("playback-position"), length = clock("playback-duration");
  const duration = length.left ? position.seconds + length.seconds : length.seconds;   // Spotify có thể hiện thời gian còn lại
  const now = Date.now(), key = title + "|" + author;
  if (position.seconds !== lastPos || key !== lastKey) { lastPos = position.seconds; lastKey = key; movedAt = anchor = now; }

  const state = navigator.mediaSession?.playbackState;
  const playing = state === "playing" || (state !== "paused" && now - movedAt < 2500);
  if (!playing) anchor = now;
  const time = Math.min(position.seconds + (now - anchor) / 1000, duration || position.seconds);

  window.postMessage({ from: "ytobs-player", data: { id: "spotify:" + key, title, author, art, time, duration, playing } }, location.origin);
}, 1000);
