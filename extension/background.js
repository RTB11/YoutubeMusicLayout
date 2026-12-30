const SITE = "https://rtb11.github.io/YoutubeMusicLayout/";
const PLAYERS = ["https://www.youtube.com/*", "https://music.youtube.com/*", "https://open.spotify.com/*"];
const SERVICES = { "www.youtube.com": "YouTube", "music.youtube.com": "YouTube Music", "open.spotify.com": "Spotify" };
const SOURCES = {
  music: { name: "Khung nhạc YouTube", page: "overlay.html", width: 720, height: 220, restart: false },
  countdown: { name: "Đồng hồ đếm ngược", page: "countdown.html", width: 800, height: 300, restart: true }
};
const COMMANDS = ["toggle", "reset", "plus", "minus"];
const videos = new Map();          // tabId -> thông tin video mới nhất
let ws = null, opening = null, lastFail = 0, obsStatus = "Chưa kết nối", waiting = new Map(), counter = 0;

const hash = async t => btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))));

function connect() {
  if (ws && ws.readyState === 1 && !opening) return Promise.resolve();
  if (opening) return opening;
  return opening = (async () => {
    const { password = "", port = 4455 } = await chrome.storage.local.get(["password", "port"]);
    await new Promise((resolve, reject) => {
      const sock = ws = new WebSocket(`ws://127.0.0.1:${port}`);
      sock.onmessage = async e => {
        const { op, d } = JSON.parse(e.data);
        if (op === 0) {
          const identify = { rpcVersion: 1, eventSubscriptions: 0 }, a = d.authentication;
          if (a) identify.authentication = await hash(await hash(password + a.salt) + a.challenge);
          sock.send(JSON.stringify({ op: 1, d: identify }));
        } else if (op === 2) { obsStatus = "Đã kết nối"; resolve(); }
        else if (op === 7) { waiting.get(d.requestId)?.(d); waiting.delete(d.requestId); }
      };
      sock.onclose = e => {
        const message = e.code === 4009 ? "Sai mật khẩu WebSocket" : "Không kết nối được OBS (kiểm tra OBS đang mở, đã bật WebSocket server, đúng cổng)";
        if (ws === sock) { ws = null; lastFail = Date.now(); obsStatus = message; }
        reject(new Error(message));
      };
    });
  })().finally(() => { opening = null; });
}

function request(requestType, requestData) {
  return new Promise((resolve, reject) => {
    const requestId = String(++counter);
    const timer = setTimeout(() => { waiting.delete(requestId); reject(new Error("OBS không trả lời")); }, 5000);
    waiting.set(requestId, d => { clearTimeout(timer); resolve(d); });
    ws.send(JSON.stringify({ op: 6, d: { requestType, requestId, requestData } }));
  });
}
async function must(type, data) {
  const r = await request(type, data);
  if (!r.requestStatus.result) throw new Error("OBS báo lỗi: " + (r.requestStatus.comment || r.requestStatus.code));
  return r.responseData;
}
const emit = (event_name, event_data) => must("CallVendorRequest",
  { vendorName: "obs-browser", requestType: "emit_event", requestData: { event_name, event_data } });

async function addSource(kind, query) {
  const s = SOURCES[kind];
  if (!s) throw new Error("Loại nguồn không hợp lệ");
  await connect();
  const sceneName = (await must("GetCurrentProgramScene")).sceneName;
  const inputName = s.name;
  const inputSettings = { url: SITE + s.page + "?" + new URLSearchParams(query), width: s.width, height: s.height,
    shutdown: s.restart, restart_when_active: s.restart };
  const made = await request("CreateInput", { sceneName, inputName, inputKind: "browser_source", inputSettings });
  if (!made.requestStatus.result) {
    if (made.requestStatus.code !== 601) throw new Error("OBS báo lỗi: " + (made.requestStatus.comment || made.requestStatus.code));
    await must("SetInputSettings", { inputName, inputSettings });
    const found = await request("GetSceneItemId", { sceneName, sourceName: inputName });
    if (!found.requestStatus.result) await must("CreateSceneItem", { sceneName, sourceName: inputName });
  }
  return sceneName;
}

async function push(data) {
  try { await connect(); await emit("ytobsNowPlaying", data || { clear: true }); } catch (e) {}
}

async function listTabs() {
  const tabs = await chrome.tabs.query({ url: PLAYERS });
  const windows = [...new Set(tabs.map(t => t.windowId))];
  return tabs.map(t => ({
    tabId: t.id, window: windows.indexOf(t.windowId) + 1, service: SERVICES[new URL(t.url).hostname] || "",
    title: t.title, audible: t.audible, video: videos.get(t.id) || null
  }));
}

async function handle(message, sender) {
  if (message.type === "player") {
    const tabId = sender.tab.id;
    videos.set(tabId, message.data);
    const { selected } = await chrome.storage.session.get("selected");
    if (tabId !== selected) return {};
    if (!ws && Date.now() - lastFail < 5000) return {};
    await push(message.data);
    return {};
  }
  // Các lệnh còn lại chỉ nhận từ trang cài đặt của bạn
  if (!sender.url?.toLowerCase().startsWith(SITE.toLowerCase())) return { error: "Không được phép" };
  if (message.type === "state") {
    const { selected = null } = await chrome.storage.session.get("selected");
    const { password, port = 4455 } = await chrome.storage.local.get(["password", "port"]);
    if (password && !ws && Date.now() - lastFail > 5000) await connect().catch(() => {});
    return { version: chrome.runtime.getManifest().version, tabs: await listTabs(), selected, obsStatus, port, hasPassword: !!password };
  }
  if (message.type === "select") {
    await chrome.storage.session.set({ selected: message.tabId });
    await push(videos.get(message.tabId));
    return {};
  }
  if (message.type === "show") {
    const tab = await chrome.tabs.update(message.tabId, { active: true });
    await chrome.windows.update(tab.windowId, { focused: true });
    return {};
  }
  if (message.type === "connect") {
    const port = Number(message.port) || 4455;
    await chrome.storage.local.set(message.password ? { password: message.password, port } : { port });
    if (opening) await opening.catch(() => {});
    if (ws) { const old = ws; ws = null; old.close(); }
    await connect();
    return { obsStatus };
  }
  if (message.type === "addSource") return { scene: await addSource(message.kind, message.query) };
  if (message.type === "countdown" && COMMANDS.includes(message.action)) {
    await connect(); await emit("ytobsCountdown", { action: message.action }); return {};
  }
  return { error: "Lệnh không hợp lệ" };
}

chrome.runtime.onMessage.addListener((message, sender, reply) => {
  handle(message, sender).then(reply, e => reply({ error: e.message }));
  return true;
});
chrome.tabs.onRemoved.addListener(async tabId => {
  videos.delete(tabId);
  const { selected } = await chrome.storage.session.get("selected");
  if (selected !== tabId) return;
  await chrome.storage.session.remove("selected");
  await push(null);
});
chrome.action.onClicked.addListener(() => chrome.tabs.create({ url: SITE }));
