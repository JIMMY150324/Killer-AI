// Killer: one HTML page that mixes your pictures and videos (2.35; redesigned in 2.39).
// Ask "mix my pictures and videos into one HTML page" (or press 🧩 HTML page under a picture or video): Killer takes every
// picture and video made in this chat, one model writes the words (a title, an intro, a heading and a caption for each,
// and a colour theme: 1 request), and Killer builds a page where pictures and videos take turns down the page. Each video
// plays inside the page (its scenes, with play/pause). Preview it here or download the .html file: it works in any
// browser on its own. The page itself is not stored: it is rebuilt from the chat's pictures and videos when you open it.

(() => {   // words (12 languages)
  const L = ['en', 'zh', 'ms', 'id', 'es', 'pt', 'fr', 'de', 'ja', 'ko', 'ru', 'vi'];
  const W = {
    mpBtn: ['HTML page', 'HTML 网页', 'Halaman HTML', 'Halaman HTML', 'Página HTML', 'Página HTML', 'Page HTML', 'HTML-Seite', 'HTML ページ', 'HTML 페이지', 'HTML-страница', 'Trang HTML'],
    mpAsk: ['Mix my pictures and videos into one HTML page', '把我的图片和视频混合成一个 HTML 网页', 'Gabungkan gambar dan video saya dalam satu halaman HTML', 'Gabungkan gambar dan video saya ke dalam satu halaman HTML', 'Mezcla mis imágenes y videos en una página HTML', 'Misture minhas imagens e vídeos em uma página HTML', 'Mélange mes images et vidéos dans une page HTML', 'Mische meine Bilder und Videos zu einer HTML-Seite', '私の画像と動画を 1 つの HTML ページにまとめて', '내 그림과 동영상을 하나의 HTML 페이지로 섞어 줘', 'Собери мои картинки и видео в одну HTML-страницу', 'Trộn ảnh và video của tôi vào một trang HTML'],
    mpMaking: ['🧩 Mixing your pictures and videos into one page…', '🧩 正在把你的图片和视频混合成一个网页…', '🧩 Menggabungkan gambar dan video anda dalam satu halaman…', '🧩 Menggabungkan gambar dan videomu ke satu halaman…', '🧩 Mezclando tus imágenes y videos en una página…', '🧩 Misturando suas imagens e vídeos em uma página…', '🧩 Je mélange vos images et vidéos dans une page…', '🧩 Deine Bilder und Videos werden zu einer Seite gemischt…', '🧩 画像と動画を 1 つのページにまとめています…', '🧩 그림과 동영상을 한 페이지로 섞는 중…', '🧩 Собираю картинки и видео в одну страницу…', '🧩 Đang trộn ảnh và video vào một trang…'],
    mpDone: ['Here is your page **{title}**: {p} picture(s) and {v} video(s) mixed together. Preview it, or download the HTML file to open it in any browser.', '你的网页 **{title}** 做好了：{p} 张图片和 {v} 个视频混合在一起。可以预览，或下载 HTML 文件在任何浏览器中打开。', 'Halaman anda **{title}** sudah siap: {p} gambar dan {v} video digabungkan. Pratonton, atau muat turun fail HTML untuk dibuka dalam mana-mana pelayar.', 'Halamanmu **{title}** sudah jadi: {p} gambar dan {v} video digabung. Pratinjau, atau unduh file HTML untuk dibuka di browser apa pun.', 'Aquí está tu página **{title}**: {p} imagen(es) y {v} video(s) mezclados. Previsualízala o descarga el archivo HTML para abrirlo en cualquier navegador.', 'Aqui está sua página **{title}**: {p} imagem(ns) e {v} vídeo(s) misturados. Veja a prévia ou baixe o arquivo HTML para abrir em qualquer navegador.', 'Voici votre page **{title}** : {p} image(s) et {v} vidéo(s) mélangées. Prévisualisez-la, ou téléchargez le fichier HTML pour l’ouvrir dans n’importe quel navigateur.', 'Hier ist deine Seite **{title}**: {p} Bild(er) und {v} Video(s) gemischt. Sieh sie dir in der Vorschau an oder lade die HTML-Datei herunter, um sie in jedem Browser zu öffnen.', 'ページ **{title}** ができました：画像 {p} 枚と動画 {v} 本をまとめました。プレビューするか、HTML ファイルをダウンロードしてどのブラウザでも開けます。', '페이지 **{title}** 완성: 그림 {p}개와 동영상 {v}개를 섞었어요. 미리 보거나 HTML 파일을 내려받아 어느 브라우저에서나 열 수 있어요.', 'Ваша страница **{title}** готова: {p} картинок и {v} видео вместе. Откройте предпросмотр или скачайте HTML-файл — он откроется в любом браузере.', 'Trang **{title}** của bạn đây: {p} ảnh và {v} video trộn cùng nhau. Xem trước, hoặc tải tệp HTML để mở trong bất kỳ trình duyệt nào.'],
    mpPreview: ['Preview', '预览', 'Pratonton', 'Pratinjau', 'Vista previa', 'Prévia', 'Aperçu', 'Vorschau', 'プレビュー', '미리 보기', 'Просмотр', 'Xem trước'],
    mpDownload: ['Download HTML', '下载 HTML', 'Muat turun HTML', 'Unduh HTML', 'Descargar HTML', 'Baixar HTML', 'Télécharger le HTML', 'HTML herunterladen', 'HTML をダウンロード', 'HTML 내려받기', 'Скачать HTML', 'Tải HTML'],
    mpRedo: ['New design', '换个设计', 'Reka bentuk baharu', 'Desain baru', 'Nuevo diseño', 'Novo design', 'Nouveau design', 'Neues Design', '別のデザイン', '새 디자인', 'Новый дизайн', 'Thiết kế mới'],
    mpRedoing: ['Writing a new design… (1 request)', '正在写新设计…（1 个请求）', 'Menulis reka bentuk baharu… (1 permintaan)', 'Menulis desain baru… (1 permintaan)', 'Escribiendo un nuevo diseño… (1 solicitud)', 'Escrevendo um novo design… (1 pedido)', 'J’écris un nouveau design… (1 requête)', 'Neues Design wird geschrieben… (1 Anfrage)', '新しいデザインを作成中…（1 リクエスト）', '새 디자인 작성 중… (요청 1회)', 'Пишу новый дизайн… (1 запрос)', 'Đang viết thiết kế mới… (1 yêu cầu)'],
    mpGone: ['The pictures and videos of this page are no longer in this chat.', '这个网页的图片和视频已不在这个聊天中。', 'Gambar dan video halaman ini tiada lagi dalam sembang ini.', 'Gambar dan video halaman ini sudah tidak ada di obrolan ini.', 'Las imágenes y videos de esta página ya no están en este chat.', 'As imagens e vídeos desta página não estão mais neste chat.', 'Les images et vidéos de cette page ne sont plus dans ce chat.', 'Die Bilder und Videos dieser Seite sind nicht mehr in diesem Chat.', 'このページの画像と動画はもうこのチャットにありません。', '이 페이지의 그림과 동영상이 더 이상 이 채팅에 없어요.', 'Картинок и видео этой страницы больше нет в этом чате.', 'Ảnh và video của trang này không còn trong cuộc trò chuyện.'],
    mpPic: ['Picture', '图片', 'Gambar', 'Gambar', 'Imagen', 'Imagem', 'Image', 'Bild', '画像', '그림', 'Картинка', 'Ảnh'],
    mpPics: ['Pictures', '图片', 'Gambar', 'Gambar', 'Imágenes', 'Imagens', 'Images', 'Bilder', '画像', '그림', 'Картинки', 'Ảnh'],
    mpVids: ['Videos', '视频', 'Video', 'Video', 'Videos', 'Vídeos', 'Vidéos', 'Videos', '動画', '동영상', 'Видео', 'Video'],
    mpGallery: ['Gallery', '画廊', 'Galeri', 'Galeri', 'Galería', 'Galeria', 'Galerie', 'Galerie', 'ギャラリー', '갤러리', 'Галерея', 'Thư viện'],
    mpTop: ['Back to top', '回到顶部', 'Kembali ke atas', 'Kembali ke atas', 'Volver arriba', 'Voltar ao topo', 'Retour en haut', 'Nach oben', 'トップへ戻る', '맨 위로', 'Наверх', 'Lên đầu trang'],
    mpVid: ['Video', '视频', 'Video', 'Video', 'Video', 'Vídeo', 'Vidéo', 'Video', '動画', '동영상', 'Видео', 'Video'],
  };
  for (const [k, v] of Object.entries(W)) L.forEach((c, n) => { (I18N[c] = I18N[c] || {})[k] = v[n]; });
})();

