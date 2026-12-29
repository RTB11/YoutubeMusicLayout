// Cầu nối giữa trang cài đặt và tiện ích
addEventListener("message", async e => {
  if (e.source !== window || e.data?.to !== "ytobs-ext") return;
  const { id, message } = e.data;
  let response;
  try { response = await chrome.runtime.sendMessage(message); }
  catch (err) { response = { error: "Tiện ích vừa được cập nhật, hãy tải lại trang (F5)." }; }
  window.postMessage({ from: "ytobs-ext", id, response }, location.origin);
});
