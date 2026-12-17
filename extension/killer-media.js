// ---------- 2.24 pictures and videos ----------
// Drawn (default): the free text models draw vector pictures themselves, so there is no outside logo.
// Realistic (only when chosen): photo-like pictures from the free picture service, which puts its own small logo on each one.
// Videos are put together right here in the browser from 4-5 pictures (gentle zoom, pans and fades) and saved as WebM.
const IMG_BASE = _h('aHR0cHM6Ly9pbWFnZS5wb2xsaW5hdGlvbnMuYWkvcHJvbXB0Lw==');
const MEDIA_SHAPES = {
  sq: { pic: [1024, 1024], real: [1024, 1008], vid: [720, 720] },   // realistic square asks 1024x1008: the service's limit picture is exactly square
  wide: { pic: [1280, 720], vid: [960, 540] },
  tall: { pic: [720, 1280], vid: [540, 960] },
};
const videoCache = {};   // video id -> { url, building, p, err }
let forceMedia = null;   // "More like this" / "Make a video" buttons

const PIC_RE = new RegExp([
  String.raw`^(?:please\s+|pls\s+|can you\s+|could you\s+)?(?:draw|paint|sketch|illustrate)\b`,
  String.raw`\b(?:draw|paint|sketch|generate|create|make|design|give me|show me)\b[^.?!\n]{0,40}\b(?:pictures?|images?|photos?|drawings?|paintings?|illustrations?|artwork|wallpapers?|logos?|icons?|posters?|portraits?|avatars?|art)\b`,
  '(?:画|绘制|生成|做|来)(?:一|个|张|幅|副|些)?.{0,12}(?:图片|图像|照片|画|插画|壁纸|头像|海报|图标|图)', '^画',
  String.raw`\b(?:buat(?:kan)?|lukis(?:kan)?|hasilkan|bikin(?:in)?)\b[^.?!\n]{0,30}\b(?:gambar|lukisan|foto|poster|logo|ikon)\b`, String.raw`^(?:lukis|gambarkan)\b`,
  String.raw`\b(?:dibuja|dibujar|pinta|genera|crea|haz)\b[^.?!\n]{0,30}\b(?:imagen|dibujo|foto|ilustración|logo)\b`,
  String.raw`^(?:dessine|zeichne|dibuja|desenhe|disegna)(?:-moi)?\b`,
  String.raw`\b(?:dessine|génère|crée|fais)\b[^.?!\n]{0,30}\b(?:image|dessin|photo|illustration|logo)\b`,
  String.raw`\b(?:zeichne|male|erstelle|generiere)\b[^.?!\n]{0,30}\b(?:bild|zeichnung|foto|logo)\b`,
  String.raw`\b(?:desenhe|gere|crie|faça)\b[^.?!\n]{0,30}\b(?:imagem|desenho|foto|logo)\b`,
  '(?:描いて|画像を(?:作|生成)|イラストを|絵を)', '(?:그려|그림을|이미지를 ?(?:만들|생성))',
  '(?:нарисуй|(?:сгенерируй|создай) (?:картинку|изображение))', String.raw`(?:^|\s)(?:vẽ|tạo (?:ảnh|hình))`,
].join('|'), 'i');
const VID_RE = new RegExp([
  String.raw`\b(?:make|create|generate|produce|render|animate)\b[^.?!\n]{0,40}\b(?:videos?(?!\s*games?)|animations?|animated|clips?|gifs?|movies?|cartoon)\b`,
  String.raw`^(?:please\s+)?animate\b`,
  '(?:生成|做|制作|来|画)(?:一|个|段|部)?.{0,12}(?:视频|动画|影片)',
  String.raw`\b(?:buat(?:kan)?|hasilkan|bikin(?:in)?)\b[^.?!\n]{0,30}\b(?:video|animasi)\b`,
  String.raw`\b(?:crea|genera|haz)\b[^.?!\n]{0,30}\b(?:vídeo|video|animación)\b`,
  String.raw`\b(?:crée|génère|fais)\b[^.?!\n]{0,30}\b(?:vidéo|animation)\b`,
  String.raw`\b(?:erstelle|generiere|mach)\b[^.?!\n]{0,30}\b(?:video|animation)\b`,
  String.raw`\b(?:crie|gere|faça)\b[^.?!\n]{0,30}\b(?:vídeo|animação)\b`,
  '(?:動画|アニメーション)を(?:作|生成)', '(?:영상|동영상|애니메이션)(?:을|를)? ?(?:만들|생성)',
  '(?:сделай|создай|сгенерируй) (?:видео|анимацию)', String.raw`(?:^|\s)tạo (?:video|hoạt hình)`,
].join('|'), 'i');
const QUESTION_RE = /^(?:how|what|why|when|where|which|who|can i|could i|should i|is it|are there|explain|tell me|怎么|如何|为什么|什么|bagaimana|kenapa|apa)\b|^(?:怎么|如何|为什么)/i;
const CODEY_RE = /\b(?:code|script|function|python|javascript|typescript|lua|luau|html|css|canvas|svg code|c\+\+|c#|java|matplotlib|unity|godot|api|regex)\b/i;
const EDIT_RE = /^(?:now |ok |okay |and |but |please )?(?:make (?:it|him|her|them|the)|change|add|remove|put|turn (?:it|him|her|them)|more|less|again|another|try again|redo|same but|with(?:out)? |把|改|换|再|加|去掉|变成|tukar|tambah|buang|lagi|ubah)/i;
const REAL_RE = /\b(?:realistic|photo|photograph|photorealistic|real life|lifelike)\b|真实|照片|写实|nyata|realistik/i;

// what this message should make, or null for a normal answer
function mediaKind(q) {
  if (forceMedia) { const f = forceMedia; forceMedia = null; return f; }
  const st = saved.crStyle === 'real' ? 'real' : 'drawn';
  if (saved.create === 'pic' || saved.create === 'vid') return { kind: saved.create, style: st };
  if (codeMode()) return null;
  const s = String(q || '').trim();
  const last = [...messages].reverse().find((m) => m.role === 'killer' && m.final);
  if (last && last.media && s.length <= 160 && EDIT_RE.test(s)) return { kind: /video|animation|视频|动画/i.test(s) ? 'vid' : last.media.kind, style: last.media.style, edit: last.media };
  if (s.length > 400 || QUESTION_RE.test(s) || CODEY_RE.test(s)) return null;
  if (VID_RE.test(s)) return { kind: 'vid', style: st };
  if (PIC_RE.test(s)) return { kind: 'pic', style: st };
  return null;
}
const shapeOf = (kind) => { const s = saved.crShape || 'auto'; return MEDIA_SHAPES[s] ? s : kind === 'vid' ? 'wide' : 'sq'; };
const mediaSrc = (it) => (it.svg ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(it.svg) : it.url);
const slug = (t) => (String(t || 'killer').toLowerCase().replace(/[^\p{L}\d]+/gu, '-').replace(/^-|-$/g, '').slice(0, 40) || 'killer');

// the free models that draw: the quickest first (the biggest ones think for minutes before they draw)
function drawTeam(n) {
  const ok = AIS.filter((a) => isApi(a) && !a.noJudge && !needsKey(a) && (saved.on[a.id] || a.on) && !((resting[a.id] || 0) > Date.now()));
  return ok.sort((a, b) => helperEst(a) - helperEst(b)).slice(0, n);
}
// the first good drawing, plus whatever else arrives within a few seconds of it
function firstThenGrace(ps, grace) {
  return new Promise((res) => {
    const out = []; let left = ps.length, timer = null;
    const finish = () => { clearTimeout(timer); res(out.slice()); };
    if (!left) return finish();
    ps.forEach((p) => p.then((v) => { if (v) { out.push(v); if (!timer) timer = setTimeout(finish, grace); } }).catch(() => {}).finally(() => { if (--left === 0) finish(); }));
  });
}

// 2.40: a style the request names gets its own rules
function svgStyleHint(what) {
  const t = String(what || '');
  if (/pixel ?art|8.?bit|16.?bit|像素|piksel/i.test(t)) return 'Style: pixel art. Build everything from small square <rect> blocks on one grid, a limited palette of 8–16 colours, no gradients, no curves.';
  if (/\bflat\b|minimal|扁平|简约/i.test(t)) return 'Style: flat design. Solid colours, clean geometric shapes, simple long shadows, no gradients.';
  if (/line ?art|sketch|outline|coloring|colouring|线稿|素描|lakaran/i.test(t)) return 'Style: line art. Clean dark strokes of varying width on a light background, little or no fill.';
  if (/anime|manga|chibi|动漫|二次元/i.test(t)) return 'Style: anime. Clean dark outlines, cel shading with one hard shadow tone and one highlight per colour, big expressive eyes.';
  if (/cartoon|cute|kawaii|卡通|可爱|kartun|comel/i.test(t)) return 'Style: cartoon. Bold rounded shapes, dark outlines, bright colours, a friendly look.';
  if (/watercolou?r|painting|painted|水彩|油画/i.test(t)) return 'Style: painted. Soft layered semi-transparent shapes (opacity 0.3–0.7) that overlap, gentle gradients, no hard outlines.';
  if (/isometric|等距|2\.5d/i.test(t)) return 'Style: isometric. Draw objects as isometric blocks (30° angles) with a light top, a mid left side and a dark right side.';
  if (/logo|icon|emblem|badge|图标|标志|ikon/i.test(t)) return 'Style: a clean logo or icon. Simple bold shapes, 2–4 colours, centred, readable when small.';
  return '';
}
const svgPrompt = (what, shape, style, base) => {
  const [w, h] = MEDIA_SHAPES[shape].pic, hint = svgStyleHint(what);
  return `You are an award-winning vector illustrator. Draw this as one SVG picture: "${cap(what, 600)}"
${style ? `Every picture of this set uses the same style and the same characters: ${cap(style, 300)}\n` : ''}${hint ? hint + '\n' : ''}Before you draw, decide (without writing it down): the main subject and where it sits, where the light comes from, and a palette.
Rules:
- Reply with ONLY the SVG code, starting with <svg and ending with </svg>. No words before or after it.
- Start with <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">. Fill the whole canvas with a background (sky, room, landscape or gradient).
- Composition: the main subject big and clear (about half the picture), a little off-centre, with a foreground, a middle and a background for depth. Far things are smaller, paler and bluer.
- Light: one light source. Every shape has a lit side (lighter tone or a highlight) and a shadow side; things on the ground cast a soft shadow (a dark semi-transparent ellipse).
- Colour: a harmonious palette of 4–6 main colours, each with lighter and darker shades.${/flat|pixel/.test(hint) ? '' : ' Use <linearGradient> and <radialGradient> for skies, bodies and glows.'}
- Detail: real details on the subject (eyes with a shine dot, windows, leaves, fur or texture from small repeated shapes) and smooth outlines drawn with <path> curves (C and Q), not only circles and boxes.
- Soft glows or blur with <filter> and <feGaussianBlur> are allowed.
- Shapes only: no <image>, no <script>, no <foreignObject>, no links, no web fonts. Text only if the request asks for words, then short, big and readable.
- Keep it under about 9000 characters, and always finish with </svg>.${base ? `\n\nThis is the current picture. Change it as asked and keep everything else the same:\n${cap(base, 14000)}` : ''}`;
};
// 2.40: how rich a drawing is (more shapes, gradients and colours = more detail); the best one is shown first
function svgScore(svg) {
  const s = String(svg || ''), n = (re) => (s.match(re) || []).length;
  const shapes = n(/<(?:path|circle|ellipse|rect|polygon|polyline|line)\b/gi), grads = n(/<(?:linear|radial)Gradient\b/gi);
  const colours = new Set((s.match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi) || []).map((c) => c.toLowerCase())).size;
  return Math.min(shapes, 80) + 4 * Math.min(grads, 8) + 2 * Math.min(colours, 20) + (/<filter\b/i.test(s) ? 5 : 0) + (s.length > 2500 ? 5 : 0);
}