// each theme: its colours and its living background
const MP_THEMES = {
  night: { bg: '#080a14', fg: '#eef0f6', card: '#141827', ac: '#8fb8ff', ac2: '#c79bff', fx: 'stars' },
  sunny: { bg: '#fff8ec', fg: '#2b2418', card: '#ffffff', ac: '#f07a2a', ac2: '#f5b335', fx: 'dust', light: true },
  pastel: { bg: '#f7f3ff', fg: '#2c2740', card: '#ffffff', ac: '#8a6bf0', ac2: '#f07bb8', fx: 'sparkles', light: true },
  ocean: { bg: '#04202b', fg: '#e6f6fb', card: '#0b3342', ac: '#3fd3c6', ac2: '#5ec8ff', fx: 'bubbles' },
  forest: { bg: '#0b160e', fg: '#eaf3ea', card: '#16261a', ac: '#7ed492', ac2: '#e5d36b', fx: 'fireflies' },
  neon: { bg: '#07060f', fg: '#f4efff', card: '#13102a', ac: '#ff3df2', ac2: '#2de2ff', fx: 'links' },
  sunset: { bg: '#170a12', fg: '#fff1ea', card: '#2a1420', ac: '#ff7a59', ac2: '#ffc15e', fx: 'embers' },
};

// the pictures and videos of this chat, in order (a picture with several versions gives its first one)
function mpMedia() {
  return messages.filter((m) => m.role === 'killer' && m.media && m.media.items && m.media.items.length).slice(-12)
    .map((m) => ({ id: m.media.id, kind: m.media.kind, style: m.media.style, shape: m.media.shape, title: m.media.title || '', prompt: m.media.prompt || '', items: m.media.kind === 'vid' ? m.media.items : m.media.items.slice(0, 1) }));
}
function mpageAsk(q) {
  const t = String(q || '').trim();
  if (t.length > 300 || /```/.test(t) || !mpMedia().length) return false;
  if (/\b(?:pictures?|images?|photos?|drawings?|videos?|pics?)\s+of\b|(?:一张|一个)\S{0,4}的(?:图|视频)/i.test(t)) return false;   // "a picture of …" asks for a new picture
  const en = (/\b(html|web ?page|webpage|website|web ?site)\b/i.test(t) || /\b(one|a|single|gallery)\s+page\b/i.test(t) && /\b(mix|combine|merge|together|put)\b/i.test(t))
    && /\b(pictures?|pics?|images?|photos?|videos?|media|drawings?)\b/i.test(t) && /\b(mix|mixe[sd]|combine[sd]?|put|make|create|turn|build|merge|join|together|all|my|these|those|both|them)\b/i.test(t);
  const zh = /(网页|html|页面)/i.test(t) && /(图片|视频|图|照片|画)/.test(t) && /(混合|合并|放|做成|组合|把|我的|这些|全部)/.test(t);
  const ms = /(html|laman web|halaman)/i.test(t) && /(gambar|video|foto)/i.test(t) && /(gabung|campur|buat|letak|satukan|saya)/i.test(t);
  return en || zh || ms || t === tx('mpAsk');
}

const mpWordsPrompt = (q, media) => `You are writing the words for a small, beautiful web page that shows someone's pictures and videos together.
The person asked: "${cap(q, 300)}"
The items, in page order:
${media.map((x, k) => `${k + 1}. [${x.kind === 'vid' ? 'video' : 'picture'}] ${x.title ? x.title + ' - ' : ''}${cap(x.prompt, 200)}`).join('\n')}
Reply with ONLY this JSON, nothing else:
{"kicker": "2-4 words shown small above the title", "title": "a short, striking page title (2-6 words)", "intro": "one or two warm, vivid sentences", "theme": "the one that fits the pictures best: night (dark, starry), sunny (bright, warm), pastel (soft, dreamy), ocean (deep blue, bubbles), forest (green, fireflies), neon (dark, electric pink and cyan), sunset (warm, glowing embers)", "items": [{"heading": "2-5 words", "caption": "one or two vivid sentences"}], "outro": "one short closing line"}
One entry in "items" for each item, in the same order. Write in the language of the person's words. No emojis.`;
function mpParseWords(t, media) {
  let j = null;
  try { j = JSON.parse((String(t || '').match(/\{[\s\S]*\}/) || ['null'])[0]); } catch (e) { j = null; }
  const items = media.map((x, k) => {
    const it = j && Array.isArray(j.items) && j.items[k] || {};
    return { heading: cap(String(it.heading || x.title || x.prompt).trim(), 80), caption: cap(String(it.caption || (x.title ? x.prompt : '')).trim(), 400) };
  });
  return {
    title: cap(String((j && j.title) || media[0].title || media[0].prompt || 'My pictures and videos').trim(), 90),
    intro: cap(String((j && j.intro) || '').trim(), 400),
    kicker: cap(String((j && j.kicker) || '').trim(), 40), outro: cap(String((j && j.outro) || '').trim(), 200),
    theme: MP_THEMES[j && String(j.theme || '').toLowerCase().trim()] ? String(j.theme).toLowerCase().trim() : 'night',
    items, wrote: !!j,
  };
}
async function mpWords(q, media, myRun) {
  const t = typeof quickAsk === 'function' ? await quickAsk(mpWordsPrompt(q, media), myRun, 45000) : '';
  return mpParseWords(t, media);
}

// the page: one file, nothing to install, works offline. Pictures and video scenes are inside it (drawn) or linked
// (realistic ones). 2.39: a full-screen hero, a living background (each theme has its own: stars, bubbles, fireflies,
// sparkles, dust, a neon web or embers, which also move away from your mouse), words that fly in, pictures that tilt
// toward the mouse with a light glare and open full screen, video players with scene bars, a gallery wall,
// side dots to jump between parts and a progress bar. Calm when the computer asks for less motion.
function mpBuild(pg, media, vfiles = {}) {
  const th = MP_THEMES[pg.theme] || MP_THEMES.night;
  const nP = media.filter((x) => x.kind === 'pic').length, nV = media.length - nP;
  const words = esc(pg.title).split(/\s+/).filter(Boolean).map((w, i) => `<span class="w" style="--i:${i}">${w}</span>`).join(' ');
  const blocks = media.map((x, k) => {
    const w = pg.items[k] || { heading: x.prompt, caption: '' };
    const [W, H] = (MEDIA_SHAPES[x.shape] || MEDIA_SHAPES.sq)[x.kind === 'vid' ? 'vid' : 'pic'];
    const src = (it) => esc(mediaSrc(it));
    const view = vfiles[x.id] ? `<video class="media" src="${vfiles[x.id]}" autoplay loop muted playsinline controls></video><span class="live">LIVE</span>`
      : x.kind === 'vid'
      ? `<div class="media player">${x.items.map((it, n) => `<img src="${src(it)}" alt="">`).join('')}${x.title ? `<div class="vt">${esc(x.title)}</div>` : ''}<div class="ctrl"><button type="button" class="pp" aria-label="Play or pause">❚❚</button><span class="seg">${x.items.map(() => '<i><b></b></i>').join('')}</span><button type="button" class="fs" aria-label="Full screen">⤢</button></div><span class="live">${esc(tx('mpVid')).toUpperCase()}</span></div>`
      : `<img class="media" src="${src(x.items[0])}" alt="${esc(cap(x.prompt, 120))}" loading="lazy">`;
    return `<section class="blk ${x.kind}" id="s${k + 1}" data-h="${esc(w.heading)}"><div class="num" aria-hidden="true">${String(k + 1).padStart(2, '0')}</div><div class="mwrap"><div class="mw" style="aspect-ratio:${W}/${H}">${view}<i class="glare"></i></div></div><div class="tx"><span class="tag">${esc(x.kind === 'vid' ? tx('mpVid') : tx('mpPic'))} · ${String(k + 1).padStart(2, '0')}</span><h2>${esc(w.heading)}</h2><i class="line"></i>${w.caption ? `<p>${esc(w.caption)}</p>` : ''}</div></section>`;
  }).join('\n');
  return `<!DOCTYPE html>
<html lang="${esc(uiLang())}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="${th.bg}">
<title>${esc(pg.title)}</title>
<style>
:root{--bg:${th.bg};--fg:${th.fg};--card:${th.card};--ac:${th.ac};--ac2:${th.ac2};--dim:color-mix(in srgb,var(--fg) 64%,transparent);--ease:cubic-bezier(.2,.8,.2,1)}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--fg);font:17px/1.7 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow-x:hidden;-webkit-font-smoothing:antialiased}
::selection{background:var(--ac);color:var(--bg)}
button{font:inherit}
#fx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}
.aurora{position:fixed;inset:-20%;z-index:0;pointer-events:none;filter:blur(90px);opacity:.5}
.aurora i{position:absolute;width:55vmax;height:55vmax;border-radius:50%;mix-blend-mode:screen;animation:float 22s ease-in-out infinite alternate}
.aurora i:nth-child(1){background:var(--ac);left:-12%;top:-14%}
.aurora i:nth-child(2){background:var(--ac2);right:-18%;top:18%;animation-duration:29s;animation-delay:-7s}
.aurora i:nth-child(3){background:color-mix(in srgb,var(--ac) 50%,var(--ac2));left:22%;bottom:-30%;animation-duration:35s;animation-delay:-13s}
.light .aurora{opacity:.32}.light .aurora i{mix-blend-mode:multiply}
@keyframes float{to{transform:translate(12vmax,9vmax) scale(1.25)}}
.grain{position:fixed;inset:0;z-index:1;pointer-events:none;opacity:.08;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")}
#bar{position:fixed;left:0;top:0;height:3px;width:100%;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,var(--ac),var(--ac2));z-index:60;box-shadow:0 0 14px var(--ac)}
#glow{position:fixed;left:-280px;top:-280px;width:560px;height:560px;border-radius:50%;pointer-events:none;z-index:1;background:radial-gradient(circle,color-mix(in srgb,var(--ac) 20%,transparent),transparent 64%);transform:translate(-999px,-999px)}
.wrap{position:relative;z-index:2}
.hero{min-height:100vh;min-height:100svh;display:grid;place-items:center;text-align:center;position:relative;overflow:hidden;padding:90px 24px}
.herobg{position:absolute;inset:-10%;background:center/cover no-repeat;filter:blur(30px) saturate(1.5);opacity:.5;animation:kb 26s ease-in-out infinite alternate}
.hero::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 0,var(--bg) 80%)}
.heroin{position:relative;z-index:2;max-width:980px}
.kicker{display:inline-block;padding:8px 18px;border-radius:99px;font-size:12.5px;font-weight:800;letter-spacing:.24em;text-transform:uppercase;color:var(--ac);border:1px solid color-mix(in srgb,var(--ac) 45%,transparent);background:color-mix(in srgb,var(--ac) 10%,transparent);backdrop-filter:blur(8px);opacity:0;animation:up .9s .1s var(--ease) forwards}
h1{margin:24px 0 20px;font-size:clamp(46px,9.5vw,124px);line-height:.98;letter-spacing:-.045em;font-weight:900}
h1 .w{display:inline-block;opacity:0;transform:translateY(.55em) rotate(5deg);filter:blur(12px);background:linear-gradient(100deg,var(--fg) 15%,var(--ac) 45%,var(--ac2) 60%,var(--fg) 85%);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;padding-bottom:.08em;animation:wIn 1s var(--ease) forwards,shine 7s linear infinite;animation-delay:calc(.25s + var(--i) * .09s),0s}
@keyframes wIn{to{opacity:1;transform:none;filter:none}}
@keyframes shine{from{background-position:100% 0}to{background-position:-200% 0}}
.intro{font-size:clamp(17px,2.2vw,22px);color:var(--dim);max-width:660px;margin:0 auto;opacity:0;animation:up 1s .75s var(--ease) forwards}
.chips{display:flex;gap:10px;justify-content:center;margin-top:28px;flex-wrap:wrap;opacity:0;animation:up 1s .95s var(--ease) forwards}
.chips span{padding:9px 16px;border-radius:14px;background:color-mix(in srgb,var(--card) 65%,transparent);border:1px solid color-mix(in srgb,var(--fg) 12%,transparent);font-size:14px;backdrop-filter:blur(10px)}
.chips b{color:var(--ac);font-size:16px;margin-right:4px}
.mouse{position:absolute;bottom:34px;left:50%;width:26px;height:42px;margin-left:-13px;border:2px solid color-mix(in srgb,var(--fg) 45%,transparent);border-radius:14px;z-index:2;opacity:0;animation:up 1s 1.4s forwards}
.mouse::after{content:"";position:absolute;left:50%;top:8px;width:4px;height:8px;margin-left:-2px;border-radius:2px;background:var(--ac);animation:wheel 1.8s infinite}
@keyframes wheel{0%{opacity:0;transform:translateY(0)}30%{opacity:1}100%{opacity:0;transform:translateY(14px)}}
@keyframes up{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}
@keyframes kb{from{transform:scale(1.05)}to{transform:scale(1.18) translate(-2%,-1%)}}
main{max-width:1200px;margin:0 auto;padding:60px 28px;display:grid;gap:clamp(90px,13vw,170px)}
.blk{position:relative;display:grid;grid-template-columns:1.35fr 1fr;gap:clamp(28px,5vw,70px);align-items:center}
.blk:nth-child(even){grid-template-columns:1fr 1.35fr}
.blk:nth-child(even) .mwrap{order:2}
.num{position:absolute;top:-.62em;font-size:clamp(100px,17vw,230px);font-weight:900;line-height:1;letter-spacing:-.06em;color:transparent;-webkit-text-stroke:1.5px color-mix(in srgb,var(--fg) 15%,transparent);pointer-events:none;z-index:-1;opacity:0;transform:translateY(40px);transition:opacity 1.2s,transform 1.2s var(--ease)}
.blk:nth-child(odd) .num{right:0}.blk:nth-child(even) .num{left:0}
.in .num{opacity:1;transform:none}
.mwrap{perspective:1100px}
.mw{position:relative;border-radius:28px;overflow:hidden;background:var(--card);box-shadow:0 34px 90px -24px rgba(0,0,0,.6),0 0 0 1px color-mix(in srgb,var(--fg) 10%,transparent);transform-style:preserve-3d;clip-path:inset(14% 14% 14% 14% round 28px);transition:clip-path 1.3s var(--ease),transform .25s ease-out,box-shadow .5s}
.in .mw{clip-path:inset(0 0 0 0 round 28px)}
.mw:hover{box-shadow:0 44px 110px -24px color-mix(in srgb,var(--ac) 55%,transparent),0 0 0 1px color-mix(in srgb,var(--ac) 55%,transparent)}
.media{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;scale:1.16;translate:0 var(--py,0px);transition:scale 1.8s var(--ease)}
.in .media{scale:1.07}
video.media,.in video.media{scale:1;translate:0 0}
img.media{cursor:zoom-in}
.glare{position:absolute;inset:0;z-index:4;pointer-events:none;background:radial-gradient(circle at var(--gx,50%) var(--gy,50%),rgba(255,255,255,.3),transparent 46%);opacity:0;transition:opacity .3s;mix-blend-mode:overlay}
.mw:hover .glare{opacity:1}
.player img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1s ease}
.player img.on{opacity:1;animation:pkb 3.4s ease-out forwards}
@keyframes pkb{from{transform:scale(1)}to{transform:scale(1.09)}}
.player.paused img.on,.player.off img.on{animation-play-state:paused}
.player .vt{position:absolute;left:0;right:0;top:0;padding:18px 22px 40px;font-weight:800;color:#fff;text-shadow:0 2px 12px rgba(0,0,0,.6);background:linear-gradient(rgba(0,0,0,.5),transparent);z-index:2}
.ctrl{position:absolute;left:14px;right:14px;bottom:14px;display:flex;align-items:center;gap:12px;z-index:5;padding:8px 10px;border-radius:16px;background:rgba(0,0,0,.42);backdrop-filter:blur(10px);opacity:.85;transition:opacity .3s}
.mw:hover .ctrl{opacity:1}
.ctrl button{width:36px;height:36px;flex:none;border-radius:50%;border:0;background:rgba(255,255,255,.16);color:#fff;font-size:14px;cursor:pointer}
.ctrl button:hover{background:var(--ac);color:#000}
.seg{display:flex;gap:5px;flex:1}
.seg i{flex:1;height:5px;border-radius:3px;background:rgba(255,255,255,.28);overflow:hidden;cursor:pointer}
.seg i b{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--ac),var(--ac2))}
.seg i.done b{width:100%}
.seg i.on b{animation:fill 3s linear forwards}
.player.paused .seg i.on b,.player.off .seg i.on b{animation-play-state:paused}
@keyframes fill{to{width:100%}}
.live{position:absolute;top:16px;right:16px;z-index:5;display:flex;align-items:center;gap:7px;font-size:11px;font-weight:800;letter-spacing:.16em;color:#fff;padding:6px 11px;border-radius:99px;background:rgba(0,0,0,.45);backdrop-filter:blur(6px)}
.live::before{content:"";width:7px;height:7px;border-radius:50%;background:#ff3b5c;box-shadow:0 0 8px #ff3b5c;animation:blink 1.2s infinite}
.paused .live::before{animation:none;opacity:.4}
@keyframes blink{50%{opacity:.25}}
.tx>*{opacity:0;transform:translateY(28px);transition:opacity .9s,transform .9s var(--ease)}
.in .tx>*{opacity:1;transform:none}
.in .tx>:nth-child(2){transition-delay:.12s}.in .tx>:nth-child(3){transition-delay:.24s}.in .tx>:nth-child(4){transition-delay:.34s}
.tag{display:inline-block;font-size:12.5px;font-weight:800;letter-spacing:.18em;text-transform:uppercase;color:var(--ac)}
h2{margin:10px 0 0;font-size:clamp(30px,4.2vw,52px);line-height:1.08;letter-spacing:-.035em;font-weight:850}
.line{display:block;height:3px;width:80px;border-radius:3px;margin:22px 0;background:linear-gradient(90deg,var(--ac),var(--ac2));transform-origin:0 50%}
.tx .line{transform:scaleX(0);opacity:1}.in .tx .line{transform:scaleX(1);transition:transform 1s .35s var(--ease)}
.tx p{margin:0;color:var(--dim);font-size:clamp(17px,1.6vw,19px)}
.dots{position:fixed;right:22px;top:50%;transform:translateY(-50%);z-index:30;display:flex;flex-direction:column;gap:14px}
.dots a{width:11px;height:11px;border-radius:50%;border:2px solid color-mix(in srgb,var(--fg) 40%,transparent);display:block;position:relative;transition:all .3s}
.dots a.on{background:var(--ac);border-color:var(--ac);transform:scale(1.4);box-shadow:0 0 14px var(--ac)}
.dots a span{position:absolute;right:22px;top:50%;transform:translateY(-50%);white-space:nowrap;font-size:12px;padding:5px 10px;border-radius:9px;background:var(--card);color:var(--fg);opacity:0;pointer-events:none;transition:opacity .2s;box-shadow:0 6px 20px rgba(0,0,0,.3)}
.dots a:hover span{opacity:1}
.wall{max-width:1200px;margin:0 auto;padding:30px 28px 90px}
.wall h3{text-align:center;font-size:clamp(30px,4.5vw,54px);letter-spacing:-.035em;margin:0 0 34px;font-weight:850}
.wall h3 span{background:linear-gradient(100deg,var(--ac),var(--ac2));-webkit-background-clip:text;background-clip:text;color:transparent}
.grid{columns:3 250px;column-gap:16px}
.grid button{display:block;width:100%;margin:0 0 16px;padding:0;border:0;border-radius:18px;overflow:hidden;cursor:zoom-in;position:relative;background:var(--card);break-inside:avoid;opacity:0;transform:translateY(40px) scale(.96);transition:opacity .8s,transform .8s var(--ease),box-shadow .4s}
.grid button.in{opacity:1;transform:none}
.grid button:hover{box-shadow:0 20px 50px -10px color-mix(in srgb,var(--ac) 50%,transparent)}
.grid img,.grid video{width:100%;display:block;transition:transform .7s var(--ease)}
.grid button:hover img,.grid button:hover video{transform:scale(1.08)}
.grid .pl::after{content:"▶";position:absolute;inset:0;display:grid;place-items:center;font-size:34px;color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.6);background:rgba(0,0,0,.15);transition:background .3s}
.grid .pl:hover::after{background:rgba(0,0,0,.3)}
footer{position:relative;z-index:2;text-align:center;padding:40px 24px 70px}
.outro{font-size:clamp(26px,4vw,46px);font-weight:850;letter-spacing:-.03em;line-height:1.15;max-width:860px;margin:0 auto 30px;background:linear-gradient(100deg,var(--fg),var(--ac),var(--ac2));-webkit-background-clip:text;background-clip:text;color:transparent}
.top{border:1px solid color-mix(in srgb,var(--fg) 18%,transparent);background:color-mix(in srgb,var(--card) 70%,transparent);color:var(--fg);padding:12px 22px;border-radius:99px;cursor:pointer;backdrop-filter:blur(8px);transition:all .3s}
.top:hover{border-color:var(--ac);box-shadow:0 0 24px color-mix(in srgb,var(--ac) 45%,transparent);transform:translateY(-3px)}
.made{display:block;margin-top:26px;font-size:13px;opacity:.5}
.lb{position:fixed;inset:0;z-index:100;display:grid;place-items:center;background:color-mix(in srgb,var(--bg) 86%,transparent);backdrop-filter:blur(18px);opacity:0;pointer-events:none;transition:opacity .35s}
.lb.open{opacity:1;pointer-events:auto}
.lb figure{margin:0;display:grid;gap:16px;justify-items:center;transform:scale(.9);transition:transform .45s var(--ease)}
.lb.open figure{transform:none}
.lb img,.lb video{max-width:min(90vw,1400px);max-height:78vh;border-radius:20px;box-shadow:0 30px 100px rgba(0,0,0,.65);display:block}
.lb figcaption{color:var(--dim);text-align:center;font-size:15px}
.lb figcaption b{color:var(--fg)}
.lb>button{position:absolute;width:54px;height:54px;border-radius:50%;border:1px solid color-mix(in srgb,var(--fg) 20%,transparent);background:color-mix(in srgb,var(--card) 70%,transparent);color:var(--fg);font-size:22px;cursor:pointer;backdrop-filter:blur(8px);transition:all .25s}
.lb>button:hover{background:var(--ac);color:var(--bg);border-color:var(--ac)}
.lb .x{top:24px;right:24px}.lb .pv{left:24px;top:calc(50% - 27px)}.lb .nx{right:24px;top:calc(50% - 27px)}
@media (max-width:820px){.blk,.blk:nth-child(even){grid-template-columns:1fr;gap:20px}.blk:nth-child(even) .mwrap{order:0}.num{top:-.45em}.dots,#glow{display:none}main{padding:30px 20px}.lb .pv,.lb .nx{top:auto;bottom:24px}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}h1 .w,.kicker,.intro,.chips,.mouse,.tx>*,.num,.grid button{opacity:1!important;transform:none!important;filter:none!important}.mw{clip-path:none!important}.tx .line{transform:none!important}.player img:first-child{opacity:1}#fx{display:none}}
</style>
</head>
<body class="${th.light ? 'light' : 'dark'}" data-fx="${th.fx}">
<canvas id="fx" aria-hidden="true"></canvas>
<div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div>
<div class="grain" aria-hidden="true"></div>
<div id="bar"></div>
<div id="glow" aria-hidden="true"></div>
<nav class="dots" aria-label="Parts"></nav>
<div class="wrap">
<header class="hero">
<div class="herobg"></div>
<div class="heroin">
${pg.kicker ? `<span class="kicker">${esc(pg.kicker)}</span>` : ''}
<h1>${words}</h1>
${pg.intro ? `<p class="intro">${esc(pg.intro)}</p>` : ''}
<div class="chips">${nP ? `<span><b>${nP}</b>${esc(tx(nP === 1 ? 'mpPic' : 'mpPics'))}</span>` : ''}${nV ? `<span><b>${nV}</b>${esc(tx(nV === 1 ? 'mpVid' : 'mpVids'))}</span>` : ''}</div>
</div>
<a class="mouse" href="#s1" aria-label="Scroll down"></a>
</header>
<main>
${blocks}
</main>
<section class="wall"><h3><span>${esc(tx('mpGallery'))}</span></h3><div class="grid"></div></section>
<footer>${pg.outro ? `<p class="outro">${esc(pg.outro)}</p>` : ''}<button type="button" class="top">↑ ${esc(tx('mpTop'))}</button><span class="made">Made with Killer</span></footer>
</div>
<div class="lb" role="dialog" aria-modal="true"><button type="button" class="x" aria-label="Close">✕</button><button type="button" class="pv" aria-label="Previous">←</button><button type="button" class="nx" aria-label="Next">→</button><figure></figure></div>
<script>
(function () {
  var R = matchMedia('(prefers-reduced-motion: reduce)').matches, FINE = matchMedia('(pointer: fine)').matches;
  function q(s, r) { return (r || document).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var blks = qa('.blk');

  // what is on the page: each part's pictures (a video's scenes) or its video file
  var items = blks.map(function (b) {
    var v = q('video.media', b), pl = q('.player', b), im = q('img.media', b);
    return { el: b, video: v ? v.src : null, srcs: v ? [] : pl ? qa('img', pl).map(function (x) { return x.src; }) : [im.src], h: b.getAttribute('data-h') };
  });
  var first = items.filter(function (x) { return x.srcs.length; })[0];
  if (first) q('.herobg').style.backgroundImage = 'url("' + first.srcs[0] + '")';

  // each part comes in when it scrolls into view
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.16 }) : null;
  function watch(el) { if (io) io.observe(el); else el.classList.add('in'); }
  blks.forEach(watch);

  // the dots on the side
  var nav = q('.dots');
  blks.forEach(function (b, k) {
    var a = document.createElement('a'); a.href = '#' + b.id;
    var s = document.createElement('span'); s.textContent = (k < 9 ? '0' : '') + (k + 1) + ' · ' + b.getAttribute('data-h');
    a.appendChild(s); nav.appendChild(a);
  });
  var dots = qa('a', nav);
  if ('IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) dots.forEach(function (d, k) { d.classList.toggle('on', blks[k] === e.target); }); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    blks.forEach(function (b) { io2.observe(b); });
  }

  // the progress bar, the hero and the pictures move at their own speed while you scroll
  var bar = q('#bar'), hb = q('.herobg'), medias = qa('.media'), busy = false;
  function onScroll() {
    if (busy) return; busy = true;
    requestAnimationFrame(function () {
      busy = false;
      var max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? scrollY / max : 0) + ')';
      if (R) return;
      hb.style.translate = '0 ' + (scrollY * 0.35) + 'px';
      medias.forEach(function (m) {
        var r = m.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        m.style.setProperty('--py', (((r.top + r.height / 2) - innerHeight / 2) / innerHeight * -36).toFixed(1) + 'px');
      });
    });
  }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();

  // pictures tilt toward the mouse, with a light glare; a soft glow follows the mouse
  var mouse = { x: -9999, y: -9999 };
  var glow = q('#glow');
  if (FINE && !R) {
    addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; glow.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)'; }, { passive: true });
    qa('.mw').forEach(function (m) {
      m.addEventListener('pointermove', function (e) {
        var r = m.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        m.style.transform = 'rotateY(' + ((x - 0.5) * 10).toFixed(2) + 'deg) rotateX(' + ((0.5 - y) * 10).toFixed(2) + 'deg)';
        m.style.setProperty('--gx', (x * 100) + '%'); m.style.setProperty('--gy', (y * 100) + '%');
      });
      m.addEventListener('pointerleave', function () { m.style.transform = ''; });
    });
  } else glow.remove();

  // video players: scenes with bars that fill up; pause, jump to a scene, full screen; they rest when out of sight
  qa('.player').forEach(function (p) {
    var im = qa('img', p), seg = qa('.seg i', p), btn = q('.pp', p), k = 0;
    function show(n) {
      im[k].classList.remove('on');
      k = (n + im.length) % im.length;
      void im[k].offsetWidth; im[k].classList.add('on');
      seg.forEach(function (s, i) { s.className = ''; void s.offsetWidth; s.className = i < k ? 'done' : i === k ? 'on' : ''; });
    }
    seg.forEach(function (s, n) {
      s.onclick = function () { show(n); };
      q('b', s).addEventListener('animationend', function () { if (s.className === 'on') show(k + 1); });
    });
    btn.onclick = function () { var off = p.classList.toggle('paused'); btn.textContent = off ? '▶' : '❚❚'; };
    q('.fs', p).onclick = function () { open(blks.indexOf(p.closest('.blk'))); };
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { p.classList.toggle('off', !es[0].isIntersecting); }).observe(p);
    show(0);
  });

  // the gallery wall
  var grid = q('.grid');
  items.forEach(function (it, k) {
    var b = document.createElement('button'); b.type = 'button';
    if (it.video) { var v = document.createElement('video'); v.src = it.video; v.muted = true; v.loop = true; v.autoplay = true; v.setAttribute('playsinline', ''); b.appendChild(v); }
    else { var i = document.createElement('img'); i.src = it.srcs[0]; i.alt = it.h; i.loading = 'lazy'; b.appendChild(i); }
    if (it.video || it.srcs.length > 1) b.className = 'pl';
    b.title = it.h;
    b.onclick = function () { open(k); };
    grid.appendChild(b);
    setTimeout(function () { watch(b); }, 0);
  });

  // full screen view: arrows, Esc, swipe
  var lb = q('.lb'), fig = q('figure', lb), cur = 0, cyc = null, back = null;
  function draw() {
    clearInterval(cyc); fig.innerHTML = '';
    var it = items[cur], el;
    if (it.video) { el = document.createElement('video'); el.src = it.video; el.controls = true; el.autoplay = true; el.loop = true; el.setAttribute('playsinline', ''); }
    else {
      el = document.createElement('img'); el.src = it.srcs[0]; el.alt = it.h;
      if (it.srcs.length > 1) { var n = 0; cyc = setInterval(function () { n = (n + 1) % it.srcs.length; el.src = it.srcs[n]; }, 2600); }
    }
    var cap = document.createElement('figcaption'), b = document.createElement('b');
    b.textContent = it.h; cap.appendChild(b); cap.appendChild(document.createTextNode('  ·  ' + (cur + 1) + ' / ' + items.length));
    fig.appendChild(el); fig.appendChild(cap);
  }
  function open(k) { if (k < 0) return; back = document.activeElement; cur = k; draw(); lb.classList.add('open'); q('.x', lb).focus(); }
  function close() { lb.classList.remove('open'); clearInterval(cyc); fig.innerHTML = ''; if (back) back.focus(); }
  function step(d) { cur = (cur + d + items.length) % items.length; draw(); }
  qa('img.media').forEach(function (m) { m.onclick = function () { open(blks.indexOf(m.closest('.blk'))); }; });
  q('.x', lb).onclick = close; q('.pv', lb).onclick = function () { step(-1); }; q('.nx', lb).onclick = function () { step(1); };
  lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
  addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1);
  });
  var tx0 = null;
  lb.addEventListener('touchstart', function (e) { tx0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { if (tx0 == null) return; var d = e.changedTouches[0].clientX - tx0; if (Math.abs(d) > 50) step(d < 0 ? 1 : -1); tx0 = null; });
  q('.top').onclick = function () { scrollTo({ top: 0, behavior: R ? 'auto' : 'smooth' }); };

  // the living background: every theme has its own
  var FX = document.body.getAttribute('data-fx'), cv = q('#fx'), cx = cv.getContext && cv.getContext('2d');
  if (R || !cx) return;
  var css = getComputedStyle(document.documentElement), A = css.getPropertyValue('--ac').trim(), B = css.getPropertyValue('--ac2').trim();
  var W1 = document.body.classList.contains('light') ? A : '#ffffff';
  var CFG = {
    stars: { n: 150, c: [W1, W1, B], s: [0.4, 1.7], v: 0.06, tw: 1 },
    bubbles: { n: 46, c: [A, B, W1], s: [2, 8], vy: -0.55, ring: 1 },
    fireflies: { n: 44, c: [A, B], s: [1.2, 2.6], v: 0.4, wander: 1, glow: 1, tw: 1 },
    sparkles: { n: 64, c: [A, B, W1], s: [0.8, 2.4], v: 0.22, wander: 1, tw: 1, star: 1 },
    dust: { n: 80, c: [A, B], s: [0.6, 2.1], v: 0.2, wander: 1 },
    links: { n: 72, c: [A, B], s: [1, 2.1], v: 0.4, link: 1 },
    embers: { n: 64, c: [A, B, '#ffd27a'], s: [0.8, 2.5], vy: -0.75, glow: 1, tw: 1 },
  }[FX];
  if (!CFG) return;
  var W, H, P = [], dpr = Math.min(window.devicePixelRatio || 1, 2), run = true, shoot = null;
  function size() { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function mk() {
    return { x: Math.random() * W, y: Math.random() * H, r: CFG.s[0] + Math.random() * (CFG.s[1] - CFG.s[0]),
      vx: (Math.random() - 0.5) * (CFG.v || 0.15), vy: CFG.vy ? CFG.vy * (0.4 + Math.random()) : (Math.random() - 0.5) * (CFG.v || 0.15),
      c: CFG.c[Math.floor(Math.random() * CFG.c.length)], p: Math.random() * 6.283 };
  }
  size();
  var count = Math.round(CFG.n * Math.max(0.45, Math.min(1, W * H / (1440 * 900))));
  for (var i = 0; i < count; i++) P.push(mk());
  addEventListener('resize', size);
  document.addEventListener('visibilitychange', function () { run = !document.hidden; if (run) requestAnimationFrame(frame); });
  function frame(t) {
    if (!run) return;
    cx.clearRect(0, 0, W, H);
    for (var i = 0; i < P.length; i++) {
      var o = P[i];
      if (CFG.wander) { o.vx += (Math.random() - 0.5) * 0.03; o.vy += (Math.random() - 0.5) * 0.03; o.vx *= 0.985; o.vy *= 0.985; }
      var dx = o.x - mouse.x, dy = o.y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < 16000) { var f = (1 - d2 / 16000) * 1.6, d = Math.sqrt(d2) || 1; o.x += dx / d * f; o.y += dy / d * f; }
      o.x += o.vx; o.y += o.vy;
      if (o.y < -20) { o.y = H + 20; o.x = Math.random() * W; } else if (o.y > H + 20) o.y = -20;
      if (o.x < -20) o.x = W + 20; else if (o.x > W + 20) o.x = -20;
      cx.globalAlpha = CFG.tw ? 0.3 + 0.7 * Math.abs(Math.sin(t / 900 + o.p)) : 0.75;
      cx.fillStyle = o.c; cx.strokeStyle = o.c;
      cx.shadowBlur = CFG.glow ? 14 : 0; cx.shadowColor = o.c;
      cx.beginPath();
      if (CFG.star) { var r = o.r * 2.4; cx.moveTo(o.x, o.y - r); cx.quadraticCurveTo(o.x, o.y, o.x + r, o.y); cx.quadraticCurveTo(o.x, o.y, o.x, o.y + r); cx.quadraticCurveTo(o.x, o.y, o.x - r, o.y); cx.quadraticCurveTo(o.x, o.y, o.x, o.y - r); cx.fill(); }
      else if (CFG.ring) { cx.lineWidth = 1.1; cx.arc(o.x, o.y, o.r, 0, 6.283); cx.stroke(); }
      else { cx.arc(o.x, o.y, o.r, 0, 6.283); cx.fill(); }
    }
    cx.shadowBlur = 0;
    if (CFG.link) {
      cx.lineWidth = 0.7;
      for (i = 0; i < P.length; i++) for (var j = i + 1; j < P.length; j++) {
        var ax = P[i].x - P[j].x, ay = P[i].y - P[j].y, dd = ax * ax + ay * ay;
        if (dd < 14000) { cx.globalAlpha = (1 - dd / 14000) * 0.55; cx.strokeStyle = P[i].c; cx.beginPath(); cx.moveTo(P[i].x, P[i].y); cx.lineTo(P[j].x, P[j].y); cx.stroke(); }
      }
    }
    if (FX === 'stars') {
      if (!shoot && Math.random() < 0.005) shoot = { x: Math.random() * W * 0.7, y: Math.random() * H * 0.4, l: 0 };
      if (shoot) {
        shoot.l += 16;
        var sx = shoot.x + shoot.l, sy = shoot.y + shoot.l * 0.45, g = cx.createLinearGradient(sx - 140, sy - 63, sx, sy);
        g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, W1);
        cx.globalAlpha = 1; cx.strokeStyle = g; cx.lineWidth = 1.8; cx.beginPath(); cx.moveTo(sx - 140, sy - 63); cx.lineTo(sx, sy); cx.stroke();
        if (shoot.l > W * 0.6) shoot = null;
      }
    }
    cx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
</script>
</body>
</html>
`;
}
// a page message keeps only the words and which pictures/videos it uses; the HTML is built from the chat when needed
function mpFor(m, vfiles) {
  const all = mpMedia(), media = m.mpage.ids.map((id) => all.find((x) => x.id === id)).filter(Boolean);
  if (!media.length) return null;
  const items = m.mpage.ids.map((id, k) => (all.some((x) => x.id === id) ? m.mpage.items[k] : null)).filter(Boolean);
  const pg = { ...m.mpage, items };
  return { html: mpBuild(pg, media, vfiles), media, pg, file: (typeof slug === 'function' ? slug(pg.title) : 'killer-page') + '.html' };
}
// a drawn video that was already made into a WebM file goes into the page as a real video (up to 30 MB each)
async function mpVideoFiles(media) {
  const out = {};
  for (const x of media) {
    const v = x.kind === 'vid' && typeof videoCache !== 'undefined' && videoCache[x.id];
    if (!v || !v.url) continue;
    try {
      const b = await (await fetch(v.url)).blob();
      if (b.size > 30e6) continue;
      out[x.id] = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });
    } catch (e) { dbg(e); }
  }
  return out;
}

