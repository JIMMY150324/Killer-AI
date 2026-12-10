// Killer as an app (2.36): Killer can run in a window of its own: no tabs, no address bar, its own place on the taskbar.
// The ⧉ App button (top bar) or "Open as app" in the toolbar popup opens it; "Install Killer App.bat" adds a desktop and
// Start menu shortcut that opens it straight away. It is the same Killer: chats, settings and limits are shared with the
// Chrome tab. Only one app window: opening it again brings the open one to the front.

(() => {   // words (12 languages)
  const L = ['en', 'zh', 'ms', 'id', 'es', 'pt', 'fr', 'de', 'ja', 'ko', 'ru', 'vi'];
  const W = {
    appBtn: ['App', '应用', 'Apl', 'Aplikasi', 'App', 'App', 'Appli', 'App', 'アプリ', '앱', 'Окно', 'Ứng dụng'],
    appBtnT: ['Open Killer in its own app window (no tabs, own taskbar icon). For a desktop shortcut, run "Install Killer App.bat".', '在独立的应用窗口中打开 Killer（无标签页，任务栏有自己的图标）。要桌面快捷方式，请运行 “Install Killer App.bat”。', 'Buka Killer dalam tetingkap aplikasinya sendiri (tiada tab, ikon bar tugas sendiri). Untuk pintasan desktop, jalankan "Install Killer App.bat".', 'Buka Killer di jendela aplikasinya sendiri (tanpa tab, ikon taskbar sendiri). Untuk pintasan desktop, jalankan "Install Killer App.bat".', 'Abre Killer en su propia ventana de app (sin pestañas, con su icono en la barra de tareas). Para un acceso directo, ejecuta "Install Killer App.bat".', 'Abra o Killer em uma janela de app própria (sem abas, ícone próprio na barra de tarefas). Para um atalho, execute "Install Killer App.bat".', 'Ouvrir Killer dans sa propre fenêtre d’application (sans onglets, avec son icône dans la barre des tâches). Pour un raccourci, lancez « Install Killer App.bat ».', 'Killer in einem eigenen App-Fenster öffnen (ohne Tabs, eigenes Taskleisten-Symbol). Für eine Verknüpfung „Install Killer App.bat“ ausführen.', 'Killer を専用のアプリウィンドウで開く（タブなし、タスクバーに専用アイコン）。デスクトップのショートカットは “Install Killer App.bat” で作成。', 'Killer를 전용 앱 창으로 열기(탭 없음, 작업 표시줄 아이콘). 바탕화면 바로 가기는 "Install Killer App.bat" 실행.', 'Открыть Killer в отдельном окне приложения (без вкладок, свой значок на панели задач). Ярлык на рабочем столе: запустите «Install Killer App.bat».', 'Mở Killer trong cửa sổ ứng dụng riêng (không có tab, có biểu tượng riêng trên thanh tác vụ). Để tạo lối tắt, chạy "Install Killer App.bat".'],
    appFail: ['Could not open the app window.', '无法打开应用窗口。', 'Tidak dapat membuka tetingkap aplikasi.', 'Tidak dapat membuka jendela aplikasi.', 'No se pudo abrir la ventana de la app.', 'Não foi possível abrir a janela do app.', 'Impossible d’ouvrir la fenêtre de l’application.', 'Das App-Fenster konnte nicht geöffnet werden.', 'アプリウィンドウを開けませんでした。', '앱 창을 열 수 없어요.', 'Не удалось открыть окно приложения.', 'Không mở được cửa sổ ứng dụng.'],
  };
  for (const [k, v] of Object.entries(W)) L.forEach((c, n) => { (I18N[c] = I18N[c] || {})[k] = v[n]; });
})();

const APP_MODE = new URLSearchParams(location.search).has('app');
if (APP_MODE) document.documentElement.classList.add('appmode');
const appSend = (msg) => new Promise((res) => { try { chrome.runtime.sendMessage(msg, (r) => { void chrome.runtime.lastError; res(r || { ok: false }); }); } catch (e) { res({ ok: false }); } });

async function openAppWindow() {
  const r = await appSend({ type: 'openApp' });
  if (!r.ok && typeof flash === 'function') flash(tx('appFail'));
  return r.ok;
}

(async () => {
  if (!APP_MODE || !(chrome.windows && chrome.windows.getCurrent)) return;
  const w = await chrome.windows.getCurrent();
  if (w.type === 'normal') {
    // a shortcut or link opened the app page as a tab: move it into its own window and close the tab
    if (await openAppWindow()) chrome.tabs.getCurrent((t) => { void chrome.runtime.lastError; if (t) chrome.tabs.remove(t.id); });
  } else appSend({ type: 'appHere', id: w.id });   // remember this window, so "Open as app" brings it to the front
})();

(() => {   // the ⧉ App button in the top bar (not shown inside the app window itself)
  const top = document.getElementById('settingsTop');
  if (!top || APP_MODE || !(chrome.windows && chrome.windows.create)) return;
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'pill'; b.id = 'openApp';
  const label = () => { b.innerHTML = `⧉ <span>${esc(tx('appBtn'))}</span>`; b.title = tx('appBtnT'); };
  label();
  b.addEventListener('click', openAppWindow);
  top.before(b);
  const al = applyLang;
  applyLang = function (...a) { const r = al.apply(this, a); label(); return r; };
})();