// a model's reply -> a safe SVG picture (shapes only), or null
function cleanSvg(t, shape) {
  const m = String(t || '').replace(/```(?:svg|xml|html)?/gi, '').match(/<svg[\s\S]*<\/svg>/i);
  if (!m) return null;
  const s = m[0].replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '').replace(/<image\b[^>]*?(?:\/>|>[\s\S]*?<\/image>)/gi, '')
    .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '').replace(/\s(?:xlink:)?href\s*=\s*(["'])(?!#)[^"']*\1/gi, '')
    .replace(/@import[^;]*;?/gi, '').replace(/url\(\s*(["']?)(?!#)[^)]*\)/gi, 'none');
  const doc = new DOMParser().parseFromString(s, 'image/svg+xml');
  const root = doc.documentElement;
  if (!root || root.nodeName.toLowerCase() !== 'svg' || doc.getElementsByTagName('parsererror').length || root.getElementsByTagName('*').length < 4) return null;
  const [w0, h0] = MEDIA_SHAPES[shape].pic;
  if (!root.getAttribute('xmlns')) root.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  if (!root.getAttribute('viewBox')) root.setAttribute('viewBox', `0 0 ${parseFloat(root.getAttribute('width')) || w0} ${parseFloat(root.getAttribute('height')) || h0}`);
  const vb = root.getAttribute('viewBox').split(/[\s,]+/).map(Number), r = vb[2] > 0 && vb[3] > 0 ? vb[2] / vb[3] : w0 / h0;
  root.setAttribute('width', r >= 1 ? 1024 : Math.round(1024 * r));
  root.setAttribute('height', r >= 1 ? Math.round(1024 / r) : 1024);
  const out = new XMLSerializer().serializeToString(root);
  return out.length <= 80000 ? out : null;
}

async function drawOne(first, what, shape, style, base, myRun, spares, signal) {
  let weak = null;
  for (let t = 0, m = first; m && t < 2; t++, m = spares.shift()) {
    if (myRun !== runId || (signal && signal.aborted)) return null;
    try {
      const text = await Promise.race([askAI(m, svgPrompt(what, shape, style, base), { retry: true, label: 'drawing…', effort: 'low', signal }), tooSlow(75000)]);
      const svg = cleanSvg(text, shape);
      if (svg) {
        const score = svgScore(svg);
        // a very plain drawing gets one more try on another model, and the richer of the two is kept
        if (score >= 30 || t === 1 || !spares.length) return weak && weak.score > score ? weak : { svg, score };
        weak = { svg, score };
      }
    } catch (e) { dbg(e); }
  }
  return weak;
}

async function quickAsk(prompt, myRun, ms = 30000) {
  for (const m of helperModels().slice(0, 3)) {
    if (myRun !== runId) return '';
    try { const t = await Promise.race([askAI(m, prompt, { retry: false, label: 'planning…' }), tooSlow(ms)]); if (t && !isJunk(t)) return String(t).trim(); } catch (e) { dbg(e); }
  }
  return '';
}

// realistic: one English description, then the free picture service makes it
const imgUrl = (desc, shape, seed) => { const [w, h] = MEDIA_SHAPES[shape].real || MEDIA_SHAPES[shape].pic; return `${IMG_BASE}${encodeURIComponent(cap(desc, 700))}?width=${w}&height=${h}&seed=${seed}`; };
// a plain embedded picture, the way the service is meant to be embedded (reading it from the page is not allowed by the service)
function loadPicture(url, myRun) {
  const once = () => new Promise((res, rej) => {
    const im = new Image(), iv = setInterval(() => { if (myRun !== runId) { im.src = ''; done(); rej(new Error('stopped')); } }, 300);
    const to = setTimeout(() => { im.src = ''; done(); rej(new Error(tx('mRealFail'))); }, 100000);
    const done = () => { clearInterval(iv); clearTimeout(to); };
    im.onload = () => { done(); if (im.naturalWidth === im.naturalHeight) rej(new Error(tx('mRealWait'))); else res(true); };   // a square answer is the service's own "limit reached" picture: never shown
    im.onerror = () => { done(); rej(new Error(tx('mRealFail'))); };
    im.src = url;
  });
  return once();
}
const REAL_GAP = 46000;   // the free picture service allows one free picture every 45 seconds
async function waitForPictureTurn(myRun, say) {
  for (let left = (saved.realAt || 0) + REAL_GAP - Date.now(); left > 0 && myRun === runId; left = (saved.realAt || 0) + REAL_GAP - Date.now()) {
    say(`📷 The free picture service allows one picture every 45 s: starting in ${Math.ceil(left / 1000)} s…`);
    await sleep(Math.min(1000, left));
  }
  if (myRun !== runId) throw new Error('stopped');
  saved.realAt = Date.now(); save();
}
async function describeForPicture(what, myRun) {
  const t = await quickAsk(`Write one English prompt for an image generator from this request. Describe the subject, setting, style, lighting, colours and camera view in one paragraph of at most 60 words. Reply with ONLY the prompt.\n\nREQUEST: ${cap(what, 800)}`, myRun, 25000);
  return (t.replace(/^["'“]|["'”]$/g, '').replace(/\s+/g, ' ').slice(0, 600)) || what;
}

async function storyboard(what, n, myRun) {
  const t = await quickAsk(`Plan a short video of ${n} scenes for this request: "${cap(what, 600)}"
Reply with ONLY these lines, in English:
TITLE: 2 to 5 words
STYLE: one line: the art style, the colours and how the main character or object looks, so every scene matches
${Array.from({ length: n }, (_, k) => `SCENE ${k + 1}: one line, what we see`).join('\n')}
The scenes show the action from start to end, like a tiny story.`, myRun, 35000);
  const get = (re) => ((t.match(re) || [])[1] || '').trim();
  const scenes = [...t.matchAll(/^\s*SCENE\s*\d+\s*[:：-]\s*(.+)$/gim)].map((m) => m[1].trim()).filter(Boolean).slice(0, n);
  const fall = ['wide view', 'closer view', 'action moment', 'close-up', 'final view'];
  while (scenes.length < n) scenes.push(`${what}, ${fall[scenes.length % fall.length]}`);
  return { title: get(/^\s*TITLE\s*[:：-]\s*(.+)$/im).slice(0, 60), style: get(/^\s*STYLE\s*[:：-]\s*(.+)$/im).slice(0, 300), scenes };
}

async function mediaTurn(q, opts, mk, myRun) {
  dropHead();
  fileTurn = true;   // long replies allowed, like file answers: one drawing is several thousand characters
  messages.push({ role: 'user', text: opts.show != null ? opts.show : q });
  const reqStart = useTotal(), t0 = Date.now();
  const msg = { role: 'killer', status: '', phase: '', final: '', q, show: opts.show, level: level().id, effort: curEffort(), t0, asked: [] };
  messages.push(msg); liveMsg = msg;
  const say = (p) => { msg.phase = msg.status = p; liveStatus(msg); };
  renderChat();
  const what = mk.prompt || (mk.edit ? `${mk.edit.prompt}. Change: ${q}` : q);
  const shape = mk.shape || (mk.edit && mk.kind === mk.edit.kind ? mk.edit.shape : shapeOf(mk.kind));
  const n = { v: 1, r: 2, m: 3, t: 3, sonic: 1, flash: 1, pro: 2, supra: 3, astra: 3, all: 2, code: 2, d3: 2, art: 3, max: 3 }[level().id] || 2;
  if (mk.kind === 'vid') mk.style = 'drawn';   // videos are always drawn: a realistic one would need 4 pictures, 45 s apart
  let media;
  try {
    if (mk.kind === 'pic' && mk.style === 'drawn') {
      say(`🎨 ${killerName()} is drawing ${n > 1 ? n + ' versions' : 'your picture'}…`);
      const team = drawTeam(n + 2), spares = team.slice(n);
      const base = mk.edit && mk.edit.style === 'drawn' && mk.edit.kind === 'pic' && mk.edit.items[0] && mk.edit.items[0].svg;
      const stop = new AbortController();
      const items = await firstThenGrace(team.slice(0, n).map((ai) => drawOne(ai, what, shape, '', base, myRun, spares, stop.signal)), level().id === 'art' ? 45000 : 15000);   // 3.0 Art waits for every version
      stop.abort();   // a drawing still on its way is not needed any more
      if (myRun !== runId) throw new Error('stopped');
      if (!items.length) throw new Error(tx('mDrawFail'));
      items.sort((x, y) => (y.score || 0) - (x.score || 0));   // the richest drawing first
      media = { kind: 'pic', style: 'drawn', shape, items, prompt: what };
    } else if (mk.kind === 'pic') {
      say('📷 Writing the picture description…');
      const desc = await describeForPicture(what, myRun);
      const items = [];
      await waitForPictureTurn(myRun, say);
      say('📷 Making your picture…');
      const url = imgUrl(desc, shape, Math.floor(Math.random() * 1e9));
      await loadPicture(url, myRun);
      items.push({ url });
      if (myRun !== runId) throw new Error('stopped');
      media = { kind: 'pic', style: 'real', shape, items, prompt: what, desc };
    } else {
      const ns = ['astra', 'max', 'art', 't'].includes(level().id) ? 5 : 4;
      say('🎬 Planning the scenes…');
      const sb = await storyboard(what, ns, myRun);
      if (myRun !== runId) throw new Error('stopped');
      const items = [];
      if (mk.style === 'real') {
        const seed = Math.floor(Math.random() * 1e9);
        for (let k = 0; k < sb.scenes.length && myRun === runId; k++) {
          say(`🎬 Making scene ${k + 1} of ${sb.scenes.length}…`);
          const url = imgUrl(`${sb.scenes[k]}. ${sb.style}`, shape, seed);
          try { await loadPicture(url, myRun); items.push({ url }); } catch (e) { if (myRun !== runId) throw e; }
        }
      } else {
        say(`🎬 ${killerName()} is drawing ${sb.scenes.length} scenes…`);
        const team = drawTeam(4);
        let done = 0;
        const one = async (sc, k) => { const r = await drawOne(team[k % Math.max(1, Math.min(2, team.length))], sc, shape, sb.style, '', myRun, team.slice(2)); done++; say(`🎬 Drawing scenes… ${done} of ${sb.scenes.length}`); return r; };
        const res = [];
        for (let k = 0; k < sb.scenes.length; k += 2) res.push(...await Promise.all(sb.scenes.slice(k, k + 2).map((sc, j) => one(sc, j))));   // two at a time, on the two quickest models
        items.push(...res.filter(Boolean));
      }
      if (myRun !== runId) throw new Error('stopped');
      if (items.length < 2) throw new Error(tx('mDrawFail'));
      media = { kind: 'vid', style: mk.style, shape, items, prompt: what, title: sb.title, scenes: sb.scenes };
    }
  } catch (e) {
    msg.status = myRun !== runId ? tx('stopped') : hideCorp(errText(e));
    if (liveMsg === msg) liveMsg = null;
    return renderChat(true);
  }
  media.id = 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  msg.media = media;
  msg.final = (media.title ? media.title + ' · ' : '') + media.prompt;
  msg._doneAt = Date.now();
  msg.by = killerName();
  msg.secs = ((Date.now() - t0) / 1000).toFixed(1); msg.reqs = useTotal() - reqStart;
  liveMsg = null;
  saved.transcript = [...(saved.transcript || []), { q, a: `[${media.kind === 'vid' ? 'Video' : 'Picture'} made: ${media.prompt}]` }].slice(-6);
  save();
  renderChat();
  if (media.kind === 'vid' && media.style === 'drawn') buildVideo(msg);   // not awaited: Killer is free again while the video is put together
}

// ---------- the video, made in the browser ----------
function drawKB(g, im, k, p, w, h, a) {
  const e = p * p * (3 - 2 * p), z = k % 2 ? 1.17 - 0.13 * e : 1.04 + 0.13 * e;
  const s = Math.max(w / im.width, h / im.height) * z, dw = im.width * s, dh = im.height * s;
  const dir = [[-1, 0.3], [1, -0.3], [0.4, 1], [-0.4, -1]][k % 4];
  const x = Math.min(0, Math.max(w - dw, (w - dw) / 2 + dir[0] * (e - 0.5) * (dw - w) * 0.9));
  const y = Math.min(0, Math.max(h - dh, (h - dh) / 2 + dir[1] * (e - 0.5) * (dh - h) * 0.9));
  g.globalAlpha = a; g.drawImage(im, x, y, dw, dh); g.globalAlpha = 1;
}
async function renderVideo(srcs, [w, h], onP, title) {
  if (typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream) throw new Error(tx('mVidFail'));
  const imgs = await Promise.all(srcs.map((s) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error(tx('mVidFail'))); im.src = s; })));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  const per = 2800, fade = 800, total = imgs.length * per;
  const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((t) => MediaRecorder.isTypeSupported(t)) || '';
  const stream = c.captureStream(30);
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 5e6 } : {});
  const chunks = [];
  rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
  const stopped = new Promise((r) => { rec.onstop = r; });
  const frame = (t) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    const i = Math.min(imgs.length - 1, Math.floor(t / per)), local = t - i * per;
    const prog = (k) => Math.max(0, Math.min(1, (t - (k * per - fade)) / (per + fade)));
    drawKB(g, imgs[i], i, prog(i), w, h, 1);
    if (i + 1 < imgs.length && local > per - fade) drawKB(g, imgs[i + 1], i + 1, prog(i + 1), w, h, (local - (per - fade)) / fade);
    if (title && t < 2600) {
      const a = Math.min(1, t / 500, (2600 - t) / 500), fs = Math.round(Math.min(w, h) * 0.075);
      g.globalAlpha = a; g.font = `800 ${fs}px "Segoe UI",system-ui,sans-serif`; g.textBaseline = 'bottom';
      g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = fs * 0.4; g.fillStyle = '#fff';
      g.fillText(title, Math.round(w * 0.05), Math.round(h * 0.92), w * 0.9);
      g.shadowBlur = 0; g.globalAlpha = 1;
    }
    const edge = Math.min(1, t / 450, (total - t) / 550);
    if (edge < 1) { g.fillStyle = `rgba(0,0,0,${1 - Math.max(0, edge)})`; g.fillRect(0, 0, w, h); }
  };
  frame(0);
  rec.start(250);
  const t0 = performance.now();
  await new Promise((res) => { const tick = () => { const t = performance.now() - t0; frame(Math.min(t, total)); onP(Math.min(1, t / total)); if (t >= total) return res(); setTimeout(tick, 33); }; tick(); });
  rec.stop(); await stopped;
  stream.getTracks().forEach((tr) => tr.stop());
  return new Blob(chunks, { type: 'video/webm' });
}
async function buildVideo(m) {
  const md0 = m.media, id = md0.id;
  if (videoCache[id] && (videoCache[id].url || videoCache[id].building)) return;
  const st = videoCache[id] = { building: true, p: 0 };
  refreshMedia(m);
  try {
    const blob = await renderVideo(md0.items.map(mediaSrc), MEDIA_SHAPES[md0.shape].vid, (p) => { st.p = p; showVideoProgress(id, p); }, md0.title);
    if (!blob.size) throw new Error(tx('mVidFail'));
    st.url = URL.createObjectURL(blob);
  } catch (e) { st.err = hideCorp(errText(e)); }
  st.building = false;
  refreshMedia(m);
}
function showVideoProgress(id, p) {
  const el = document.querySelector(`[data-media="${id}"]`);
  if (!el) return;
  const bar = el.querySelector('.vprog i'), t = el.querySelector('[data-vp]');
  if (bar) bar.style.width = Math.round(p * 100) + '%';
  if (t) t.textContent = tx('mBuilding', { p: Math.round(p * 100) });
}
function refreshMedia(m) {
  const i = messages.indexOf(m), el = document.querySelector(`[data-media="${m.media.id}"]`);
  if (i < 0 || !el) return;
  const box = el.closest('.mediabox');
  if (box) box.outerHTML = mediaHtml(m, i);
}

// ---------- on screen ----------
function mediaHtml(m, i) {
  const md0 = m.media, pic = md0.kind === 'pic';
  const capLine = `<div class="mcap">${md0.title ? `<b>${esc(md0.title)}</b> · ` : ''}${esc(cap(md0.prompt, 220))}</div>`;
  const hint = md0.style === 'real' ? `<small class="mhint">${esc(tx('crRealNote'))}</small>` : REAL_RE.test(m.q || '') ? `<small class="mhint">${esc(tx('mRealHint'))}</small>` : '';
  let body, acts;
  if (pic) {
    body = `<div class="media pics n${md0.items.length} ${md0.shape}" data-media="${md0.id}">${md0.items.map((it, k) => `<figure class="mpic"><img src="${esc(mediaSrc(it))}" alt="${esc(cap(md0.prompt, 120))}" data-mzoom="${i}:${k}"><div class="mbar"><button type="button" data-mdl="${i}:${k}" title="${esc(tx('mDownload'))}">${md0.style === 'drawn' ? '⬇ PNG' : '↗ ' + esc(tx('mOpen'))}</button>${md0.style === 'drawn' ? `<button type="button" data-mdl="${i}:${k}:svg">SVG</button>` : ''}</div></figure>`).join('')}</div>`;
    acts = `<button type="button" data-mmore="${i}">🎲 ${esc(tx('mMore'))}</button><button type="button" data-mvid="${i}">🎬 ${esc(tx('mToVideo'))}</button>`;
  } else {
    const v = md0.style === 'real' ? null : videoCache[md0.id], thumbs = `<div class="vthumbs">${md0.items.map((it) => `<img src="${esc(mediaSrc(it))}" alt="">`).join('')}</div>`;
    body = `<div class="media vid ${md0.shape}" data-media="${md0.id}">${md0.style === 'real' ? `<div class="kbshow">${md0.items.map((it, k) => `<img src="${esc(mediaSrc(it))}" alt=""${k ? '' : ' class="on"'}>`).join('')}${md0.title ? `<div class="kbtitle">${esc(md0.title)}</div>` : ''}</div>`
      : v && v.url ? `<video src="${v.url}" controls autoplay loop muted playsinline></video>`
      : v && v.building ? `<div class="vbuild">${thumbs}<div class="vprog"><i style="width:${Math.round(v.p * 100)}%"></i></div><span data-vp>${esc(tx('mBuilding', { p: Math.round(v.p * 100) }))}</span></div>`
      : `<div class="vbuild">${thumbs}<button type="button" class="vgo" data-mbuild="${i}">▶ ${esc(tx('mBuild'))}</button>${v && v.err ? `<small class="mhint">${esc(v.err)}</small>` : ''}</div>`}</div>`;
    acts = `${v && v.url ? `<button type="button" data-mvdl="${i}">⬇ ${esc(tx('mDownload'))} WebM</button>` : ''}<button type="button" data-mmore="${i}">🎲 ${esc(tx('mMoreVid'))}</button>`;
  }
  if (pic && typeof m3dBtn === 'function') acts += m3dBtn(i);   // 2.40 picture -> 3D model
  if (typeof mpageBtn === 'function') acts += mpageBtn(i);
  if (!pic && md0.style === 'real') return `<div class="mediabox">${body}<div class="macts">${acts}</div>${capLine}<small class="mhint">${esc(tx('mRealVidNote'))}</small>${hint}</div>`;
  return `<div class="mediabox">${body}<div class="macts">${acts}</div>${capLine}${hint}</div>`;
}
// both orders work: killer.js calls saveBlob(name, blob), this file saveBlob(blob, name), and this one replaces the other
function saveBlob(blob, name) { if (!(blob instanceof Blob)) [blob, name] = [name, blob]; const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
async function downloadPicture(m, k, asSvg) {
  const it = m.media.items[k], name = slug(m.media.title || m.media.prompt);
  if (it.svg && asSvg) return saveBlob(new Blob([it.svg], { type: 'image/svg+xml' }), name + '.svg');
  if (it.svg) {   // drawn picture -> sharp PNG (2x)
    const im = new Image(); im.src = mediaSrc(it); await im.decode();
    const c = document.createElement('canvas'); c.width = im.width * 2; c.height = im.height * 2;
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    return c.toBlob((b) => b && saveBlob(b, name + '.png'), 'image/png');
  }
  window.open(it.url, '_blank', 'noopener');   // realistic: opens full size, where it can be saved
}
function zoomPicture(src) {
  const d = document.createElement('div'); d.className = 'mlight'; d.innerHTML = `<img src="${esc(src)}" alt="">`;
  d.onclick = () => d.remove(); document.body.append(d);
}
$('chat').addEventListener('click', (e) => {
  const t = e.target.closest('[data-mdl],[data-mvdl],[data-mzoom],[data-mmore],[data-mvid],[data-mbuild]');
  if (!t) return;
  const [mi, k, kind] = (t.dataset.mdl || t.dataset.mzoom || t.dataset.mvdl || t.dataset.mmore || t.dataset.mvid || t.dataset.mbuild).split(':');
  const m = messages[+mi];
  if (!m || !m.media) return;
  if (t.dataset.mdl) downloadPicture(m, +k, kind === 'svg').catch((err) => flash(hideCorp(errText(err))));
  else if (t.dataset.mzoom) zoomPicture(mediaSrc(m.media.items[+k]));
  else if (t.dataset.mvdl) { const v = videoCache[m.media.id]; if (v && v.url) fetch(v.url).then((r) => r.blob()).then((b) => saveBlob(b, slug(m.media.title || m.media.prompt) + '.webm')); }
  else if (t.dataset.mbuild) buildVideo(m);
  else if (busy) return;
  else if (t.dataset.mmore) { forceMedia = { kind: m.media.kind, style: m.media.style, shape: m.media.shape, prompt: m.media.prompt }; send(m.q || m.media.prompt, { show: `🎲 ${cap(m.media.prompt, 80)}` }); }
  else if (t.dataset.mvid) { forceMedia = { kind: 'vid', style: m.media.style, prompt: m.media.prompt }; send(m.media.prompt, { show: `🎬 ${cap(m.media.prompt, 80)}` }); }
});

// realistic videos: the scenes take turns with a slow zoom and a fade
setInterval(() => { for (const sh of document.querySelectorAll('.kbshow')) { const im = [...sh.querySelectorAll('img')], k = im.findIndex((x) => x.classList.contains('on')); if (im.length < 2) continue; im.forEach((x) => x.classList.remove('on')); im[(k + 1) % im.length].classList.add('on'); } }, 2800);
// a recorded WebM does not say how long it is: ask the player once, so the seek bar works
document.addEventListener('loadedmetadata', (e) => { const v = e.target; if (v.tagName !== 'VIDEO' || v.duration !== Infinity || v._fixed) return; v._fixed = true; const back = () => { v.removeEventListener('durationchange', back); v.currentTime = 0; }; v.addEventListener('durationchange', back); v.currentTime = 1e9; }, true);

// ---------- the Create button ----------
function renderCreate() {
  const b = $('crBtn');
  if (!b) return;
  const c = ['pic', 'vid', 'm3d'].includes(saved.create) ? saved.create : 'off', st = saved.crStyle === 'real' ? 'real' : 'drawn', sh = saved.crShape || 'auto';
  b.classList.toggle('on', c !== 'off');
  b.querySelector('.cri').textContent = c === 'vid' ? '🎬' : c === 'm3d' ? '🧊' : '🎨';
  $('crLbl').textContent = c === 'pic' ? tx('crPic') : c === 'vid' ? tx('crVid') : c === 'm3d' ? tx('crM3d') : tx('crChip');
  b.title = tx('crT');
  const row = (key, items, cur) => `<div class="crrow">${items.map(([v, n]) => `<button type="button" data-${key}="${v}" class="${v === cur ? 'cur' : ''}">${esc(n)}</button>`).join('')}</div>`;
  $('crMenu').innerHTML = `<h6>${esc(tx('crMake'))}</h6>${row('crm', [['off', tx('crAuto')], ['pic', '🎨 ' + tx('crPic')], ['vid', '🎬 ' + tx('crVid')], ['m3d', '🧊 ' + tx('crM3d')]], c)}<small class="crnote">${esc(c === 'off' ? tx('crAutoNote') : tx('crOnNote'))}</small>`
    + `<h6>${esc(tx('crStyle'))}</h6>${row('crs', [['drawn', '✏️ ' + tx('crDrawn')], ['real', '📷 ' + tx('crReal')]], st)}<small class="crnote">${esc(st === 'real' ? tx('crRealNote') + (c === 'vid' ? ' ' + tx('crVidDrawn') : '') : tx('crDrawnNote'))}</small>`
    + `<h6>${esc(tx('crShape'))}</h6>${row('crh', [['auto', tx('crAuto')], ['sq', tx('crSquare')], ['wide', tx('crWide')], ['tall', tx('crTall')]], sh)}`;
  if (c !== 'off') $('q').placeholder = c === 'vid' ? tx('vidPh') : c === 'm3d' ? tx('m3dPh') : tx('picPh');
}
$('crBtn').onclick = () => { renderCreate(); $('crMenu').hidden = !$('crMenu').hidden; };
$('crMenu').addEventListener('click', (e) => {
  const b = e.target.closest('[data-crm],[data-crs],[data-crh]');
  if (!b) return;
  if (b.dataset.crm) { saved.create = b.dataset.crm; if (b.dataset.crm !== 'off') { saved.codeMode = false; } renderCode(); flash(b.dataset.crm === 'off' ? tx('crAutoNote') : tx('crOnNote')); }
  if (b.dataset.crs) saved.crStyle = b.dataset.crs;
  if (b.dataset.crh) saved.crShape = b.dataset.crh;
  save(); renderCreate();
});
document.addEventListener('click', (e) => { if (!e.composedPath().some((el) => el.id === 'crWrap')) $('crMenu').hidden = true; });

// ---------- words ----------
(() => {
  const L = ['en', 'zh', 'ms', 'id', 'es', 'pt', 'fr', 'de', 'ja', 'ko', 'ru', 'vi'];
  const W = {
    crChip: ["Create", "创作", "Cipta", "Buat", "Crear", "Criar", "Créer", "Erstellen", "作成", "만들기", "Создать", "Tạo"],
    crT: ["Make pictures and videos", "制作图片和视频", "Buat gambar dan video", "Buat gambar dan video", "Crear imágenes y vídeos", "Criar imagens e vídeos", "Créer des images et des vidéos", "Bilder und Videos erstellen", "画像と動画を作る", "그림과 영상 만들기", "Создавать картинки и видео", "Tạo ảnh và video"],
    crMake: ["Make", "制作", "Buat", "Buat", "Crear", "Criar", "Créer", "Erstellen", "作るもの", "만들기", "Что делать", "Tạo"],
    crAuto: ["Auto", "自动", "Auto", "Otomatis", "Auto", "Auto", "Auto", "Auto", "自動", "자동", "Авто", "Tự động"],
    crPic: ["Picture", "图片", "Gambar", "Gambar", "Imagen", "Imagem", "Image", "Bild", "画像", "그림", "Картинка", "Ảnh"],
    crVid: ["Video", "视频", "Video", "Video", "Vídeo", "Vídeo", "Vidéo", "Video", "動画", "영상", "Видео", "Video"],
    crAutoNote: ["Auto: Killer makes a picture or video when you ask for one (\"draw a cat\", \"make a video of…\").", "自动：当你要求时（“画一只猫”“做一个……的视频”），Killer 会制作图片或视频。", "Auto: Killer membuat gambar atau video apabila anda memintanya (\"lukis seekor kucing\", \"buat video…\").", "Otomatis: Killer membuat gambar atau video saat Anda memintanya (\"gambar kucing\", \"buat video…\").", "Auto: Killer crea una imagen o un vídeo cuando lo pides (\"dibuja un gato\", \"haz un vídeo de…\").", "Auto: o Killer cria uma imagem ou vídeo quando você pede (\"desenhe um gato\", \"faça um vídeo de…\").", "Auto : Killer crée une image ou une vidéo quand vous le demandez (« dessine un chat », « fais une vidéo de… »).", "Auto: Killer erstellt ein Bild oder Video, wenn du darum bittest („zeichne eine Katze“, „mach ein Video von …“).", "自動：頼んだとき（「猫を描いて」「…の動画を作って」）に画像や動画を作ります。", "자동: 요청하면(\"고양이를 그려 줘\", \"…영상 만들어 줘\") 그림이나 영상을 만듭니다.", "Авто: Killer делает картинку или видео, когда вы просите («нарисуй кота», «сделай видео…»).", "Tự động: Killer tạo ảnh hoặc video khi bạn yêu cầu (\"vẽ một con mèo\", \"tạo video về…\")."],
    crOnNote: ["Every message now makes one. Choose Auto to chat normally again.", "现在每条消息都会制作一个。选“自动”可恢复正常聊天。", "Setiap mesej kini membuatnya. Pilih Auto untuk berbual seperti biasa.", "Setiap pesan sekarang membuatnya. Pilih Otomatis untuk mengobrol biasa lagi.", "Ahora cada mensaje crea una. Elige Auto para chatear normal.", "Agora cada mensagem cria uma. Escolha Auto para conversar normalmente.", "Chaque message en crée une. Choisissez Auto pour discuter normalement.", "Jede Nachricht erstellt jetzt eins. Wähle Auto für normales Chatten.", "すべてのメッセージで作成します。普通に話すには「自動」を選択。", "이제 모든 메시지로 만듭니다. 평소처럼 대화하려면 자동을 고르세요.", "Теперь каждое сообщение создаёт это. Выберите «Авто» для обычного чата.", "Mỗi tin nhắn giờ sẽ tạo một cái. Chọn Tự động để trò chuyện bình thường."],
    crStyle: ["Style", "风格", "Gaya", "Gaya", "Estilo", "Estilo", "Style", "Stil", "スタイル", "스타일", "Стиль", "Kiểu"],
    crDrawn: ["Drawn", "手绘", "Lukisan", "Gambar tangan", "Dibujado", "Desenhado", "Dessiné", "Gezeichnet", "イラスト", "그림체", "Рисунок", "Vẽ"],
    crReal: ["Realistic", "写实", "Realistik", "Realistis", "Realista", "Realista", "Réaliste", "Realistisch", "リアル", "사실적", "Реалистично", "Chân thực"],
    crDrawnNote: ["Killer draws it itself: clean vector art, no logo.", "Killer 自己画：干净的矢量图，没有标志。", "Killer melukisnya sendiri: seni vektor kemas, tiada logo.", "Killer menggambarnya sendiri: seni vektor rapi, tanpa logo.", "Killer lo dibuja: arte vectorial limpio, sin logotipo.", "O Killer desenha: arte vetorial limpa, sem logotipo.", "Killer le dessine lui-même : art vectoriel net, sans logo.", "Killer zeichnet selbst: saubere Vektorgrafik, kein Logo.", "Killer が自分で描きます：きれいなベクター画、ロゴなし。", "Killer가 직접 그립니다: 깔끔한 벡터 그림, 로고 없음.", "Killer рисует сам: чистая векторная графика, без логотипа.", "Killer tự vẽ: hình vector gọn gàng, không có logo."],
    crRealNote: ["Photo-like, from the free picture service. Each picture has its small logo in a corner.", "照片般的效果，来自免费图片服务。每张图片角落都有它的小标志。", "Seperti foto, daripada perkhidmatan gambar percuma. Setiap gambar ada logo kecilnya di sudut.", "Seperti foto, dari layanan gambar gratis. Setiap gambar punya logo kecilnya di pojok.", "Como una foto, del servicio gratuito de imágenes. Cada imagen lleva su pequeño logotipo en una esquina.", "Como uma foto, do serviço gratuito de imagens. Cada imagem tem o pequeno logotipo dele num canto.", "Comme une photo, via le service d’images gratuit. Chaque image porte son petit logo dans un coin.", "Fotoähnlich, vom kostenlosen Bilddienst. Jedes Bild trägt dessen kleines Logo in einer Ecke.", "写真のような画像、無料の画像サービス製。各画像の隅に小さなロゴが入ります。", "사진 같은 그림, 무료 그림 서비스 제공. 그림마다 모서리에 작은 로고가 있습니다.", "Как фото, от бесплатного сервиса картинок. На каждой картинке в углу его маленький логотип.", "Giống ảnh chụp, từ dịch vụ ảnh miễn phí. Mỗi ảnh có logo nhỏ của dịch vụ ở góc."],
    crShape: ["Shape", "形状", "Bentuk", "Bentuk", "Forma", "Formato", "Format", "Format", "形", "모양", "Формат", "Khung"],
    crSquare: ["Square", "方形", "Segi empat", "Persegi", "Cuadrado", "Quadrado", "Carré", "Quadrat", "正方形", "정사각형", "Квадрат", "Vuông"],
    crWide: ["Wide", "横向", "Lebar", "Lebar", "Ancho", "Largo", "Large", "Breit", "横長", "가로", "Широкий", "Ngang"],
    crTall: ["Tall", "竖向", "Tinggi", "Tinggi", "Alto", "Alto", "Haut", "Hoch", "縦長", "세로", "Высокий", "Dọc"],
    picPh: ["Describe the picture…", "描述你想要的图片…", "Terangkan gambar…", "Jelaskan gambarnya…", "Describe la imagen…", "Descreva a imagem…", "Décrivez l’image…", "Beschreibe das Bild…", "画像を説明…", "그림을 설명하세요…", "Опишите картинку…", "Mô tả bức ảnh…"],
    vidPh: ["Describe the video…", "描述你想要的视频…", "Terangkan video…", "Jelaskan videonya…", "Describe el vídeo…", "Descreva o vídeo…", "Décrivez la vidéo…", "Beschreibe das Video…", "動画を説明…", "영상을 설명하세요…", "Опишите видео…", "Mô tả video…"],
    mDownload: ["Download", "下载", "Muat turun", "Unduh", "Descargar", "Baixar", "Télécharger", "Herunterladen", "ダウンロード", "다운로드", "Скачать", "Tải về"],
    mMore: ["More like this", "再来几张", "Lagi seperti ini", "Lagi yang mirip", "Más así", "Mais assim", "D’autres comme ça", "Mehr davon", "似たものをもっと", "비슷한 것 더", "Ещё похожие", "Thêm giống vậy"],
    mMoreVid: ["Another version", "再做一个版本", "Versi lain", "Versi lain", "Otra versión", "Outra versão", "Une autre version", "Andere Version", "別のバージョン", "다른 버전", "Другая версия", "Phiên bản khác"],
    mToVideo: ["Make a video", "做成视频", "Jadikan video", "Jadikan video", "Hacer un vídeo", "Fazer um vídeo", "En faire une vidéo", "Video daraus machen", "動画にする", "영상으로 만들기", "Сделать видео", "Làm video"],
    mBuild: ["Make the video", "生成视频", "Hasilkan video", "Buat videonya", "Crear el vídeo", "Criar o vídeo", "Créer la vidéo", "Video erstellen", "動画を作成", "영상 만들기", "Собрать видео", "Tạo video"],
    mBuilding: ["Putting the video together… {p}%", "正在合成视频…{p}%", "Menyusun video… {p}%", "Menyusun video… {p}%", "Montando el vídeo… {p}%", "Montando o vídeo… {p}%", "Montage de la vidéo… {p} %", "Video wird erstellt… {p} %", "動画を作成中… {p}%", "영상을 만드는 중… {p}%", "Собираю видео… {p}%", "Đang ghép video… {p}%"],
    mPicWord: ["picture", "图片", "gambar", "gambar", "imagen", "imagem", "image", "Bild", "画像", "그림", "картинка", "ảnh"],
    mVideoWord: ["video", "视频", "video", "video", "vídeo", "vídeo", "vidéo", "Video", "動画", "영상", "видео", "video"],
    mRealHint: ["Want it photo-like? Choose 🎨 Create → Realistic (adds a small logo).", "想要照片效果？选 🎨 创作 → 写实（会带一个小标志）。", "Mahu seperti foto? Pilih 🎨 Cipta → Realistik (ada logo kecil).", "Mau seperti foto? Pilih 🎨 Buat → Realistis (ada logo kecil).", "¿Lo quieres como foto? Elige 🎨 Crear → Realista (lleva un pequeño logotipo).", "Quer como foto? Escolha 🎨 Criar → Realista (tem um pequeno logotipo).", "Envie d’une photo ? Choisissez 🎨 Créer → Réaliste (avec un petit logo).", "Fotoähnlich? Wähle 🎨 Erstellen → Realistisch (mit kleinem Logo).", "写真風にするには 🎨 作成 → リアル（小さなロゴ付き）。", "사진처럼 원하면 🎨 만들기 → 사실적(작은 로고 포함)을 고르세요.", "Нужно как фото? Выберите 🎨 Создать → Реалистично (с маленьким логотипом).", "Muốn giống ảnh chụp? Chọn 🎨 Tạo → Chân thực (có logo nhỏ)."],
    mDrawFail: ["Killer could not draw that this time. Try again or say it another way.", "Killer 这次没能画出来。请再试一次或换个说法。", "Killer tidak dapat melukisnya kali ini. Cuba lagi atau tulis dengan cara lain.", "Killer belum bisa menggambarnya kali ini. Coba lagi atau ubah kata-katanya.", "Killer no pudo dibujarlo esta vez. Inténtalo de nuevo o dilo de otra forma.", "O Killer não conseguiu desenhar desta vez. Tente de novo ou diga de outro jeito.", "Killer n’a pas pu le dessiner cette fois. Réessayez ou formulez autrement.", "Killer konnte das diesmal nicht zeichnen. Versuch es nochmal oder anders formuliert.", "今回は描けませんでした。もう一度試すか、言い方を変えてください。", "이번에는 그리지 못했습니다. 다시 시도하거나 다르게 말해 보세요.", "Не получилось нарисовать. Попробуйте ещё раз или скажите иначе.", "Lần này Killer chưa vẽ được. Hãy thử lại hoặc nói cách khác."],
    mRealFail: ["The free picture service is busy. Try again in a minute, or choose Drawn.", "免费图片服务正忙。请一分钟后再试，或选择“手绘”。", "Perkhidmatan gambar percuma sibuk. Cuba lagi seminit lagi, atau pilih Lukisan.", "Layanan gambar gratis sedang sibuk. Coba lagi sebentar lagi, atau pilih Gambar tangan.", "El servicio gratuito de imágenes está ocupado. Prueba en un minuto o elige Dibujado.", "O serviço gratuito de imagens está ocupado. Tente em um minuto ou escolha Desenhado.", "Le service d’images gratuit est occupé. Réessayez dans une minute ou choisissez Dessiné.", "Der kostenlose Bilddienst ist ausgelastet. In einer Minute nochmal oder Gezeichnet wählen.", "無料の画像サービスが混んでいます。1 分後に試すか「イラスト」を選んでください。", "무료 그림 서비스가 바쁩니다. 1분 뒤 다시 하거나 그림체를 고르세요.", "Бесплатный сервис картинок занят. Попробуйте через минуту или выберите «Рисунок».", "Dịch vụ ảnh miễn phí đang bận. Thử lại sau một phút hoặc chọn Vẽ."],
    mOpen: ["Open full size", "打开原图", "Buka saiz penuh", "Buka ukuran penuh", "Abrir a tamaño completo", "Abrir em tamanho real", "Ouvrir en grand", "In voller Größe öffnen", "原寸で開く", "원본 크기로 열기", "Открыть целиком", "Mở kích thước đầy đủ"],
    mRealVidNote: ["Realistic videos play here in Killer. The free picture service does not allow saving them as a video file; choose Drawn for a video you can download.", "写实视频在 Killer 里播放。免费图片服务不允许保存为视频文件；想下载视频请选“手绘”。", "Video realistik dimainkan di sini dalam Killer. Perkhidmatan gambar percuma tidak membenarkan simpan sebagai fail video; pilih Lukisan untuk video yang boleh dimuat turun.", "Video realistis diputar di sini di Killer. Layanan gambar gratis tidak mengizinkan menyimpannya sebagai file video; pilih Gambar tangan untuk video yang bisa diunduh.", "Los vídeos realistas se reproducen aquí en Killer. El servicio gratuito no permite guardarlos como archivo; elige Dibujado para un vídeo descargable.", "Vídeos realistas tocam aqui no Killer. O serviço gratuito não permite salvá-los como arquivo; escolha Desenhado para um vídeo que pode baixar.", "Les vidéos réalistes se lisent ici dans Killer. Le service gratuit ne permet pas de les enregistrer en fichier ; choisissez Dessiné pour une vidéo téléchargeable.", "Realistische Videos laufen hier in Killer. Der kostenlose Dienst erlaubt kein Speichern als Datei; wähle Gezeichnet für ein herunterladbares Video.", "リアルな動画は Killer 内で再生されます。無料サービスでは動画ファイルとして保存できません。保存するには「イラスト」を選択。", "사실적 영상은 Killer 안에서 재생됩니다. 무료 서비스는 영상 파일 저장을 허용하지 않으니, 내려받으려면 그림체를 고르세요.", "Реалистичные видео играют здесь, в Killer. Бесплатный сервис не даёт сохранить их файлом; для скачивания выберите «Рисунок».", "Video chân thực phát ngay trong Killer. Dịch vụ miễn phí không cho lưu thành tệp video; chọn Vẽ để có video tải về được."],
    mRealWait: ["The free picture service allows one realistic picture every 45 seconds. Try again in a moment, or choose Drawn.", "免费图片服务每 45 秒只允许一张写实图片。请稍后再试，或选择“手绘”。", "Perkhidmatan gambar percuma membenarkan satu gambar realistik setiap 45 saat. Cuba sebentar lagi, atau pilih Lukisan.", "Layanan gambar gratis hanya mengizinkan satu gambar realistis tiap 45 detik. Coba sebentar lagi, atau pilih Gambar tangan.", "El servicio gratuito permite una imagen realista cada 45 segundos. Prueba en un momento o elige Dibujado.", "O serviço gratuito permite uma imagem realista a cada 45 segundos. Tente daqui a pouco ou escolha Desenhado.", "Le service gratuit permet une image réaliste toutes les 45 secondes. Réessayez dans un instant ou choisissez Dessiné.", "Der kostenlose Dienst erlaubt ein realistisches Bild alle 45 Sekunden. Gleich nochmal versuchen oder Gezeichnet wählen.", "無料サービスはリアル画像を 45 秒に 1 枚までです。少し待つか「イラスト」を選んでください。", "무료 서비스는 45초에 사실적 그림 한 장만 허용합니다. 잠시 후 다시 하거나 그림체를 고르세요.", "Бесплатный сервис даёт одну реалистичную картинку раз в 45 секунд. Попробуйте чуть позже или выберите «Рисунок».", "Dịch vụ miễn phí chỉ cho một ảnh chân thực mỗi 45 giây. Thử lại sau chút nữa hoặc chọn Vẽ."],
    crVidDrawn: ["Videos are always drawn (realistic would need 4 pictures, 45 s apart).", "视频总是手绘（写实需要 4 张图，每张间隔 45 秒）。", "Video sentiasa dilukis (realistik perlu 4 gambar, 45 s setiap satu).", "Video selalu digambar (realistis butuh 4 gambar, jeda 45 dtk).", "Los vídeos siempre son dibujados (realista necesitaría 4 imágenes, 45 s entre cada una).", "Os vídeos são sempre desenhados (realista exigiria 4 imagens, 45 s entre elas).", "Les vidéos sont toujours dessinées (réaliste demanderait 4 images, à 45 s d’intervalle).", "Videos sind immer gezeichnet (realistisch bräuchte 4 Bilder im 45-s-Abstand).", "動画は常にイラストです（リアルだと 45 秒ごとに 4 枚必要）。", "영상은 항상 그림체입니다(사실적이면 45초 간격으로 4장 필요).", "Видео всегда рисованные (для реалистичного нужно 4 картинки с паузой 45 с).", "Video luôn là hình vẽ (chân thực cần 4 ảnh, cách nhau 45 giây)."],
    mVidFail: ["This browser could not put the video together. Try again.", "浏览器无法合成视频。请再试一次。", "Pelayar ini tidak dapat menyusun video. Cuba lagi.", "Browser ini tidak bisa menyusun video. Coba lagi.", "El navegador no pudo montar el vídeo. Inténtalo de nuevo.", "O navegador não conseguiu montar o vídeo. Tente de novo.", "Le navigateur n’a pas pu monter la vidéo. Réessayez.", "Der Browser konnte das Video nicht erstellen. Versuch es nochmal.", "ブラウザで動画を作れませんでした。もう一度試してください。", "브라우저가 영상을 만들지 못했습니다. 다시 시도하세요.", "Браузер не смог собрать видео. Попробуйте ещё раз.", "Trình duyệt không ghép được video. Hãy thử lại."],
  };
  for (const [k, list] of Object.entries(W)) list.forEach((w, n) => { if (I18N[L[n]]) I18N[L[n]][k] = w; });
})();
renderCreate();
