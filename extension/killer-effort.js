// Killer: thinking-time picker (2.27). Its own button next to the level: a menu with each choice's name,
// what it does and a check mark. Choices are saved per level, as before (setEffort).
const EFF_BARS = { low: 1, medium: 2, high: 3, xhigh: 4, max: 5 };
const effBars = (e) => `<span class="ebars" aria-hidden="true">${[1, 2, 3, 4, 5].map((n) => `<i class="${n <= EFF_BARS[e] ? 'f' : ''}"></i>`).join('')}</span>`;

function renderEffort() {
  const b = $('effBtn');
  if (!b) return;
  const cur = curEffort(), L = level();
  b.className = `codechip effpill soloonly eff-${cur}`;
  b.innerHTML = `${effBars(cur)}<span id="effLbl">${esc(effName(cur))}</span><span class="cdcaret">▾</span>`;
  b.title = `${tx('thinkTime')}: ${effName(cur)}`;
  b.setAttribute('aria-label', b.title);
  $('effMenu').innerHTML = `<h6>${esc(tx('thinkTime'))} · ${esc(L.short)}</h6>`
    + EFFORT_ORDER.map((e) => `<button type="button" role="menuitemradio" aria-checked="${e === cur}" class="effopt eff-${e}${e === cur ? ' cur' : ''}" data-effpick="${e}">${effBars(e)}<span class="et"><b>${esc(effName(e))}</b><small>${esc(tx('effmenu_' + e))}</small></span><span class="ck">${e === cur ? '✓' : ''}</span></button>`).join('')
    + `<small class="crnote">${esc(tx('effMenuNote', { level: L.short }))}</small>`;
}
function openEffort(show) {
  const m = $('effMenu');
  m.hidden = show === undefined ? !m.hidden : !show;
  $('effBtn').setAttribute('aria-expanded', String(!m.hidden));
  if (!m.hidden) { renderEffort(); (m.querySelector('.effopt.cur') || m.querySelector('.effopt')).focus(); }
}
$('effBtn').onclick = (e) => { e.stopPropagation(); openEffort(); };
$('effMenu').addEventListener('click', (e) => {
  const b = e.target.closest('[data-effpick]');
  if (!b) return;
  e.stopPropagation();
  setEffort(b.dataset.effpick);
  openEffort(false);
  $('q').focus();
});
$('effMenu').addEventListener('keydown', (e) => {
  const opts = [...$('effMenu').querySelectorAll('.effopt')], i = opts.indexOf(document.activeElement);
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); opts[(i + (e.key === 'ArrowDown' ? 1 : opts.length - 1)) % opts.length].focus(); }
  else if (e.key === 'Escape') { e.preventDefault(); openEffort(false); $('effBtn').focus(); }
});
document.addEventListener('click', (e) => { if (!e.composedPath().some((el) => el.id === 'effWrap')) { $('effMenu').hidden = true; $('effBtn').setAttribute('aria-expanded', 'false'); } });

