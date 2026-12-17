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
    // 2.46 step track
    finishNow: ['Use this answer now', '现在就用这个答案', 'Guna jawapan ini sekarang', 'Pakai jawaban ini sekarang', 'Usar esta respuesta ya', 'Usar esta resposta agora', 'Utiliser cette réponse', 'Diese Antwort jetzt nehmen', '今すぐこの答えを使う', '지금 이 답 사용', 'Взять этот ответ', 'Dùng câu trả lời này ngay'],
    finishNowT: ['The draft on screen becomes the answer now; the checks still running are skipped.', '屏幕上的草稿立即成为答案；仍在进行的检查会被跳过。', 'Draf di skrin menjadi jawapan sekarang; semakan yang masih berjalan dilangkau.', 'Draf di layar langsung menjadi jawaban; pemeriksaan yang masih berjalan dilewati.', 'El borrador en pantalla pasa a ser la respuesta; se omiten las revisiones pendientes.', 'O rascunho na tela vira a resposta agora; as revisões em andamento são puladas.', "Le brouillon affiché devient la réponse ; les vérifications en cours sont ignorées.", 'Der Entwurf auf dem Bildschirm wird sofort die Antwort; laufende Prüfungen werden übersprungen.', '画面の下書きをすぐに答えにします。実行中のチェックは省略されます。', '화면의 초안이 바로 답이 되고, 진행 중인 검사는 건너뜁니다.', 'Черновик на экране сразу станет ответом; оставшиеся проверки пропускаются.', 'Bản nháp trên màn hình thành câu trả lời ngay; các bước kiểm tra còn lại được bỏ qua.'],
    finishedEarly: ['finished early', '提前完成', 'selesai awal', 'selesai lebih awal', 'terminado antes', 'terminado antes', 'terminé plus tôt', 'früher beendet', '早めに完了', '일찍 완료', 'завершено досрочно', 'hoàn tất sớm'],
    st_left: ['about {t} left', '还剩约 {t}', 'kira-kira {t} lagi', 'sekitar {t} lagi', 'quedan unos {t}', 'faltam cerca de {t}', 'encore environ {t}', 'noch etwa {t}', '残り約 {t}', '약 {t} 남음', 'осталось около {t}', 'còn khoảng {t}'],
    st_almost: ['almost done', '马上就好', 'hampir siap', 'hampir selesai', 'casi listo', 'quase pronto', 'presque fini', 'fast fertig', 'もうすぐ完了', '거의 다 됨', 'почти готово', 'sắp xong'],
    st_sec: ['{n} s', '{n} 秒', '{n} s', '{n} dtk', '{n} s', '{n} s', '{n} s', '{n} s', '{n} 秒', '{n}초', '{n} с', '{n} giây'],
    st_min: ['{n} min', '{n} 分钟', '{n} min', '{n} mnt', '{n} min', '{n} min', '{n} min', '{n} min', '{n} 分', '{n}분', '{n} мин', '{n} phút'],
    st_t_ask: ['Asking', '询问', 'Bertanya', 'Bertanya', 'Preguntar', 'Perguntar', 'Questions', 'Fragen', '質問', '질문', 'Опрос', 'Hỏi'],
    st_t_compare: ['Comparing', '比较', 'Membanding', 'Membandingkan', 'Comparar', 'Comparar', 'Comparaison', 'Vergleich', '比較', '비교', 'Сравнение', 'So sánh'],
    st_t_settle: ['Settling', '解决分歧', 'Selesaikan', 'Menyelesaikan', 'Resolver', 'Resolver', 'Désaccords', 'Klärung', '解決', '해결', 'Разбор', 'Giải quyết'],
    st_t_mix: ['Writing', '写作', 'Menulis', 'Menulis', 'Redactar', 'Escrever', 'Rédaction', 'Schreiben', '作成', '작성', 'Написание', 'Viết'],
    st_t_check: ['Checking', '检查', 'Menyemak', 'Memeriksa', 'Revisar', 'Revisar', 'Vérification', 'Prüfen', 'チェック', '검사', 'Проверка', 'Kiểm tra'],
    st_t_check2: ['2nd check', '第二次检查', 'Semakan ke-2', 'Pemeriksaan ke-2', '2.ª revisión', '2.ª revisão', '2e vérif.', '2. Prüfung', '2回目チェック', '2차 검사', '2-я проверка', 'Kiểm tra lần 2'],
    st_t_facts: ['Facts', '事实', 'Fakta', 'Fakta', 'Datos', 'Fatos', 'Faits', 'Fakten', '事実', '사실', 'Факты', 'Dữ kiện'],
    st_now: ['Now', '现在', 'Sekarang', 'Sekarang', 'Ahora', 'Agora', 'Maintenant', 'Jetzt', '現在', '지금', 'Сейчас', 'Bây giờ'],
    st_next: ['Next', '下一步', 'Seterusnya', 'Berikutnya', 'Después', 'Depois', 'Ensuite', 'Danach', '次', '다음', 'Далее', 'Tiếp theo'],
    st_ifNeeded: ['if needed', '如有需要', 'jika perlu', 'jika perlu', 'si hace falta', 'se preciso', 'si besoin', 'falls nötig', '必要なら', '필요하면', 'если нужно', 'nếu cần'],
    st_replied: ['{a}/{b} answered', '{a}/{b} 已回答', '{a}/{b} menjawab', '{a}/{b} menjawab', '{a}/{b} respondieron', '{a}/{b} responderam', '{a}/{b} ont répondu', '{a}/{b} geantwortet', '{a}/{b} 回答済み', '{a}/{b} 답변', '{a}/{b} ответили', '{a}/{b} đã trả lời'],
    st_race: ['Quick answer', '快速回答', 'Jawapan pantas', 'Jawaban cepat', 'Respuesta rápida', 'Resposta rápida', 'Réponse rapide', 'Schnelle Antwort', 'すばやく回答', '빠른 답변', 'Быстрый ответ', 'Trả lời nhanh'],
    st_ask: ['Asking the models', '询问模型', 'Bertanya kepada model', 'Bertanya ke model', 'Preguntando a los modelos', 'Perguntando aos modelos', 'Interroge les modèles', 'Fragt die Modelle', 'モデルに質問中', '모델에 질문 중', 'Опрос моделей', 'Đang hỏi các mô hình'],
    st_askPlan: ['Planning + asking the models', '规划 + 询问模型', 'Merancang + bertanya kepada model', 'Merencanakan + bertanya ke model', 'Planificando + preguntando a los modelos', 'Planejando + perguntando aos modelos', 'Planifie + interroge les modèles', 'Plant + fragt die Modelle', '計画 + モデルに質問中', '계획 + 모델에 질문 중', 'План + опрос моделей', 'Lập kế hoạch + hỏi các mô hình'],
    st_compare: ['Comparing the answers', '比较答案', 'Membandingkan jawapan', 'Membandingkan jawaban', 'Comparando las respuestas', 'Comparando as respostas', 'Compare les réponses', 'Vergleicht die Antworten', '答えを比較中', '답변 비교 중', 'Сравнение ответов', 'So sánh các câu trả lời'],
    st_settle: ['Settling disagreements', '解决分歧', 'Menyelesaikan percanggahan', 'Menyelesaikan perbedaan', 'Resolviendo desacuerdos', 'Resolvendo divergências', 'Règle les désaccords', 'Klärt Widersprüche', '食い違いを解決中', '의견 차이 해결 중', 'Разбор разногласий', 'Giải quyết bất đồng'],
    st_mix: ['Writing one expert answer', '写出一份专家答案', 'Menulis satu jawapan pakar', 'Menulis satu jawaban ahli', 'Escribiendo una respuesta experta', 'Escrevendo uma resposta especializada', "Écrit une réponse d'expert", 'Schreibt eine Experten-Antwort', '専門家級の答えを作成中', '전문가 답변 작성 중', 'Пишет экспертный ответ', 'Viết một câu trả lời chuyên gia'],
    st_dual: ['Writing two expert drafts', '写出两份专家草稿', 'Menulis dua draf pakar', 'Menulis dua draf ahli', 'Escribiendo dos borradores expertos', 'Escrevendo dois rascunhos especializados', "Écrit deux brouillons d'expert", 'Schreibt zwei Experten-Entwürfe', '専門家の下書きを2つ作成中', '전문가 초안 2개 작성 중', 'Пишет два экспертных черновика', 'Viết hai bản nháp chuyên gia'],
    keyBoost: ['Tip: add a free key in the sidebar (With a free key → the first one, + key) and M and T use a much stronger model. Without it they still work.', '提示：在侧边栏（With a free key → 第一个，+ key）添加一个免费密钥，M 和 T 就会使用强得多的模型。不加也能正常使用。', 'Petua: tambah kunci percuma di bar sisi (With a free key → yang pertama, + key) dan M serta T akan guna model yang jauh lebih kuat. Tanpanya ia masih berfungsi.', 'Tips: tambahkan kunci gratis di bilah samping (With a free key → yang pertama, + key) agar M dan T memakai model yang jauh lebih kuat. Tanpa itu tetap berfungsi.', 'Consejo: añade una clave gratuita en la barra lateral (With a free key → la primera, + key) y M y T usarán un modelo mucho más potente. Sin ella siguen funcionando.', 'Dica: adicione uma chave grátis na barra lateral (With a free key → a primeira, + key) e M e T usam um modelo muito mais forte. Sem ela continuam funcionando.', "Astuce : ajoutez une clé gratuite dans la barre latérale (With a free key → la première, + key) et M et T utilisent un modèle bien plus puissant. Sans elle, ils fonctionnent quand même.", 'Tipp: Füge in der Seitenleiste einen kostenlosen Schlüssel hinzu (With a free key → der erste, + key), dann nutzen M und T ein viel stärkeres Modell. Ohne ihn funktionieren sie trotzdem.', 'ヒント：サイドバー（With a free key → 最初の項目、+ key）で無料キーを追加すると、M と T がはるかに強いモデルを使います。なくても動作します。', '팁: 사이드바(With a free key → 첫 번째, + key)에서 무료 키를 추가하면 M과 T가 훨씬 강한 모델을 씁니다. 없어도 작동합니다.', 'Совет: добавьте бесплатный ключ на боковой панели (With a free key → первый, + key), и M и T будут использовать гораздо более сильную модель. Без него они тоже работают.', 'Mẹo: thêm khóa miễn phí ở thanh bên (With a free key → mục đầu tiên, + key) để M và T dùng mô hình mạnh hơn nhiều. Không có vẫn dùng được.'],
    st_quad: ['Writing four expert drafts', '写出四份专家草稿', 'Menulis empat draf pakar', 'Menulis empat draf ahli', 'Escribiendo cuatro borradores expertos', 'Escrevendo quatro rascunhos especializados', "Rédaction de quatre brouillons d'expert", 'Vier Experten-Entwürfe werden geschrieben', '専門家の下書きを4つ作成中', '전문가 초안 4개 작성 중', 'Пишутся четыре экспертных черновика', 'Đang viết bốn bản nháp chuyên gia'],
    st_tri: ['Writing three expert drafts', '写出三份专家草稿', 'Menulis tiga draf pakar', 'Menulis tiga draf ahli', 'Escribiendo tres borradores expertos', 'Escrevendo três rascunhos especializados', "Écrit trois brouillons d'expert", 'Schreibt drei Experten-Entwürfe', '専門家の下書きを3つ作成中', '전문가 초안 3개 작성 중', 'Пишет три экспертных черновика', 'Viết ba bản nháp chuyên gia'],
    st_check: ['Checking for mistakes', '检查错误', 'Menyemak kesilapan', 'Memeriksa kesalahan', 'Buscando errores', 'Procurando erros', 'Cherche les erreurs', 'Sucht nach Fehlern', '誤りをチェック中', '실수 검사 중', 'Поиск ошибок', 'Kiểm tra lỗi'],
    st_check2: ['Second check', '第二次检查', 'Semakan kedua', 'Pemeriksaan kedua', 'Segunda revisión', 'Segunda revisão', 'Seconde vérification', 'Zweite Prüfung', '2回目のチェック', '두 번째 검사', 'Вторая проверка', 'Kiểm tra lần hai'],
    st_facts: ['Re-checking the facts', '复核事实', 'Menyemak semula fakta', 'Mengecek ulang fakta', 'Verificando los datos', 'Conferindo os fatos', 'Revérifie les faits', 'Prüft die Fakten nach', '事実を再確認中', '사실 재확인 중', 'Перепроверка фактов', 'Kiểm lại dữ kiện'],
    st_answer: ['Showing the answer', '显示答案', 'Memaparkan jawapan', 'Menampilkan jawaban', 'Mostrando la respuesta', 'Mostrando a resposta', 'Affiche la réponse', 'Zeigt die Antwort', '答えを表示', '답변 표시', 'Показ ответа', 'Hiển thị câu trả lời'],
  };
  for (const [k, v] of Object.entries(W)) L.forEach((c, n) => { (I18N[c] = I18N[c] || {})[k] = v[n]; });
})();
renderFrank();
