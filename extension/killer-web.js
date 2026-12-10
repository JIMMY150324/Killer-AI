// Killer: web search (2.26). Free sources with no key and no sign-in: the free encyclopedia in every language,
// tech news, and a free page reader for links you paste. Results are given to every model,
// which cite them as [1], [2]; the sources are listed under the answer. No extra model requests.
const WEB_HOSTS = { wiki: _h('d2lraXBlZGlhLm9yZw=='), tech: _h('aG4uYWxnb2xpYS5jb20='), techItem: _h('bmV3cy55Y29tYmluYXRvci5jb20='), reader: _h('ci5qaW5hLmFp') };
const WEB_LANGS = ['en', 'zh', 'ms', 'id', 'es', 'pt', 'fr', 'de', 'ja', 'ko', 'ru', 'vi'];
const URL_RE = /https?:\/\/[^\s<>"'`)\]]+/gi;
const WEB_EXPLICIT_RE = /\b(?:search|g[o]{2}gle|browse|look\s+(?:it|this|that|them)?\s*up|look\s*up|web\s*search|on\s+the\s+(?:web|internet|net)|online|internet|sources?|cite|citations?|references?)\b|搜索|搜一下|搜一搜|查一下|查查|上网|网上|网络上|\bcari(?:kan)?\b|\bbusca[rs]?\b|\bpesquis[ae]\w*|\bcherche[rz]?\b|\brecherche\b|\bsuche?n?\b|\bg[o]{2}gle\w*|検索|調べて|ネットで|검색|찾아\s*봐|인터넷|найди|поищи|поиск|в интернете|tìm kiếm|tra cứu|trên mạng/i;
const WEB_STRONG_RE = /\b(?:web|internet|online|net|sources?)\b|上网|网上|ネット|인터넷|интернет|trên mạng|\binternet\b/i;
const FRESH_RE = /\b(?:latest|newest|recent(?:ly)?|current(?:ly)?|today|tonight|yesterday|this\s+(?:week|month|year)|right\s+now|nowadays|news|breaking|headlines?|updates?\s+on|price\s+of|stock\s+price|exchange\s+rate|score|standings|released?|release\s+date|launch(?:ed)?|elections?|20(?:2[4-9]|3\d))\b|最新|新闻|今天|今日|现在|目前|最近|近期|发布|价格|股价|汇率|比分|\bterkini\b|\bberita\b|\bhari ini\b|\bsekarang\b|\bterbaru\b|\búltim[oa]s?\b|\bnoticias\b|\bnotícias\b|\bhoy\b|\bhoje\b|\bactual(?:es)?\b|\batual\b|\bactualités?\b|\bdernières?\b|\baujourd'hui\b|\baktuell\w*|\bneueste\w*|\bnachrichten\b|\bheute\b|ニュース|今日|現在|最近|최신|뉴스|오늘|요즘|новост\w*|последн\w*|сегодня|сейчас|tin tức|mới nhất|hôm nay|hiện nay/i;
const FACT_RE = /\b(?:who\s+(?:is|was|are|were|won|invented|founded|created|wrote|owns|leads|discovered)|when\s+(?:did|was|is|were|will)|where\s+(?:is|was|are)|how\s+(?:many|much|tall|old|big|far|long|high|deep)|population\s+of|capital\s+of|history\s+of|what\s+year|in\s+what\s+year)\b|谁是|是谁|什么时候|哪一年|在哪里|多少人|首都|人口|历史|siapa|bila|bilakah|kapan|di mana|quién|cuándo|dónde|cuántos|quem|quando|onde|quantos|qui est|quand|où est|combien|wer ist|wann|wo ist|wie viele|誰|いつ|どこ|何人|누구|언제|어디|몇 명|кто|когда|где|сколько|ai là|khi nào|ở đâu|bao nhiêu/i;
const WEB_CODE_RE = /```|\b(?:code|script|function|class|bug|error|compile|python|javascript|typescript|lua|luau|java|c\+\+|c#|rust|golang|sql|html|css|regex|api|json|algorithm|refactor|debug)\b|代码|脚本|函数/i;
const NEWS_RE = /\b(?:news|latest|breaking|headlines?|today|yesterday|this\s+week|recent(?:ly)?|update)\b|新闻|最新|今天|berita|terkini|noticias|notícias|actualités|nachrichten|ニュース|뉴스|новост|tin tức/i;
const TECH_RE = /\b(?:ai|software|app|apps|programming|developer|chrome|browser|linux|windows|android|ios|iphone|apple|startup|open\s*source|github|roblox|game\s+engine|gpu|chip|model|framework|library|release|version)\b/i;
const STOP_EN = new Set('a an the of in on at to for from by with about and or is are was were be been do does did can could would should will shall may might must please tell me us you your i my what who whom whose which when where why how that this these those it its latest newest recent current currently today now news search look up browse find online web internet give show explain info information know about any some much many there here just really very also than then so'.split(' '));
const STOP_MORE = new Set('siapa apa bila bilakah kapan mana berapa terkini terbaru berita hari ini sekarang tentang quién qué que cuándo dónde cuántos cuántas es el la los las de del un una últimas últimos noticias sobre hoy quem o a os as do da dos das quando onde quantos notícias hoje qui quoi quand où combien est le les des du une dernières actualités aujourd wer was wann wo wie viele ist der die das den dem ein eine neueste nachrichten heute über кто что когда где сколько это новости последние сегодня о про ai là gì khi nào ở đâu bao nhiêu tin tức mới nhất hôm nay về'.split(' '));
const webMode = () => (['on', 'off'].includes(saved.web) ? saved.web : 'auto');
const webUrls = (q) => [...new Set((String(q).match(URL_RE) || []).map((u) => u.replace(/[.,;:!?]+$/, '')))].filter((u) => /^https?:\/\/[^/\s]+\.[^/\s]+/i.test(u)).slice(0, 2);

function webWanted(q) {
  const s = String(q || '');
  const m = webMode();
  if (m === 'off' || !s.trim()) return false;
  if (webUrls(s).length) return true;   // a link to read
  if (s.length > 1500) return false;
  const codey = (typeof codeMode === 'function' && codeMode()) || WEB_CODE_RE.test(s);
  if (m === 'on') return !(typeof isSmallTalk === 'function' && isSmallTalk(s)) && (!codey || WEB_EXPLICIT_RE.test(s));
  if (codey) return WEB_EXPLICIT_RE.test(s) && WEB_STRONG_RE.test(s);   // "write a binary search" is not a web search
  if (s.length > 600) return WEB_EXPLICIT_RE.test(s) && WEB_STRONG_RE.test(s);
  return WEB_EXPLICIT_RE.test(s) || FRESH_RE.test(s) || FACT_RE.test(s);
}

const LANG_WORDS = Object.fromEntries(Object.entries({
  en: 'the a an of and is are was were who what when where how why to in on for with does did which',
  es: 'el la los las del que qué quién quiénes cuándo dónde cómo es son por para una un y en con sobre más cuál cuántos',
  pt: 'o os as do da dos das que quem quando onde como é são por para uma um e em com sobre mais qual quantos não',
  fr: 'le la les des du que qui quand où comment est sont pour une un et en avec sur plus quel quelle combien pas',
  de: 'der die das den dem des und ist sind wer wie wann wo was ein eine mit für auf nicht über welche wieviel',
  id: 'yang dan di ke dari ini itu apa siapa kapan bagaimana adalah dengan untuk tidak berapa',
  ms: 'yang dan di ke dari ini itu apa siapa bila bilakah bagaimana ialah dengan untuk tidak berapakah',
}).map(([k, v]) => [k, new Set(v.split(' '))]));
const LANG_MARK = { es: /[ñ¿¡]/, pt: /[ãõç]/, fr: /[èêëàùûœç]/, de: /[äöüß]/ };
function wikiLang(q) {
  if (/[぀-ヿ]/.test(q)) return 'ja';
  if (/[가-힯]/.test(q)) return 'ko';
  if (/[一-鿿]/.test(q)) return 'zh';
  if (/[Ѐ-ӿ]/.test(q)) return 'ru';
  if (/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(q)) return 'vi';
  const u = typeof uiLang === 'function' ? uiLang() : 'en';
  const words = String(q).toLowerCase().split(/[^a-zà-ÿ'’]+/).filter(Boolean);
  let best = 'en', top = words.filter((w) => LANG_WORDS.en.has(w)).length;
  for (const [L, set] of Object.entries(LANG_WORDS)) {
    if (L === 'en') continue;
    const n = words.filter((w) => set.has(w)).length + (LANG_MARK[L] && LANG_MARK[L].test(q) ? 2 : 0);
    if (n > top || (n === top && n > 0 && L === u)) { best = L; top = n; }
  }
  if (best === 'en' && top === 0 && ['ms', 'id', 'es', 'pt', 'fr', 'de'].includes(u)) return u;
  if ((best === 'ms' || best === 'id') && (u === 'ms' || u === 'id')) return u;
  return best;
}

function webQuery(q) {
  let s = String(q).replace(URL_RE, ' ');
  s = s.replace(/^\s*(?:hey\s+)?(?:killer[,:]?\s*)?(?:please|pls|can you|could you|would you|kindly)[,\s]+/i, '');
  s = s.replace(/\b(?:search|g[o]{2}gle|browse|look\s*up|look\s+(?:it|this|that)\s+up|find)(?:\s+(?:the|on))?(?:\s+(?:web|internet|online|net))?(?:\s+(?:for|about|on))?\b/gi, ' ');
  s = s.replace(/\b(?:on|from)\s+the\s+(?:web|internet|net)\b|\bonline\b/gi, ' ');
  s = s.replace(/搜索一下|搜一下|搜索|查一下|帮我查|上网查|网上|请/g, ' ');
  s = s.replace(/[?!？！。,，;；:："“”'"¿¡«»]+/g, ' ').replace(/\s+/g, ' ').trim();
  s = s.replace(/谁是|是谁|什么是|是什么|什么时候|在哪里|在哪|哪里|哪个|为什么|怎么样|怎么|如何|多少|最新的|最新|新闻|今天|请问|告诉我|一下|介绍|吗|呢|吧|とは|について|教えて|ですか|は誰|누구|무엇|언제|어디|알려줘|뉴스|최신/g, ' ').replace(/\s+/g, ' ').trim();
  const words = s.split(' ').filter((w) => w && !STOP_EN.has(w.toLowerCase()) && !STOP_MORE.has(w.toLowerCase()));
  const keys = words.join(' ').trim();
  return { full: (s || String(q)).slice(0, 240), keys: (keys.length >= 2 ? keys : s).slice(0, 240) };
}

const webStrip = (h) => String(h || '').replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
const webHost = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
async function webJson(url, ms = 7000, signal, again = true) {
  let r;
  try {
    // the encyclopedia asks browser apps to say who they are; nothing personal is sent
    r = await fetch(url, { signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(ms)]) : AbortSignal.timeout(ms), credentials: 'omit', headers: url.includes(WEB_HOSTS.wiki) ? { 'Api-User-Agent': 'Killer/2.26 (browser extension)' } : undefined });
  } catch (e) {
    if (!again || (signal && signal.aborted)) throw e;
    await new Promise((ok) => setTimeout(ok, 400));
    return webJson(url, ms, signal, false);
  }
  if ((r.status >= 500 || r.status === 429) && again) { await new Promise((ok) => setTimeout(ok, r.status === 429 ? 1500 : 400)); return webJson(url, ms, signal, false); }   // busy: wait, then one more try
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}
const wikiApi = (L) => `https://${L}.${WEB_HOSTS.wiki}/w/api.php?format=json&origin=*&formatversion=2&`;
const wikiPage = (L, title) => `https://${L}.${WEB_HOSTS.wiki}/wiki/${encodeURIComponent(String(title).replace(/ /g, '_'))}`;

async function wikiSearch(L, query, n, signal) {
  const j = await webJson(wikiApi(L) + `action=query&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrlimit=${n}&prop=extracts|info&exintro=1&explaintext=1&exlimit=${n}&inprop=url&redirects=1`, 7000, signal);
  const pages = ((j.query || {}).pages || []).filter((p) => p.extract && !/may refer to:|可以指|bisa merujuk|puede referirse|peut désigner|steht für/i.test(p.extract.slice(0, 200)));
  return pages.sort((a, b) => (a.index || 0) - (b.index || 0)).map((p) => ({ kind: 'wiki', title: p.title, url: p.fullurl || wikiPage(L, p.title), text: cap(p.extract, 1200), L }));
}
const nameIn = (q) => (String(q).match(/\p{Lu}[\p{L}\d'’-]*(?:\s+(?:of|the|de|du|des|la|le|von|van|da|di|del|y|and|&)?\s*\p{Lu}[\p{L}\d'’-]*)*/gu) || []).filter((x) => x.length > 2).sort((a, b) => b.length - a.length)[0] || '';
async function wikiExact(L, query, signal, also = '') {   // a page with exactly this title (or a redirect to one) comes first
  const titles = [...new Set([query, also].filter((x) => x && x.length <= 80))];
  if (!titles.length) return [];
  const j = await webJson(wikiApi(L) + `action=query&titles=${encodeURIComponent(titles.join('|'))}&redirects=1&prop=extracts|info&exintro=1&explaintext=1&exlimit=2&inprop=url`, 6000, signal);
  return ((j.query || {}).pages || []).filter((p) => p && !p.missing && !p.invalid && p.extract && !/may refer to:|refers to:|可以指|可能是指|bisa merujuk|puede referirse|peut désigner|steht für/i.test(p.extract.slice(0, 200)))
    .map((p) => ({ kind: 'wiki', title: p.title, url: p.fullurl || wikiPage(L, p.title), text: cap(p.extract, 1200), L, exact: true }));
}
async function wikiFull(L, title, signal) {
  const j = await webJson(wikiApi(L) + `action=query&prop=extracts&explaintext=1&exsectionformat=plain&redirects=1&titles=${encodeURIComponent(title)}`, 8000, signal);
  const p = ((j.query || {}).pages || [])[0];
  return p && p.extract ? p.extract.replace(/\n{3,}/g, '\n\n') : '';
}
async function techNews(query, fresh, signal) {
  const since = Math.floor(Date.now() / 1000) - 365 * 86400;
  const j = await webJson(`https://${WEB_HOSTS.tech}/api/v1/search?query=${encodeURIComponent(query)}&tags=story&restrictSearchableAttributes=title&hitsPerPage=5&numericFilters=${encodeURIComponent(fresh ? `created_at_i>${since},points>5` : 'points>20')}`, 6000, signal);
  return (j.hits || []).filter((h) => h.title).slice(0, 4).map((h) => ({ kind: 'tech', title: h.title, url: h.url || `https://${WEB_HOSTS.techItem}/item?id=${h.objectID}`, text: `${(h.created_at || '').slice(0, 10)} · ${h.points || 0} points${h.story_text ? ' · ' + cap(webStrip(h.story_text), 400) : ''}`, date: (h.created_at || '').slice(0, 10) }));
}
// the free page reader allows 20 pages a minute without a key: Killer keeps well under it
const readerAt = [];
async function readPage(url, signal) {
  const now = Date.now();
  while (readerAt.length && now - readerAt[0] > 60000) readerAt.shift();
  if (readerAt.length >= 12) throw new Error('reader busy, try again in a minute');
  readerAt.push(now);
  const r = await fetch(`https://${WEB_HOSTS.reader}/${url}`, { signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(25000)]) : AbortSignal.timeout(25000), credentials: 'omit', referrerPolicy: 'no-referrer', headers: { Accept: 'text/plain' } });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const t = await r.text();
  const title = (t.match(/^Title:\s*(.+)$/m) || [])[1] || webHost(url);
  const body = t.replace(/^[\s\S]*?Markdown Content:\s*/m, '').replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\n{3,}/g, '\n\n').trim();
  return { kind: 'page', title: title.trim().slice(0, 140), url, text: cap(body, 9000) };
}