async function mpageTurn(q, opts, myRun) {
  dropHead();
  messages.push({ role: 'user', text: opts.show != null ? opts.show : q });
  const reqStart = useTotal(), t0 = Date.now();
  const msg = { role: 'killer', status: '', phase: '', final: '', q, show: opts.show, level: level().id, effort: curEffort(), t0 };
  messages.push(msg); liveMsg = msg;
  msg.phase = msg.status = tx('mpMaking');
  renderChat();
  const media = mpMedia();
  const pg = await mpWords(q, media, myRun);
  if (myRun !== runId) { msg.status = tx('stopped'); if (liveMsg === msg) liveMsg = null; return renderChat(true); }
  msg.mpage = { title: pg.title, intro: pg.intro, kicker: pg.kicker, outro: pg.outro, theme: pg.theme, items: pg.items, ids: media.map((x) => x.id), q };
  msg.final = tx('mpDone', { title: pg.title, p: media.filter((x) => x.kind === 'pic').length, v: media.filter((x) => x.kind === 'vid').length });
  msg._doneAt = Date.now(); msg.by = killerName();
  msg.secs = ((Date.now() - t0) / 1000).toFixed(1); msg.reqs = useTotal() - reqStart;
  liveMsg = null;
  saved.transcript = [...(saved.transcript || []), { q, a: `[HTML page made: ${pg.title}]` }].slice(-6);
  save();
  renderChat();
}

