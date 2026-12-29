// Chạy trong trang YouTube: đọc trình phát và báo lại mỗi giây
let lastSent = 0;
function report() {
  const player = document.getElementById(location.pathname.startsWith("/shorts/") ? "shorts-player" : "movie_player");
  if (!player || !player.getVideoData || player.classList.contains("ad-showing")) return;
  const v = player.getVideoData();
  if (!v || !v.video_id) return;
  lastSent = Date.now();
  window.postMessage({ from: "ytobs-player", data: {
    id: v.video_id, title: v.title || "", author: v.author || "",
    time: player.getCurrentTime() || 0,
    duration: v.isLive ? 0 : player.getDuration() || 0,
    playing: player.getPlayerState() === 1
  } }, location.origin);
}
setInterval(report, 1000);
// Tab ẩn và tắt tiếng bị Chrome làm chậm bộ hẹn giờ, nên gửi thêm theo sự kiện của video
for (const type of ["play", "pause", "seeked"]) document.addEventListener(type, () => setTimeout(report, 100), true);
document.addEventListener("timeupdate", () => { if (Date.now() - lastSent >= 1000) report(); }, true);