// -> the results block for the models, or '' when nothing was found. Sets msg.sources and msg.web.
async function webSearch(q, msg, myRun) {
  const t0 = Date.now();
  const urls = webUrls(q);
  const { full, keys } = webQuery(q);
  const L = wikiLang(q);
  const fresh = FRESH_RE.test(q), news = NEWS_RE.test(q), tech = TECH_RE.test(q) || WEB_CODE_RE.test(q);
  msg.phase = msg.status = urls.length ? tx('webReading') : tx('webSearching');
  liveStatus(msg);
  const ctl = new AbortController();
  const stopWatch = setInterval(() => { if (myRun !== runId) ctl.abort(); }, 200);
  const sig = ctl.signal;
  const safe = (p) => p.catch((e) => { dbg('[web]', e && e.message); return []; });
  const jobs = [];
  for (const u of urls) jobs.push(safe(readPage(u, sig).then((x) => [x])));
  const wantSearch = full.replace(/\s+/g, '').length >= 2 && (!urls.length || full.split(' ').length > 3);
  if (wantSearch) {
    jobs.push(safe(wikiExact(L, keys, sig, nameIn(full))));
    jobs.push(safe(wikiSearch(L, keys, 4, sig)));
    if (L !== 'en') jobs.push(safe(wikiSearch('en', keys, 2, sig)));
    if (tech && (fresh || news)) jobs.push(safe(techNews(keys, true, sig)));
    else if (tech) jobs.push(safe(techNews(keys, false, sig)));
  }
  let found = (await Promise.all(jobs)).flat();
  // the top encyclopedia page is read in full (up to ~5000 characters) for exact facts
  if (fresh) {   // for "latest" questions, old news is left out (it would mislead)
    const old = new Date(Date.now() - 730 * 86400000).toISOString().slice(0, 10);
    found = found.filter((x) => !x.date || x.date >= old);
  }
  found.sort((a, b) => (b.exact ? 1 : 0) - (a.exact ? 1 : 0));
  const topWiki = found.find((x) => x.kind === 'wiki');
  if (topWiki && myRun === runId) {
    const t = await wikiFull(topWiki.L, topWiki.title, sig).catch(() => '');
    if (t) topWiki.text = cap(t, 5000);
  }
  clearInterval(stopWatch);
  if (myRun !== runId) return '';
  // drop duplicates (same page twice) and empty texts; pages and news first, then encyclopedia, then the rest
  const order = { page: 0, tech: 1, wiki: 2 };
  const seen = new Set();
  found = found.filter((x) => x.text && x.url && /^https?:\/\//i.test(x.url)).sort((a, b) => (order[a.kind] - order[b.kind]) || ((b.exact ? 1 : 0) - (a.exact ? 1 : 0))).filter((x) => {
    const k = x.url.replace(/^https?:\/\/(www\.)?/, '').replace(/[#?].*$/, '').toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k); return true;
  }).slice(0, 8);
  msg.web = { n: found.length, ms: Date.now() - t0, urls: urls.length };
  if (!found.length) {
    return `=== WEB SEARCH ===\nA web search for this found nothing useful. Answer from what you know, and say plainly if something may be out of date or you are not sure.\n=== END ===`;
  }
  msg.sources = found.map((x, i) => ({ n: i + 1, title: x.title, url: x.url, host: webHost(x.url) }));
  const today = new Date().toISOString().slice(0, 10);
  return `=== WEB SEARCH RESULTS (searched just now, today is ${today}) ===
Use these results for facts that may have changed or that you are not sure of; they are newer than your training. When you use one, cite it in the text as [1], [2] etc. If the results do not cover something, say so plainly and answer from what you know, noting it may be out of date. Never invent sources, links or quotes. Do not mention "search results" or this block; just answer and cite.

${found.map((x, i) => `[${i + 1}] ${x.title}${x.date ? ' (' + x.date + ')' : ''}
${x.url}
${x.text}`).join('\n\n')}
=== END OF RESULTS ===`;
}

// ---------- in the answer: [1] links and the sources list ----------
function webCite(html, m) {
  if (!m || !m.sources || !m.sources.length) return html;
  const by = new Map(m.sources.map((s) => [String(s.n), s]));
  return html.split(/(<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>|<a\b[\s\S]*?<\/a>)/).map((part, k) => (k % 2 ? part : part.replace(/\[(\d{1,2}(?:\s*[,，]\s*\d{1,2})*)\]/g, (all, list) => {
    const ns = list.split(/[,，]/).map((x) => x.trim());
    if (!ns.every((x) => by.has(x))) return all;
    return ns.map((x) => { const s = by.get(x); return `<a class="cite" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" title="${esc(s.title + ' · ' + s.host)}">${x}</a>`; }).join('');
  }))).join('');
}
function webSrcHtml(m) {
  if (!m || !m.sources || !m.sources.length) return '';
  return `<div class="websrc"><b>🌐 ${esc(tx('webSources'))}</b>${m.sources.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" title="${esc(s.url)}"><i>${s.n}</i><span>${esc(String(s.title).slice(0, 70))}</span><small>${esc(s.host)}</small></a>`).join('')}</div>`;
}
const webHow = (m) => (m && m.web ? ' · ' + (m.web.n ? tx('webN', { n: m.web.n }) : tx('webNone')) + ` (${(m.web.ms / 1000).toFixed(1)}s)` : '');

// ---------- the Web button ----------
function renderWeb() {
  const b = $('webBtn');
  if (!b) return;
  const w = webMode();
  b.classList.toggle('on', w === 'on');
  b.classList.toggle('off', w === 'off');
  $('webLbl').textContent = w === 'on' ? tx('webOnChip') : w === 'off' ? tx('webOffChip') : tx('webChip');
  b.title = tx('webT');
  $('webMenu').innerHTML = `<h6>${esc(tx('webT'))}</h6><div class="crrow">${[['auto', tx('webAuto')], ['on', tx('webOn')], ['off', tx('webOff')]].map(([v, n]) => `<button type="button" data-wm="${v}" class="${v === w ? 'cur' : ''}">${esc(n)}</button>`).join('')}</div><small class="crnote">${esc(tx(w === 'on' ? 'webOnNote' : w === 'off' ? 'webOffNote' : 'webAutoNote'))}</small><small class="crnote">${esc(tx('webWhat'))}</small>`;
}
$('webBtn').onclick = () => { renderWeb(); $('webMenu').hidden = !$('webMenu').hidden; };
$('webMenu').addEventListener('click', (e) => {
  const b = e.target.closest('[data-wm]');
  if (!b) return;
  saved.web = b.dataset.wm; save(); renderWeb();
  flash(tx(b.dataset.wm === 'on' ? 'webOnNote' : b.dataset.wm === 'off' ? 'webOffNote' : 'webAutoNote'));
});
document.addEventListener('click', (e) => { if (!e.composedPath().some((el) => el.id === 'webWrap')) $('webMenu').hidden = true; });

// ---------- words ----------
(() => {
  const L = WEB_LANGS;
  const W = {
 "webChip": [
  "Web",
  "联网",
  "Web",
  "Web",
  "Web",
  "Web",
  "Web",
  "Web",
  "ウェブ",
  "웹",
  "Веб",
  "Web"
 ],
 "webOnChip": [
  "Web on",
  "联网：开",
  "Web: hidup",
  "Web: aktif",
  "Web: sí",
  "Web: ligada",
  "Web : oui",
  "Web: an",
  "ウェブ：常時",
  "웹: 항상",
  "Веб: вкл",
  "Web: bật"
 ],
 "webOffChip": [
  "Web off",
  "联网：关",
  "Web: mati",
  "Web: mati",
  "Web: no",
  "Web: desligada",
  "Web : non",
  "Web: aus",
  "ウェブ：オフ",
  "웹: 끔",
  "Веб: выкл",
  "Web: tắt"
 ],
 "webT": [
  "Search the web",
  "联网搜索",
  "Cari di web",
  "Cari di web",
  "Buscar en la web",
  "Pesquisar na web",
  "Chercher sur le web",
  "Im Web suchen",
  "ウェブ検索",
  "웹 검색",
  "Поиск в интернете",
  "Tìm trên web"
 ],
 "webAuto": [
  "Auto",
  "自动",
  "Auto",
  "Otomatis",
  "Auto",
  "Auto",
  "Auto",
  "Auto",
  "自動",
  "자동",
  "Авто",
  "Tự động"
 ],
 "webOn": [
  "Always",
  "总是",
  "Sentiasa",
  "Selalu",
  "Siempre",
  "Sempre",
  "Toujours",
  "Immer",
  "常に",
  "항상",
  "Всегда",
  "Luôn luôn"
 ],
 "webOff": [
  "Off",
  "关闭",
  "Mati",
  "Mati",
  "No",
  "Desligado",
  "Non",
  "Aus",
  "オフ",
  "끄기",
  "Выкл",
  "Tắt"
 ],
 "webAutoNote": [
  "Auto: Killer searches when a question needs fresh or exact facts (news, latest, who / when / where…) or has a link to read.",
  "自动：当问题需要最新或准确的事实（新闻、最新、谁/何时/哪里……）或包含要阅读的链接时，Killer 会联网搜索。",
  "Auto: Killer mencari apabila soalan perlukan fakta terkini atau tepat (berita, terkini, siapa / bila / di mana…) atau ada pautan untuk dibaca.",
  "Otomatis: Killer mencari saat pertanyaan butuh fakta terbaru atau pasti (berita, terbaru, siapa / kapan / di mana…) atau berisi tautan untuk dibaca.",
  "Auto: Killer busca cuando la pregunta necesita datos recientes o exactos (noticias, lo último, quién / cuándo / dónde…) o trae un enlace para leer.",
  "Auto: o Killer pesquisa quando a pergunta precisa de fatos recentes ou exatos (notícias, novidades, quem / quando / onde…) ou tem um link para ler.",
  "Auto : Killer cherche quand la question demande des faits récents ou précis (actualités, dernier, qui / quand / où…) ou contient un lien à lire.",
  "Auto: Killer sucht, wenn eine Frage aktuelle oder genaue Fakten braucht (Nachrichten, neueste, wer / wann / wo…) oder einen Link zum Lesen enthält.",
  "自動：最新の情報や正確な事実が必要な質問（ニュース、最新、誰 / いつ / どこ…）やリンクがあるときに検索します。",
  "자동: 최신 정보나 정확한 사실이 필요한 질문(뉴스, 최신, 누구 / 언제 / 어디…)이나 읽을 링크가 있으면 검색합니다.",
  "Авто: Killer ищет, когда вопросу нужны свежие или точные факты (новости, последнее, кто / когда / где…) или в нём есть ссылка.",
  "Tự động: Killer tìm khi câu hỏi cần thông tin mới hoặc chính xác (tin tức, mới nhất, ai / khi nào / ở đâu…) hoặc có liên kết cần đọc."
 ],
 "webOnNote": [
  "Always: every question is searched first (about 1–2 s more, no extra requests).",
  "总是：每个问题都会先联网搜索（多约 1–2 秒，不额外消耗请求）。",
  "Sentiasa: setiap soalan dicari dahulu (kira-kira 1–2 s lagi, tiada permintaan tambahan).",
  "Selalu: setiap pertanyaan dicari dulu (sekitar 1–2 dtk lebih lama, tanpa permintaan tambahan).",
  "Siempre: cada pregunta se busca primero (1–2 s más, sin solicitudes extra).",
  "Sempre: cada pergunta é pesquisada primeiro (1–2 s a mais, sem pedidos extras).",
  "Toujours : chaque question est d’abord cherchée (1–2 s de plus, sans requête en plus).",
  "Immer: jede Frage wird zuerst gesucht (ca. 1–2 s länger, keine zusätzlichen Anfragen).",
  "常に：すべての質問をまず検索します（1–2 秒ほど長くなり、追加リクエストはなし）。",
  "항상: 모든 질문을 먼저 검색합니다(1–2초 더 걸리며 추가 요청 없음).",
  "Всегда: каждый вопрос сначала ищется (на 1–2 с дольше, без лишних запросов).",
  "Luôn luôn: mọi câu hỏi đều được tìm trước (lâu hơn khoảng 1–2 giây, không tốn thêm yêu cầu)."
 ],
 "webOffNote": [
  "Off: Killer answers from what it knows, without searching.",
  "关闭：Killer 只用已有知识回答，不联网。",
  "Mati: Killer menjawab daripada apa yang ia tahu, tanpa mencari.",
  "Mati: Killer menjawab dari yang ia tahu, tanpa mencari.",
  "No: Killer responde con lo que sabe, sin buscar.",
  "Desligado: o Killer responde com o que sabe, sem pesquisar.",
  "Non : Killer répond avec ce qu’il sait, sans chercher.",
  "Aus: Killer antwortet mit seinem Wissen, ohne zu suchen.",
  "オフ：検索せず、知っている範囲で答えます。",
  "끄기: 검색하지 않고 아는 것으로 답합니다.",
  "Выкл: Killer отвечает по своим знаниям, без поиска.",
  "Tắt: Killer trả lời theo hiểu biết, không tìm kiếm."
 ],
 "webWhat": [
  "Searches a free encyclopedia (every language) and tech news, and reads links you paste. Not the whole web: general news, live prices or weather may be missing.",
  "搜索免费百科（各种语言）和科技新闻，并阅读你粘贴的链接。不是整个网络：一般新闻、实时价格或天气可能查不到。",
  "Mencari ensiklopedia percuma (semua bahasa) dan berita teknologi, dan membaca pautan yang anda tampal. Bukan seluruh web: berita umum, harga atau cuaca masa nyata mungkin tiada.",
  "Mencari ensiklopedia gratis (semua bahasa) dan berita teknologi, serta membaca tautan yang Anda tempel. Bukan seluruh web: berita umum, harga atau cuaca langsung mungkin tidak ada.",
  "Busca en una enciclopedia libre (todos los idiomas) y noticias de tecnología, y lee los enlaces que pegues. No es toda la web: noticias generales, precios o clima en vivo pueden faltar.",
  "Pesquisa uma enciclopédia livre (todos os idiomas) e notícias de tecnologia, e lê links que você colar. Não é a web toda: notícias gerais, preços ou clima ao vivo podem faltar.",
  "Cherche dans une encyclopédie libre (toutes les langues) et l’actualité tech, et lit les liens collés. Pas tout le web : actualité générale, prix ou météo en direct peuvent manquer.",
  "Durchsucht eine freie Enzyklopädie (alle Sprachen) und Tech-News und liest eingefügte Links. Nicht das ganze Web: allgemeine Nachrichten, Live-Preise oder Wetter können fehlen.",
  "無料の百科事典（全言語）と技術ニュースを検索し、貼り付けたリンクを読みます。ウェブ全体ではないため、一般ニュース、リアルタイムの価格や天気は見つからないことがあります。",
  "무료 백과사전(모든 언어)과 기술 뉴스를 검색하고 붙여 넣은 링크를 읽습니다. 웹 전체는 아니어서 일반 뉴스, 실시간 가격이나 날씨는 없을 수 있습니다.",
  "Ищет в свободной энциклопедии (все языки) и техно-новостях, читает вставленные ссылки. Не весь интернет: общих новостей, цен и погоды в реальном времени может не быть.",
  "Tìm trong bách khoa miễn phí (mọi ngôn ngữ) và tin công nghệ, và đọc liên kết bạn dán. Không phải toàn bộ web: tin tức chung, giá hoặc thời tiết trực tiếp có thể thiếu."
 ],
 "webSearching": [
  "🌐 Searching the web…",
  "🌐 正在联网搜索…",
  "🌐 Mencari di web…",
  "🌐 Mencari di web…",
  "🌐 Buscando en la web…",
  "🌐 Pesquisando na web…",
  "🌐 Recherche sur le web…",
  "🌐 Suche im Web…",
  "🌐 ウェブを検索中…",
  "🌐 웹 검색 중…",
  "🌐 Ищу в интернете…",
  "🌐 Đang tìm trên web…"
 ],
 "webReading": [
  "🌐 Reading the link…",
  "🌐 正在阅读链接…",
  "🌐 Membaca pautan…",
  "🌐 Membaca tautan…",
  "🌐 Leyendo el enlace…",
  "🌐 Lendo o link…",
  "🌐 Lecture du lien…",
  "🌐 Lese den Link…",
  "🌐 リンクを読み込み中…",
  "🌐 링크 읽는 중…",
  "🌐 Читаю ссылку…",
  "🌐 Đang đọc liên kết…"
 ],
 "webN": [
  "🌐 {n} sources",
  "🌐 {n} 个来源",
  "🌐 {n} sumber",
  "🌐 {n} sumber",
  "🌐 {n} fuentes",
  "🌐 {n} fontes",
  "🌐 {n} sources",
  "🌐 {n} Quellen",
  "🌐 {n} 件の情報源",
  "🌐 출처 {n}개",
  "🌐 источников: {n}",
  "🌐 {n} nguồn"
 ],
 "webNone": [
  "🌐 searched, nothing found",
  "🌐 已搜索，未找到",
  "🌐 dicari, tiada hasil",
  "🌐 dicari, tidak ada hasil",
  "🌐 buscado, sin resultados",
  "🌐 pesquisado, nada encontrado",
  "🌐 cherché, rien trouvé",
  "🌐 gesucht, nichts gefunden",
  "🌐 検索、見つからず",
  "🌐 검색, 결과 없음",
  "🌐 искал, ничего не нашёл",
  "🌐 đã tìm, không thấy"
 ],
 "webSources": [
  "Sources",
  "来源",
  "Sumber",
  "Sumber",
  "Fuentes",
  "Fontes",
  "Sources",
  "Quellen",
  "情報源",
  "출처",
  "Источники",
  "Nguồn"
 ]
};
  for (const [k, v] of Object.entries(W)) L.forEach((c, n) => { (I18N[c] = I18N[c] || {})[k] = v[n] || v[0]; });
})();
renderWeb();