function mpageHtml(m, i) {
  const r = mpFor(m);
  const thumbs = r ? `<div class="mpthumbs">${r.media.map((x) => `<span class="${x.kind}"><img src="${esc(mediaSrc(x.items[0]))}" alt="">${x.kind === 'vid' ? '<b>▶</b>' : ''}</span>`).join('')}</div>` : '';
  const th = MP_THEMES[m.mpage.theme] || MP_THEMES.night;
  const acts = r ? `<div class="macts"><button type="button" data-mpv="${i}">👁 ${esc(tx('mpPreview'))}</button><button type="button" data-mpdl="${i}">⬇ ${esc(tx('mpDownload'))}</button><button type="button" data-mpre="${i}"${m.mpage.redoing ? ' disabled' : ''}>🎲 ${esc(m.mpage.redoing ? tx('mpRedoing') : tx('mpRedo'))}</button></div>` : `<small class="mhint">${esc(tx('mpGone'))}</small>`;
  return `<div class="mpcard" style="--mpa:${th.ac};--mpb:${th.ac2};--mpbg:${th.bg}">${md(m.final)}<div class="mpbox"><div class="mphead"><b>${esc(m.mpage.title)}</b>${m.mpage.intro ? `<small>${esc(cap(m.mpage.intro, 160))}</small>` : ''}</div>${thumbs}</div>${acts}</div>`;
}
const mpageBtn = (i) => (messages[i] && messages[i].media && solo() ? `<button type="button" data-mpagebtn="${i}">🧩 ${esc(tx('mpBtn'))}</button>` : '');

