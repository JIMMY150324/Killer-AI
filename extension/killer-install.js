// Killer.ai on your phone, the easy way (2.57).
// On a computer: the 📱 button in the top bar shows a QR code. Scan it with the phone's camera and Killer.ai opens there.
// On a phone: a bar offers to install Killer.ai. On Android it is one tap (Install); on iPhone it shows the two taps
// (Share, then Add to Home Screen). Once installed, Killer.ai opens full screen from the home screen and the bar is gone.
// The web address is KILLER_WEB_URL below: change it here if Killer.ai moves (for example to your own domain).
const KILLER_WEB_URL = 'https://jimmy150324.github.io/Killer-AI/';
const KILLER_APK_URL = 'https://github.com/JIMMY150324/Killer-AI/releases/latest';   // the Android app (2.58)

(() => {   // words (12 languages)
  const L = ['en', 'zh', 'ms', 'id', 'es', 'pt', 'fr', 'de', 'ja', 'ko', 'ru', 'vi'];
  const W = {
    phBtnT: ['Killer.ai on your phone', '在手机上使用 Killer.ai', 'Killer.ai di telefon anda', 'Killer.ai di ponselmu', 'Killer.ai en tu móvil', 'Killer.ai no seu celular', 'Killer.ai sur votre téléphone', 'Killer.ai auf dem Handy', 'スマホで Killer.ai', '휴대폰에서 Killer.ai', 'Killer.ai на телефоне', 'Killer.ai trên điện thoại'],
    phScan: ['Point your phone’s camera at the code and tap the link.', '用手机相机对准二维码，然后点开链接。', 'Halakan kamera telefon ke kod ini dan ketik pautan.', 'Arahkan kamera ponsel ke kode ini lalu ketuk tautannya.', 'Apunta la cámara del móvil al código y toca el enlace.', 'Aponte a câmera do celular para o código e toque no link.', 'Visez le code avec l’appareil photo du téléphone et touchez le lien.', 'Halte die Handykamera auf den Code und tippe auf den Link.', 'スマホのカメラをコードに向けて、リンクをタップ。', '휴대폰 카메라로 코드를 비추고 링크를 누르세요.', 'Наведите камеру телефона на код и нажмите ссылку.', 'Hướng camera điện thoại vào mã rồi chạm vào liên kết.'],
    phThen: ['Then add it to your home screen:', '然后把它添加到主屏幕：', 'Kemudian tambahkan ke skrin utama:', 'Lalu tambahkan ke layar utama:', 'Después añádelo a la pantalla de inicio:', 'Depois adicione à tela inicial:', 'Puis ajoutez-le à l’écran d’accueil :', 'Dann zum Startbildschirm hinzufügen:', 'あとはホーム画面に追加：', '그다음 홈 화면에 추가하세요:', 'Затем добавьте на главный экран:', 'Rồi thêm vào màn hình chính:'],
    phAndroid: ['<b>Android:</b> tap <b>Install</b> at the top of Killer.ai (or Chrome menu ⋮ → <b>Install app</b>).', '<b>安卓：</b>点 Killer.ai 顶部的<b>安装</b>（或 Chrome 菜单 ⋮ → <b>安装应用</b>）。', '<b>Android:</b> ketik <b>Pasang</b> di atas Killer.ai (atau menu Chrome ⋮ → <b>Pasang apl</b>).', '<b>Android:</b> ketuk <b>Instal</b> di atas Killer.ai (atau menu Chrome ⋮ → <b>Instal aplikasi</b>).', '<b>Android:</b> toca <b>Instalar</b> arriba en Killer.ai (o menú de Chrome ⋮ → <b>Instalar app</b>).', '<b>Android:</b> toque em <b>Instalar</b> no topo do Killer.ai (ou menu do Chrome ⋮ → <b>Instalar app</b>).', '<b>Android :</b> touchez <b>Installer</b> en haut de Killer.ai (ou menu Chrome ⋮ → <b>Installer l’appli</b>).', '<b>Android:</b> oben in Killer.ai auf <b>Installieren</b> tippen (oder Chrome-Menü ⋮ → <b>App installieren</b>).', '<b>Android：</b>Killer.ai 上部の<b>インストール</b>をタップ（または Chrome のメニュー ⋮ → <b>アプリをインストール</b>）。', '<b>Android:</b> Killer.ai 위쪽의 <b>설치</b>를 누르세요 (또는 Chrome 메뉴 ⋮ → <b>앱 설치</b>).', '<b>Android:</b> нажмите <b>Установить</b> вверху Killer.ai (или меню Chrome ⋮ → <b>Установить приложение</b>).', '<b>Android:</b> chạm <b>Cài đặt</b> ở trên cùng Killer.ai (hoặc menu Chrome ⋮ → <b>Cài đặt ứng dụng</b>).'],
    phIphone: ['<b>iPhone:</b> tap <b>Share</b> <span class="shr">⬆</span>, then <b>Add to Home Screen</b>.', '<b>iPhone：</b>点<b>分享</b> <span class="shr">⬆</span>，再点<b>添加到主屏幕</b>。', '<b>iPhone:</b> ketik <b>Kongsi</b> <span class="shr">⬆</span>, kemudian <b>Tambah ke Skrin Utama</b>.', '<b>iPhone:</b> ketuk <b>Bagikan</b> <span class="shr">⬆</span>, lalu <b>Tambah ke Layar Utama</b>.', '<b>iPhone:</b> toca <b>Compartir</b> <span class="shr">⬆</span> y luego <b>Añadir a pantalla de inicio</b>.', '<b>iPhone:</b> toque em <b>Compartilhar</b> <span class="shr">⬆</span> e depois em <b>Adicionar à Tela de Início</b>.', '<b>iPhone :</b> touchez <b>Partager</b> <span class="shr">⬆</span>, puis <b>Sur l’écran d’accueil</b>.', '<b>iPhone:</b> auf <b>Teilen</b> <span class="shr">⬆</span> tippen, dann <b>Zum Home-Bildschirm</b>.', '<b>iPhone：</b><b>共有</b> <span class="shr">⬆</span> をタップし、<b>ホーム画面に追加</b>。', '<b>iPhone:</b> <b>공유</b> <span class="shr">⬆</span>를 누르고 <b>홈 화면에 추가</b>를 누르세요.', '<b>iPhone:</b> нажмите <b>Поделиться</b> <span class="shr">⬆</span>, затем <b>На экран «Домой»</b>.', '<b>iPhone:</b> chạm <b>Chia sẻ</b> <span class="shr">⬆</span>, rồi <b>Thêm vào MH chính</b>.'],
    phCopy: ['Copy link', '复制链接', 'Salin pautan', 'Salin tautan', 'Copiar enlace', 'Copiar link', 'Copier le lien', 'Link kopieren', 'リンクをコピー', '링크 복사', 'Копировать ссылку', 'Sao chép liên kết'],
    phCopied: ['Link copied', '链接已复制', 'Pautan disalin', 'Tautan disalin', 'Enlace copiado', 'Link copiado', 'Lien copié', 'Link kopiert', 'リンクをコピーしました', '링크를 복사했어요', 'Ссылка скопирована', 'Đã sao chép liên kết'],
    instBar: ['Install Killer.ai on this phone: it opens full screen, like an app.', '把 Killer.ai 安装到这部手机：像应用一样全屏打开。', 'Pasang Killer.ai pada telefon ini: dibuka skrin penuh, seperti apl.', 'Instal Killer.ai di ponsel ini: terbuka layar penuh, seperti aplikasi.', 'Instala Killer.ai en este móvil: se abre a pantalla completa, como una app.', 'Instale o Killer.ai neste celular: abre em tela cheia, como um app.', 'Installez Killer.ai sur ce téléphone : il s’ouvre en plein écran, comme une appli.', 'Killer.ai auf diesem Handy installieren: öffnet im Vollbild, wie eine App.', 'このスマホに Killer.ai をインストール：アプリのように全画面で開きます。', '이 휴대폰에 Killer.ai 설치: 앱처럼 전체 화면으로 열려요.', 'Установите Killer.ai на телефон: откроется на весь экран, как приложение.', 'Cài Killer.ai lên điện thoại này: mở toàn màn hình, như một ứng dụng.'],
    instBtn: ['Install', '安装', 'Pasang', 'Instal', 'Instalar', 'Instalar', 'Installer', 'Installieren', 'インストール', '설치', 'Установить', 'Cài đặt'],
    instHow: ['How', '怎么做', 'Caranya', 'Caranya', 'Cómo', 'Como', 'Comment', 'Wie', '方法', '방법', 'Как', 'Cách làm'],
    instIos: ['Two taps: <b>Share</b> <span class="shr">⬆</span> (in Safari it is at the bottom of the screen), then <b>Add to Home Screen</b>. Killer.ai then opens from your home screen, full screen.', '两步：点<b>分享</b> <span class="shr">⬆</span>（Safari 里在屏幕底部），再点<b>添加到主屏幕</b>。之后从主屏幕打开 Killer.ai，全屏显示。', 'Dua ketikan: <b>Kongsi</b> <span class="shr">⬆</span> (dalam Safari di bawah skrin), kemudian <b>Tambah ke Skrin Utama</b>. Killer.ai kemudian dibuka dari skrin utama, skrin penuh.', 'Dua ketukan: <b>Bagikan</b> <span class="shr">⬆</span> (di Safari ada di bawah layar), lalu <b>Tambah ke Layar Utama</b>. Killer.ai lalu terbuka dari layar utama, layar penuh.', 'Dos toques: <b>Compartir</b> <span class="shr">⬆</span> (en Safari está abajo) y <b>Añadir a pantalla de inicio</b>. Luego Killer.ai se abre desde la pantalla de inicio, a pantalla completa.', 'Dois toques: <b>Compartilhar</b> <span class="shr">⬆</span> (no Safari fica embaixo) e <b>Adicionar à Tela de Início</b>. Depois o Killer.ai abre pela tela inicial, em tela cheia.', 'Deux touches : <b>Partager</b> <span class="shr">⬆</span> (dans Safari, en bas de l’écran), puis <b>Sur l’écran d’accueil</b>. Killer.ai s’ouvre ensuite depuis l’écran d’accueil, en plein écran.', 'Zwei Fingertipps: <b>Teilen</b> <span class="shr">⬆</span> (in Safari unten am Bildschirm), dann <b>Zum Home-Bildschirm</b>. Danach öffnet sich Killer.ai vom Home-Bildschirm im Vollbild.', '2 タップ：<b>共有</b> <span class="shr">⬆</span>（Safari では画面の下）→ <b>ホーム画面に追加</b>。あとはホーム画面から全画面で開けます。', '두 번만 누르세요: <b>공유</b> <span class="shr">⬆</span>(Safari에서는 화면 아래) → <b>홈 화면에 추가</b>. 이제 홈 화면에서 전체 화면으로 열려요.', 'Два касания: <b>Поделиться</b> <span class="shr">⬆</span> (в Safari внизу экрана), затем <b>На экран «Домой»</b>. Потом Killer.ai открывается с главного экрана на весь экран.', 'Hai lần chạm: <b>Chia sẻ</b> <span class="shr">⬆</span> (trong Safari ở dưới màn hình), rồi <b>Thêm vào MH chính</b>. Sau đó Killer.ai mở từ màn hình chính, toàn màn hình.'],
    instOther: ['Open your browser’s menu and choose <b>Install app</b> or <b>Add to Home screen</b>.', '打开浏览器菜单，选择<b>安装应用</b>或<b>添加到主屏幕</b>。', 'Buka menu pelayar dan pilih <b>Pasang apl</b> atau <b>Tambah ke skrin utama</b>.', 'Buka menu browser dan pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.', 'Abre el menú del navegador y elige <b>Instalar app</b> o <b>Añadir a pantalla de inicio</b>.', 'Abra o menu do navegador e escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.', 'Ouvrez le menu du navigateur et choisissez <b>Installer l’appli</b> ou <b>Ajouter à l’écran d’accueil</b>.', 'Öffne das Browsermenü und wähle <b>App installieren</b> oder <b>Zum Startbildschirm hinzufügen</b>.', 'ブラウザのメニューから<b>アプリをインストール</b>または<b>ホーム画面に追加</b>を選びます。', '브라우저 메뉴에서 <b>앱 설치</b> 또는 <b>홈 화면에 추가</b>를 고르세요.', 'Откройте меню браузера и выберите <b>Установить приложение</b> или <b>Добавить на главный экран</b>.', 'Mở menu trình duyệt và chọn <b>Cài đặt ứng dụng</b> hoặc <b>Thêm vào màn hình chính</b>.'],
    phApk: ['<b>Android app:</b> or download <b>Killer.ai.apk</b> from {link} and open it.', '<b>安卓应用：</b>也可以从 {link} 下载 <b>Killer.ai.apk</b> 并打开。', '<b>Apl Android:</b> atau muat turun <b>Killer.ai.apk</b> dari {link} dan bukanya.', '<b>Aplikasi Android:</b> atau unduh <b>Killer.ai.apk</b> dari {link} lalu buka.', '<b>App de Android:</b> o descarga <b>Killer.ai.apk</b> de {link} y ábrelo.', '<b>App Android:</b> ou baixe o <b>Killer.ai.apk</b> em {link} e abra.', '<b>Appli Android :</b> ou téléchargez <b>Killer.ai.apk</b> sur {link} et ouvrez-le.', '<b>Android-App:</b> oder <b>Killer.ai.apk</b> von {link} laden und öffnen.', '<b>Android アプリ：</b>{link} から <b>Killer.ai.apk</b> をダウンロードして開くこともできます。', '<b>Android 앱:</b> {link}에서 <b>Killer.ai.apk</b>를 내려받아 열어도 돼요.', '<b>Приложение для Android:</b> или скачайте <b>Killer.ai.apk</b> с {link} и откройте.', '<b>Ứng dụng Android:</b> hoặc tải <b>Killer.ai.apk</b> từ {link} rồi mở.'],
    instDone: ['Installed. Open Killer.ai from your home screen.', '已安装。从主屏幕打开 Killer.ai。', 'Dipasang. Buka Killer.ai dari skrin utama.', 'Terinstal. Buka Killer.ai dari layar utama.', 'Instalado. Abre Killer.ai desde la pantalla de inicio.', 'Instalado. Abra o Killer.ai pela tela inicial.', 'Installé. Ouvrez Killer.ai depuis l’écran d’accueil.', 'Installiert. Öffne Killer.ai vom Startbildschirm.', 'インストールしました。ホーム画面から Killer.ai を開いてください。', '설치했어요. 홈 화면에서 Killer.ai를 여세요.', 'Установлено. Откройте Killer.ai с главного экрана.', 'Đã cài đặt. Mở Killer.ai từ màn hình chính.'],
  };
  for (const [k, v] of Object.entries(W)) L.forEach((c, n) => { (I18N[c] = I18N[c] || {})[k] = v[n]; });
})();

