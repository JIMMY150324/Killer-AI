'use strict';
// ---------- 2.44 Frank mode: straight answers for a capable adult, no lectures (Settings > Frank mode, or the chip by the box) ----------
// It only changes how Killer asks: the free models keep their own limits, and harmful parts are still declined in one sentence.
const frankOn = () => !!prefs().frank;
function renderFrank() {
  const sw = $('frankOn'); if (sw) sw.checked = frankOn();
  const b = $('frankBtn'); if (b) { b.hidden = !frankOn(); b.querySelector('span').textContent = tx('frankChip'); b.title = tx('frankOffT'); }
  const lab = sw && sw.closest('label'); if (lab) lab.title = tx('frankNote');
}
function setFrank(v) { setPref('frank', !!v); renderFrank(); flash(v ? tx('frankOnMsg') : tx('frankOffMsg')); }
(() => {
  const before = $('openSettings');
  if (before && !$('frankOn')) {
    const lab = document.createElement('label');
    lab.className = 'opt';
    lab.innerHTML = '<span><span data-i18n="frankOpt">Frank mode</span> 🗣</span> <input type="checkbox" class="switch" id="frankOn">';
    before.before(lab);
    $('frankOn').addEventListener('change', (e) => setFrank(e.target.checked));
  }
  const wrap = $('crWrap');
  if (wrap && !$('frankBtn')) {
    const b = document.createElement('button');
    b.type = 'button'; b.id = 'frankBtn'; b.className = 'codechip on soloonly frankchip'; b.hidden = true;
    b.innerHTML = '🗣 <span>Frank</span> <b aria-hidden="true">×</b>';
    wrap.after(b);
    b.addEventListener('click', () => setFrank(false));
  }
  const st = document.createElement('style');
  st.textContent = '.frankchip[hidden]{display:none}.frankchip b{opacity:.6;font-weight:400;margin-left:2px}.frankchip:hover b{opacity:1}';
  document.head.append(st);
  if (typeof applyLang === 'function') { const al = applyLang; applyLang = function (...a) { const r = al.apply(this, a); renderFrank(); return r; }; }
})();
(() => {   // words
  const L = ['en', 'zh', 'ms', 'id', 'es', 'pt', 'fr', 'de', 'ja', 'ko', 'ru', 'vi'];
  const W = {
    frankOpt: ['Frank mode', '直言模式', 'Mod terus terang', 'Mode blak-blakan', 'Modo franco', 'Modo franco', 'Mode franc', 'Klartext-Modus', '率直モード', '솔직 모드', 'Откровенный режим', 'Chế độ thẳng thắn'],
    frankChip: ['Frank', '直言', 'Terus terang', 'Blak-blakan', 'Franco', 'Franco', 'Franc', 'Klartext', '率直', '솔직', 'Откровенно', 'Thẳng thắn'],
    frankNote: ['Straight, complete answers on any normal topic (health, law, money, mature or dark subjects) with no lectures or disclaimers. Anything that would help hurt people is still declined.', '对任何正常话题（健康、法律、金钱、成人或黑暗题材）给出直接、完整的回答，不说教、不加免责声明。会伤害他人的内容仍会被拒绝。', 'Jawapan terus dan lengkap untuk apa-apa topik biasa (kesihatan, undang-undang, wang, topik dewasa atau gelap) tanpa ceramah atau penafian. Apa-apa yang membantu mencederakan orang tetap ditolak.', 'Jawaban langsung dan lengkap untuk topik apa pun yang wajar (kesehatan, hukum, uang, topik dewasa atau gelap) tanpa ceramah atau penafian. Apa pun yang membantu menyakiti orang tetap ditolak.', 'Respuestas directas y completas sobre cualquier tema normal (salud, leyes, dinero, temas adultos u oscuros) sin sermones ni advertencias. Lo que ayude a dañar a personas se sigue rechazando.', 'Respostas diretas e completas sobre qualquer tema normal (saúde, leis, dinheiro, temas adultos ou sombrios) sem sermões nem avisos. O que ajudar a ferir pessoas continua recusado.', 'Des réponses directes et complètes sur tout sujet normal (santé, droit, argent, sujets adultes ou sombres), sans sermons ni avertissements. Ce qui aiderait à nuire à quelqu’un reste refusé.', 'Direkte, vollständige Antworten zu jedem normalen Thema (Gesundheit, Recht, Geld, Themen für Erwachsene oder dunkle Themen) ohne Belehrungen oder Warnhinweise. Was helfen würde, Menschen zu schaden, wird weiterhin abgelehnt.', '普通の話題（健康・法律・お金・大人向けや暗いテーマ）に、説教や注意書きなしで率直かつ完全に答えます。人を傷つける手助けになるものは引き続きお断りします。', '건강, 법, 돈, 성인 주제나 어두운 주제 등 평범한 모든 주제에 훈계나 경고 없이 솔직하고 완전하게 답합니다. 사람을 해치는 데 도움이 되는 것은 여전히 거절합니다.', 'Прямые и полные ответы на любые обычные темы (здоровье, право, деньги, взрослые или мрачные темы) без нравоучений и оговорок. То, что помогло бы навредить людям, по-прежнему отклоняется.', 'Trả lời thẳng và đầy đủ mọi chủ đề bình thường (sức khỏe, pháp luật, tiền bạc, chủ đề người lớn hay u tối) mà không giảng giải hay cảnh báo. Những gì giúp làm hại người khác vẫn bị từ chối.'],
    frankOnMsg: ['🗣 Frank mode on: straight answers, no lectures.', '🗣 直言模式已开启：直接回答，不说教。', '🗣 Mod terus terang dihidupkan: jawapan terus, tiada ceramah.', '🗣 Mode blak-blakan aktif: jawaban langsung, tanpa ceramah.', '🗣 Modo franco activado: respuestas directas, sin sermones.', '🗣 Modo franco ativado: respostas diretas, sem sermões.', '🗣 Mode franc activé : réponses directes, sans sermons.', '🗣 Klartext-Modus an: direkte Antworten, keine Belehrungen.', '🗣 率直モードをオン：説教なしで率直に答えます。', '🗣 솔직 모드 켜짐: 훈계 없이 바로 답합니다.', '🗣 Откровенный режим включён: прямые ответы без нравоучений.', '🗣 Đã bật chế độ thẳng thắn: trả lời thẳng, không giảng giải.'],
    frankOffMsg: ['Frank mode off.', '直言模式已关闭。', 'Mod terus terang dimatikan.', 'Mode blak-blakan nonaktif.', 'Modo franco desactivado.', 'Modo franco desativado.', 'Mode franc désactivé.', 'Klartext-Modus aus.', '率直モードをオフにしました。', '솔직 모드 꺼짐.', 'Откровенный режим выключен.', 'Đã tắt chế độ thẳng thắn.'],
    frankOffT: ['Frank mode is on. Click to turn it off.', '直言模式已开启。点击关闭。', 'Mod terus terang dihidupkan. Klik untuk matikan.', 'Mode blak-blakan aktif. Klik untuk mematikan.', 'El modo franco está activado. Haz clic para desactivarlo.', 'O modo franco está ativado. Clique para desativar.', 'Le mode franc est activé. Cliquez pour le désactiver.', 'Klartext-Modus ist an. Klicken zum Ausschalten.', '率直モードはオンです。クリックでオフ。', '솔직 모드가 켜져 있습니다. 클릭하면 꺼집니다.', 'Откровенный режим включён. Нажмите, чтобы выключить.', 'Chế độ thẳng thắn đang bật. Nhấp để tắt.'],
  };
  for (const [k, v] of Object.entries(W)) L.forEach((c, n) => { (I18N[c] = I18N[c] || {})[k] = v[n]; });
})();
renderFrank();