document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-mpv],[data-mpdl],[data-mpre],[data-mpagebtn]');
  if (!b) return;
  if (b.dataset.mpagebtn != null) {
    if (busy) return;
    $('q').value = tx('mpAsk'); $('f').requestSubmit();
    return;
  }
  const m = messages[+(b.dataset.mpv ?? b.dataset.mpdl ?? b.dataset.mpre)];
  if (!m || !m.mpage) return;
  if (b.dataset.mpre != null) {
    if (m.mpage.redoing) return;
    const media = mpFor(m) ? mpFor(m).media : [];
    if (!media.length) return;
    m.mpage.redoing = true; renderChat(true);
    const pg = await mpWords((m.mpage.q || tx('mpAsk')) + '\n(Make it different from: ' + m.mpage.title + ', and use another theme than ' + m.mpage.theme + ')', media, runId);
    m.mpage.redoing = false;
    if (pg.wrote) { Object.assign(m.mpage, { title: pg.title, intro: pg.intro, kicker: pg.kicker, outro: pg.outro, theme: pg.theme, items: pg.items, ids: media.map((x) => x.id) }); m.final = tx('mpDone', { title: pg.title, p: media.filter((x) => x.kind === 'pic').length, v: media.filter((x) => x.kind === 'vid').length }); save(); }
    renderChat(true);
    return;
  }
  if (!mpFor(m)) return flash(tx('mpGone'));
  const r = mpFor(m, await mpVideoFiles(mpFor(m).media));
  if (b.dataset.mpv != null) openPreview([{ name: r.file, code: r.html }], 0);
  else saveBlob(new Blob([r.html], { type: 'text/html' }), r.file);
});

