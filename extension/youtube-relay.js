addEventListener("message", e => {
  if (e.source !== window || e.data?.from !== "ytobs-player") return;
  try { chrome.runtime.sendMessage({ type: "player", data: e.data.data }).catch(() => {}); } catch (err) {}
});
