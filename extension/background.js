// StudioRelay background: the only part that talks to the local bridge (chat pages are https and can't reach http://localhost).
const BRIDGE = 'http://localhost:34880';

async function getToken() {
  return (await chrome.storage.local.get('token')).token || '';
}

async function api(path, body) {
  const token = await getToken();
  let r;
  try {
    r = await fetch(BRIDGE + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { 'X-Relay-Token': token } : {}) },
      body: JSON.stringify(body || {}),
    });
  } catch {
    throw new Error('StudioRelay Bridge is not running. Double-click "Start Bridge.bat".');
  }
  const j = r.status === 204 ? {} : await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Bridge answered HTTP ' + r.status);
  return j;
}

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

async function call(cmd) {
  const { id } = await api('/ext/cmd', cmd);
  const until = Date.now() + 130000;
  while (Date.now() < until) {
    await sleep(250);
    const r = await api('/ext/result?id=' + id);
    if (r.done) return r.result;
  }
  return { ok: false, text: 'Timed out waiting for Roblox Studio.' };
}

async function handle(msg) {
  switch (msg.type) {
    case 'status':
      return await api('/ext/hello');
    case 'pair': {
      const { token } = await api('/ext/pair', { code: msg.code });
      await chrome.storage.local.set({ token });
      return { ok: true };
    }
    case 'unpair':
      try { await api('/ext/forget'); } catch {}
      await chrome.storage.local.remove('token');
      return { ok: true };
    case 'call':
      return await call(msg.cmd);
    default:
      throw new Error('unknown message');
  }
}

// Clock for chat tabs with an active session: hidden tabs get their timers slowed down by Chrome, but port messages
// are delivered right away, so the tab keeps checking for new tool calls while you work in Studio.
chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== 'relay-clock') return;
  const iv = setInterval(() => { try { port.postMessage({ t: 'tick' }); } catch { clearInterval(iv); } }, 500);
  port.onMessage.addListener(() => {});   // the tab's "ack" keeps this service worker awake
  port.onDisconnect.addListener(() => clearInterval(iv));
});

// Killer as an app: one window of its own (no tabs, no address bar). Opening it again brings the open one to the front.
const APP_URL = 'killer.html?app=1';
async function appWin() {
  const { appWin: id } = await chrome.storage.session.get('appWin');
  if (id == null) return null;
  try { return await chrome.windows.get(id); } catch { return null; }
}
async function openApp() {
  const w = await appWin();
  if (w) { await chrome.windows.update(w.id, w.state === 'minimized' ? { focused: true, state: 'normal' } : { focused: true }); return { focused: true }; }
  const { appBounds: b } = await chrome.storage.local.get('appBounds');
  const nw = await chrome.windows.create({ url: chrome.runtime.getURL(APP_URL), type: 'popup', focused: true, width: 1200, height: 860, ...(b || {}) });
  await chrome.storage.session.set({ appWin: nw.id });
  return { opened: true };
}
// remember the app window's size and place for next time
chrome.windows.onBoundsChanged.addListener(async (w) => {
  const { appWin: id } = await chrome.storage.session.get('appWin');
  if (w.id === id && w.state === 'normal') chrome.storage.local.set({ appBounds: { left: w.left, top: w.top, width: w.width, height: w.height } });
});
chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  if (!msg || !['openApp', 'appHere'].includes(msg.type)) return false;
  const job = msg.type === 'openApp' ? openApp() : chrome.storage.session.set({ appWin: msg.id });
  job.then((r) => reply({ ok: true, data: r || {} }), (e) => reply({ ok: false, error: String((e && e.message) || e) }));
  return true;
});

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  if (!msg || !['status', 'pair', 'unpair', 'call'].includes(msg.type)) return false;   // e.g. Killer's relay-log: not for us
  handle(msg).then(
    (r) => reply({ ok: true, data: r }),
    (e) => reply({ ok: false, error: String((e && e.message) || e) })
  );
  return true;
});