// a saved chat can be drawn before the picture files finish loading: draw it again once everything is in
addEventListener('load', () => { if (!liveMsg && messages.some((m) => m.mpage || m.media)) renderChat(); });

(() => {   // looks of the card in the chat
  const st = document.createElement('style');
  st.textContent = `
  .mpcard .mpbox{margin:10px 0 8px;border-radius:16px;overflow:hidden;border:1px solid color-mix(in srgb,var(--mpa) 40%,var(--line2,#323743));background:linear-gradient(120deg,color-mix(in srgb,var(--mpa) 22%,var(--panel,#15171d)),color-mix(in srgb,var(--mpb) 18%,var(--panel,#15171d)),color-mix(in srgb,var(--mpa) 10%,var(--panel,#15171d)));background-size:220% 220%;animation:mpShift 9s ease-in-out infinite;box-shadow:0 10px 34px -14px color-mix(in srgb,var(--mpa) 60%,transparent)}
  @keyframes mpShift{50%{background-position:100% 100%}}
  .mpcard .mpthumbs span{transition:transform .3s,box-shadow .3s}.mpcard .mpthumbs span:hover{transform:translateY(-3px) scale(1.04);box-shadow:0 10px 22px -6px color-mix(in srgb,var(--mpa) 70%,transparent)}
  body.nomotion .mpcard .mpbox{animation:none}@media (prefers-reduced-motion:reduce){.mpcard .mpbox{animation:none}}
  .mpcard .mphead{padding:14px 16px 10px;display:grid;gap:3px}
  .mpcard .mphead b{font-size:17px;background:linear-gradient(100deg,var(--mpa),var(--mpb));-webkit-background-clip:text;background-clip:text;color:transparent}
  .mpcard .mphead small{color:var(--dim,#9aa0ab)}
  .mpcard .mpthumbs{display:flex;gap:8px;padding:0 16px 14px;overflow-x:auto}
  .mpcard .mpthumbs span{position:relative;flex:none;width:92px;height:68px;border-radius:10px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,.25)}
  .mpcard .mpthumbs img{width:100%;height:100%;object-fit:cover;display:block}
  .mpcard .mpthumbs b{position:absolute;inset:0;display:grid;place-items:center;color:#fff;font-size:18px;text-shadow:0 1px 6px rgba(0,0,0,.7);background:rgba(0,0,0,.18)}
  `;
  document.head.append(st);
})();
