const $ = (id) => document.getElementById(id);
const send = (msg) => new Promise((r) => chrome.runtime.sendMessage(msg, (x) => r(x || { ok: false, error: 'no answer' })));

function set(dotId, textId, on, text) {
  $(dotId).className = 'd ' + (on ? 'on' : 'off');
  $(textId).textContent = text;
}

async function refresh() {
  const r = await send({ type: 'status' });
  if (!r.ok) {
    set('dBridge', 'tBridge', false, 'Bridge not running — double-click "Start Bridge.bat"');
    set('dStudio', 'tStudio', false, 'Roblox Studio');
    $('pairBox').classList.add('hide'); $('unpair').classList.add('hide');
    return;
  }
  const s = r.data;
  set('dBridge', 'tBridge', s.paired, s.paired ? 'Bridge connected and paired' : 'Bridge running — not paired yet');
  set('dStudio', 'tStudio', s.studio, s.studio ? 'Roblox Studio connected' + (s.place ? ' (' + s.place + ')' : '') : 'Studio not connected — Plugins → StudioRelay → Connect');
  $('pairBox').classList.toggle('hide', s.paired);
  $('unpair').classList.toggle('hide', !s.paired);
}

$('pair').onclick = async () => {
  const code = $('code').value.replace(/\D/g, '');
  if (code.length !== 6) { $('msg').textContent = 'Type the 6-digit code.'; return; }
  const r = await send({ type: 'pair', code });
  $('msg').textContent = r.ok ? 'Paired! Killer can now send scripts to Roblox Studio.' : r.error;
  refresh();
};
$('code').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('pair').click(); });
$('unpair').onclick = async () => { await send({ type: 'unpair' }); $('msg').textContent = 'Unpaired.'; refresh(); };

$('killer').onclick = () => chrome.tabs.create({ url: chrome.runtime.getURL('killer.html') });
$('killerPhone').onclick = () => chrome.tabs.create({ url: chrome.runtime.getURL('killer.html#phone') });
$('killerApp').onclick = async () => { const r = await send({ type: 'openApp' }); if (r.ok) window.close(); else $('msg').textContent = r.error || 'Could not open the app window.'; };

refresh();
setInterval(refresh, 2000);