// ---------- words ----------
(() => {
  const L = ['en', 'zh', 'ms', 'id', 'es', 'pt', 'fr', 'de', 'ja', 'ko', 'ru', 'vi'];
  const W = {
    eff_low: ['Light', '轻度', 'Ringan', 'Ringan', 'Ligero', 'Leve', 'Léger', 'Leicht', '軽め', '가볍게', 'Лёгкое', 'Nhẹ'],
    eff_medium: ['Standard', '标准', 'Standard', 'Standar', 'Estándar', 'Padrão', 'Standard', 'Standard', '標準', '표준', 'Обычное', 'Tiêu chuẩn'],
    eff_high: ['Extended', '深入', 'Lanjutan', 'Diperluas', 'Extendido', 'Estendido', 'Étendu', 'Erweitert', '長め', '확장', 'Расширенное', 'Mở rộng'],
    eff_xhigh: ['Heavy', '重度', 'Berat', 'Berat', 'Intenso', 'Intenso', 'Intense', 'Intensiv', '重め', '집중', 'Глубокое', 'Chuyên sâu'],
    eff_max: ['Max', '极限', 'Maks', 'Maks', 'Máx.', 'Máx.', 'Max', 'Max', '最大', '최대', 'Максимум', 'Tối đa'],
    effort: ['Thinking', '思考', 'Berfikir', 'Berpikir', 'Razonamiento', 'Raciocínio', 'Réflexion', 'Denken', '思考', '생각', 'Мышление', 'Suy nghĩ'],
    effortLevel: ['Thinking time', '思考时间', 'Masa berfikir', 'Waktu berpikir', 'Tiempo de razonamiento', 'Tempo de raciocínio', 'Temps de réflexion', 'Denkzeit', '思考時間', '생각 시간', 'Время на размышление', 'Thời gian suy nghĩ'],
    thinkTime: ['Thinking time', '思考时间', 'Masa berfikir', 'Waktu berpikir', 'Tiempo de razonamiento', 'Tempo de raciocínio', 'Temps de réflexion', 'Denkzeit', '思考時間', '생각 시간', 'Время на размышление', 'Thời gian suy nghĩ'],
    effortWord: ['{eff} thinking', '{eff}思考', 'Berfikir {eff}', 'Berpikir {eff}', 'Razonamiento {eff}', 'Raciocínio {eff}', 'Réflexion {eff}', 'Denken: {eff}', '思考：{eff}', '생각: {eff}', 'Мышление: {eff}', 'Suy nghĩ {eff}'],
    effmenu_low: ['Fastest. Quick answers with little thinking.', '最快。几乎不思考，快速回答。', 'Paling pantas. Jawapan cepat, sedikit berfikir.', 'Paling cepat. Jawaban kilat, sedikit berpikir.', 'Lo más rápido. Respuestas rápidas, poco razonamiento.', 'O mais rápido. Respostas rápidas, pouco raciocínio.', 'Le plus rapide. Réponses rapides, peu de réflexion.', 'Am schnellsten. Schnelle Antworten, wenig Denken.', '最速。ほとんど考えずにすぐ答えます。', '가장 빠름. 거의 생각하지 않고 바로 답합니다.', 'Быстрее всего. Короткие ответы почти без размышлений.', 'Nhanh nhất. Trả lời nhanh, ít suy nghĩ.'],
    effmenu_medium: ['Balanced. The models think as much as they normally do.', '均衡。模型按平常的程度思考。', 'Seimbang. Model berfikir seperti biasa.', 'Seimbang. Model berpikir seperti biasa.', 'Equilibrado. Los modelos piensan lo normal.', 'Equilibrado. Os modelos pensam o normal.', 'Équilibré. Les modèles réfléchissent normalement.', 'Ausgewogen. Die Modelle denken so viel wie üblich.', 'バランス型。普段どおりに考えます。', '균형. 평소만큼 생각합니다.', 'Сбалансированно. Модели думают как обычно.', 'Cân bằng. Mô hình suy nghĩ như bình thường.'],
    effmenu_high: ['Thinks longer and checks its work.', '思考更久，并检查自己的答案。', 'Berfikir lebih lama dan menyemak kerjanya.', 'Berpikir lebih lama dan memeriksa hasilnya.', 'Piensa más y revisa su trabajo.', 'Pensa mais e confere o trabalho.', 'Réfléchit plus longtemps et vérifie son travail.', 'Denkt länger nach und prüft seine Arbeit.', 'より長く考え、答えを確認します。', '더 오래 생각하고 답을 검토합니다.', 'Думает дольше и проверяет себя.', 'Suy nghĩ lâu hơn và tự kiểm tra.'],
    effmenu_xhigh: ['Deepest thinking, and a second model double-checks. Slower.', '最深入的思考，并由第二个模型复查。较慢。', 'Pemikiran paling mendalam, dan model kedua menyemak semula. Lebih perlahan.', 'Berpikir paling dalam, dan model kedua memeriksa ulang. Lebih lambat.', 'Razonamiento más profundo y un segundo modelo lo revisa. Más lento.', 'Raciocínio mais profundo e um segundo modelo revisa. Mais lento.', 'Réflexion la plus profonde, revérifiée par un second modèle. Plus lent.', 'Tiefstes Denken, ein zweites Modell prüft nach. Langsamer.', '最も深く考え、別のモデルが再確認します。遅め。', '가장 깊이 생각하고 두 번째 모델이 다시 확인합니다. 느림.', 'Самое глубокое мышление, вторая модель перепроверяет. Медленнее.', 'Suy nghĩ sâu nhất, mô hình thứ hai kiểm tra lại. Chậm hơn.'],
    effmenu_max: ['Everything: every free model, answers compared, checked twice. Slowest, best.', '全力：所有免费模型、比较答案、检查两次。最慢，最好。', 'Semua: setiap model percuma, jawapan dibanding, disemak dua kali. Paling perlahan, terbaik.', 'Semuanya: setiap model gratis, jawaban dibandingkan, diperiksa dua kali. Paling lambat, terbaik.', 'Todo: todos los modelos gratis, respuestas comparadas, revisado dos veces. Lo más lento y lo mejor.', 'Tudo: todos os modelos grátis, respostas comparadas, verificado duas vezes. Mais lento e melhor.', 'Tout : tous les modèles gratuits, réponses comparées, vérifié deux fois. Le plus lent, le meilleur.', 'Alles: jedes Gratismodell, Antworten verglichen, zweimal geprüft. Am langsamsten, am besten.', '全部：すべての無料モデル、答えを比較、2 回チェック。最も遅く、最高。', '전부: 모든 무료 모델, 답 비교, 두 번 검사. 가장 느리고 가장 좋음.', 'Всё сразу: все бесплатные модели, сравнение ответов, двойная проверка. Медленнее всего, лучше всего.', 'Tất cả: mọi mô hình miễn phí, so sánh câu trả lời, kiểm tra hai lần. Chậm nhất, tốt nhất.'],
    effMenuNote: ['Saved for {level}. Longer thinking is slower and uses more of the free hourly limit.', '已为 {level} 保存。思考越久越慢，也会用掉更多每小时免费额度。', 'Disimpan untuk {level}. Berfikir lebih lama lebih perlahan dan guna lebih banyak had percuma sejam.', 'Disimpan untuk {level}. Berpikir lebih lama lebih lambat dan memakai lebih banyak batas gratis per jam.', 'Guardado para {level}. Pensar más es más lento y usa más del límite gratis por hora.', 'Salvo para {level}. Pensar mais é mais lento e usa mais do limite grátis por hora.', 'Enregistré pour {level}. Réfléchir plus longtemps est plus lent et utilise plus de la limite gratuite horaire.', 'Für {level} gespeichert. Längeres Denken ist langsamer und nutzt mehr vom stündlichen Gratislimit.', '{level} 用に保存。長く考えるほど遅くなり、1 時間の無料枠も多く使います。', '{level}에 저장됨. 오래 생각할수록 느리고 시간당 무료 한도를 더 씁니다.', 'Сохранено для {level}. Чем дольше думает, тем медленнее и тем больше расходует часовой лимит.', 'Đã lưu cho {level}. Suy nghĩ lâu hơn sẽ chậm hơn và dùng nhiều giới hạn miễn phí mỗi giờ hơn.'],
  };
  for (const [k, v] of Object.entries(W)) L.forEach((c, n) => { (I18N[c] = I18N[c] || {})[k] = v[n]; });
})();
if (typeof applyLang === 'function') applyLang();
renderEffort();