(() => {
  const isWeb = document.documentElement.classList.contains('web');
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const touch = matchMedia('(pointer:coarse)').matches || ios || /Android/i.test(navigator.userAgent);
  const installed = () => document.documentElement.classList.contains('native') || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const webUrl = () => (isWeb && /^https:/.test(location.protocol) ? new URL('./', location.href).href : KILLER_WEB_URL);
  const HIDE_KEY = 'killerInstallHide';
  const hiddenNow = () => { try { return Date.now() - (+localStorage.getItem(HIDE_KEY) || 0) < 14 * 864e5; } catch { return false; } };

  // ---- the window: a QR code on a computer, the install steps on a phone ----
  const dlg = document.createElement('div');
  dlg.className = 'modal'; dlg.id = 'phoneDlg'; dlg.hidden = true;
  document.body.appendChild(dlg);
  let qrLoad = null;
  const loadQr = () => qrLoad || (qrLoad = new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'lib/qrcode.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); }));
  async function openPhone() {
    const url = webUrl(), phone = isWeb && touch;
    dlg.innerHTML = `<div class="mbox phbox" role="dialog" aria-label="${esc(tx('phBtnT'))}">
      <h3>📱 ${esc(tx('phBtnT'))}</h3>
      ${phone ? `<div class="phsteps">${window.__kInstall ? `<button type="button" class="btn primary phinst">⬇ ${esc(tx('instBtn'))}</button>` : `<p>${ios ? tx('instIos') : tx('instOther')}</p>`}</div>`
    : `<div class="phqr" aria-hidden="true"></div><p class="phscan">${esc(tx('phScan'))}</p>`}
      <div class="phurl"><code>${esc(url.replace(/^https:\/\//, ''))}</code><button type="button" class="btn phcopy">${esc(tx('phCopy'))}</button></div>
      ${phone ? '' : `<p class="phthen">${esc(tx('phThen'))}</p><ul class="phhow"><li>${tx('phAndroid')}</li><li>${tx('phIphone')}</li><li>${tx('phApk', { link: `<a href="${esc(KILLER_APK_URL)}" target="_blank" rel="noopener">${esc(KILLER_APK_URL.replace(/^https:\/\//, ''))}</a>` })}</li></ul>`}
      <div class="mbtns"><button type="button" class="btn phclose">${esc(tx('close'))}</button></div></div>`;
    dlg.hidden = false;
    if (!phone) {
      try {
        await loadQr();
        const q = qrcode(0, 'M'); q.addData(url); q.make();
        dlg.querySelector('.phqr').innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
      } catch { dlg.querySelector('.phqr').remove(); }
    }
  }
  dlg.addEventListener('click', async (e) => {
    if (e.target === dlg || e.target.closest('.phclose')) { dlg.hidden = true; return; }
    if (e.target.closest('.phcopy')) {
      try { await navigator.clipboard.writeText(webUrl()); e.target.closest('.phcopy').textContent = tx('phCopied'); } catch {}
      return;
    }
    if (e.target.closest('.phinst')) { dlg.hidden = true; install(); }
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !dlg.hidden) dlg.hidden = true; });

  async function install() {
    const p = window.__kInstall;
    if (!p) return openPhone();   // iPhone and other browsers: show the steps
    window.__kInstall = null;
    p.prompt();
    const r = await p.userChoice.catch(() => null);
    if (r && r.outcome === 'accepted') { bar.hidden = true; if (typeof flash === 'function') flash(tx('instDone')); }
    else render();
  }

  // ---- 📱 in the top bar: QR code on a computer, install on a phone; gone once installed ----
  const top = document.getElementById('settingsTop');
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'iconbtn'; btn.id = 'phoneBtn'; btn.textContent = '📱';
  if (top) top.before(btn);
  btn.addEventListener('click', () => (isWeb && touch ? install() : openPhone()));

  // ---- the install bar on a phone ----
  const bar = document.createElement('div');
  bar.id = 'instBar'; bar.hidden = true;
  const topBar = document.querySelector('main .top');
  if (topBar) topBar.after(bar);
  bar.addEventListener('click', (e) => {
    if (e.target.closest('.ibx')) { try { localStorage.setItem(HIDE_KEY, String(Date.now())); } catch {} bar.hidden = true; return; }
    if (e.target.closest('.ibgo')) install();
  });

  function render() {
    btn.title = tx('phBtnT');
    btn.hidden = installed();
    const can = !!window.__kInstall;
    bar.hidden = !(isWeb && touch && !installed() && !hiddenNow() && (can || ios));
    if (!bar.hidden) bar.innerHTML = `<img src="icons/killer-192.png" alt=""><span>${esc(tx('instBar'))}</span><button type="button" class="ibgo">${esc(can ? tx('instBtn') : tx('instHow'))}</button><button type="button" class="ibx" aria-label="${esc(tx('close'))}">✕</button>`;
  }
  addEventListener('k-installable', render);
  addEventListener('k-installed', () => { bar.hidden = true; btn.hidden = true; if (typeof flash === 'function') flash(tx('instDone')); });
  if (typeof applyLang === 'function') { const al = applyLang; applyLang = function (...a) { const r = al.apply(this, a); render(); return r; }; }
  render();
  if (location.hash === '#phone') { history.replaceState(null, '', location.pathname + location.search); openPhone(); }   // from the toolbar popup
})();
