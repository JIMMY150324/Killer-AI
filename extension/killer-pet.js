// Killer: a pet (2.33). A small creature sits on the message box, in the colour of the current level, and reacts to
// what Killer does: it watches you type, thinks while Killer thinks, hops when an answer is ready, cheers when
// an answer is done, looks sad when something fails and falls asleep when nothing happens.
// Click it to pet it. ⋯ opens its card: name, kind (blob, cat, robot, ghost) and Hide. Settings > Pet turns it on/off.
// It uses no requests and sends nothing anywhere: everything stays in this browser.
// 2.34: a pet can also be made by the AI: describe it in the card, or write "make a pet: …" in the chat (1-2 requests).
// The drawing is shown as a picture (an <img>, so it can never run anything) and Killer adds the eyes and mouth on top,
// so blinking, moods and the eyes that follow the mouse keep working.
const PET_KINDS = {
  blob: { name: 'Blip', svg: '<path class="bd" d="M24 8.5c9.6 0 16.5 7.6 16.5 17.3 0 8.7-6.3 13.7-16.5 13.7S7.5 34.5 7.5 25.8C7.5 16.1 14.4 8.5 24 8.5z"/><ellipse class="sh" cx="16.5" cy="15.5" rx="4" ry="2.4" transform="rotate(-28 16.5 15.5)"/><ellipse class="bd ft" cx="17" cy="40" rx="4" ry="2.2"/><ellipse class="bd ft" cx="31" cy="40" rx="4" ry="2.2"/>' },
  cat: { name: 'Miso', svg: '<path class="bd" d="M10.5 19 12.6 5.6 21 12.4zM37.5 19 35.4 5.6 27 12.4z"/><path class="sh" d="M13.4 15.2 14.4 9 18.3 12.3zM34.6 15.2 33.6 9 29.7 12.3z"/><ellipse class="bd" cx="24" cy="26" rx="16" ry="13.4"/><path class="wh" d="M6 26.5h6M6.6 30.5l5.6-1.6M42 26.5h-6M41.4 30.5l-5.6-1.6"/><ellipse class="bd ft" cx="17" cy="40" rx="4" ry="2.2"/><ellipse class="bd ft" cx="31" cy="40" rx="4" ry="2.2"/>' },
  robot: { name: 'Bolt', svg: '<path class="an" d="M24 12V6"/><circle class="bulb" cx="24" cy="4.6" r="2.6"/><rect class="bd" x="8.5" y="11.5" width="31" height="27" rx="8"/><rect class="sh" x="12" y="14.5" width="9" height="3" rx="1.5"/><rect class="bd ft" x="13" y="38" width="7" height="4" rx="2"/><rect class="bd ft" x="28" y="38" width="7" height="4" rx="2"/>' },
  ghost: { name: 'Boo', svg: '<path class="bd" d="M9.5 39.5V23.5a14.5 14.5 0 0 1 29 0v16c-2.4 2.3-4.8 2.3-7.2 0s-4.9-2.3-7.3 0-4.9 2.3-7.3 0-4.8-2.3-7.2 0z"/><ellipse class="sh" cx="16.5" cy="15.5" rx="3.6" ry="2.2" transform="rotate(-30 16.5 15.5)"/>' },
};
const PET_FACE = '<g class="ey"><circle class="ew" cx="18" cy="25" r="4.3"/><circle class="ew" cx="30" cy="25" r="4.3"/><g class="pp"><circle cx="18" cy="25" r="2.3"/><circle cx="30" cy="25" r="2.3"/><circle class="gl" cx="18.9" cy="24" r=".8"/><circle class="gl" cx="30.9" cy="24" r=".8"/></g></g>'
  + '<path class="mo" d="M21 31.2q3 2.6 6 0"/><circle class="ck" cx="13" cy="30" r="2"/><circle class="ck" cx="35" cy="30" r="2"/>';

(() => {   // words (12 languages)
  const L = ['en', 'zh', 'ms', 'id', 'es', 'pt', 'fr', 'de', 'ja', 'ko', 'ru', 'vi'];
  const W = {
    pet_hi: ["Hi! I'm {name}. ♥", '嗨！我是 {name}。♥', 'Hai! Saya {name}. ♥', 'Hai! Aku {name}. ♥', '¡Hola! Soy {name}. ♥', 'Oi! Eu sou {name}. ♥', 'Salut ! Je suis {name}. ♥', 'Hallo! Ich bin {name}. ♥', 'やあ！{name} だよ。♥', '안녕! 나는 {name}야. ♥', 'Привет! Я {name}. ♥', 'Chào! Mình là {name}. ♥'],
    pet_think: ['Hmm, thinking…', '嗯，思考中…', 'Hmm, sedang berfikir…', 'Hmm, lagi mikir…', 'Mmm, pensando…', 'Hmm, pensando…', 'Hmm, je réfléchis…', 'Hmm, ich denke nach…', 'うーん、考え中…', '음, 생각 중…', 'Хм, думаю…', 'Hmm, đang nghĩ…'],
    pet_done: ['Done! ✨', '好了！✨', 'Siap! ✨', 'Beres! ✨', '¡Listo! ✨', 'Pronto! ✨', "C'est prêt ! ✨", 'Fertig! ✨', 'できた！✨', '다 됐어! ✨', 'Готово! ✨', 'Xong rồi! ✨'],
    pet_love: ['♥ Thank you!', '♥ 谢谢！', '♥ Terima kasih!', '♥ Makasih!', '♥ ¡Gracias!', '♥ Obrigado!', '♥ Merci !', '♥ Danke!', '♥ ありがとう！', '♥ 고마워!', '♥ Спасибо!', '♥ Cảm ơn!'],
    pet_oops: ["Oh no, that didn't work.", '哎呀，没成功。', 'Alamak, tak menjadi.', 'Yah, gagal.', 'Vaya, no funcionó.', 'Ops, não deu certo.', "Oups, ça n'a pas marché.", 'Oh nein, das hat nicht geklappt.', 'あれ、うまくいかなかった。', '앗, 안 됐어.', 'Ой, не получилось.', 'Ôi, không được rồi.'],
    petOpt: ['Pet', '宠物', 'Haiwan peliharaan', 'Peliharaan', 'Mascota', 'Mascote', 'Compagnon', 'Haustier', 'ペット', '펫', 'Питомец', 'Thú cưng'],
    petName: ['Name', '名字', 'Nama', 'Nama', 'Nombre', 'Nome', 'Nom', 'Name', '名前', '이름', 'Имя', 'Tên'],
    petKind: ['Kind', '种类', 'Jenis', 'Jenis', 'Tipo', 'Tipo', 'Espèce', 'Art', '種類', '종류', 'Вид', 'Loại'],
    petHide: ['Hide pet', '隐藏宠物', 'Sembunyikan', 'Sembunyikan', 'Ocultar mascota', 'Ocultar mascote', 'Masquer', 'Ausblenden', 'ペットを隠す', '펫 숨기기', 'Скрыть питомца', 'Ẩn thú cưng'],
    petLove: ['Pets: {n}', '被摸了 {n} 次', 'Diusap {n} kali', 'Dielus {n} kali', 'Caricias: {n}', 'Carinhos: {n}', 'Câlins : {n}', '{n}× gestreichelt', 'なでた回数 {n}', '쓰다듬은 횟수 {n}', 'Погладили {n} раз', 'Được vuốt {n} lần'],
    petMake: ['Make a new pet', '做一个新宠物', 'Buat haiwan peliharaan baharu', 'Buat peliharaan baru', 'Crear una mascota nueva', 'Criar um mascote novo', 'Créer un nouveau compagnon', 'Neues Haustier erschaffen', '新しいペットを作る', '새 펫 만들기', 'Создать нового питомца', 'Tạo thú cưng mới'],
    petMakePh: ['Describe it: a purple dragon with a tiny crown…', '描述一下：戴小皇冠的紫色小龙…', 'Terangkan: naga ungu dengan mahkota kecil…', 'Jelaskan: naga ungu bermahkota kecil…', 'Descríbela: un dragón morado con una coronita…', 'Descreva: um dragão roxo com uma coroinha…', 'Décrivez-le : un dragon violet avec une petite couronne…', 'Beschreibe es: ein lila Drache mit kleiner Krone…', '例：小さな王冠の紫のドラゴン…', '설명: 작은 왕관을 쓴 보라색 용…', 'Опишите: фиолетовый дракон с короной…', 'Mô tả: rồng tím đội vương miện nhỏ…'],
    petMakeBtn: ['✨ Make', '✨ 生成', '✨ Buat', '✨ Buat', '✨ Crear', '✨ Criar', '✨ Créer', '✨ Erschaffen', '✨ 作る', '✨ 만들기', '✨ Создать', '✨ Tạo'],
    petMaking: ['Drawing your pet… (1 request)', '正在画你的宠物…（1 个请求）', 'Melukis haiwan anda… (1 permintaan)', 'Menggambar peliharaanmu… (1 permintaan)', 'Dibujando tu mascota… (1 solicitud)', 'Desenhando seu mascote… (1 pedido)', 'Je dessine votre compagnon… (1 requête)', 'Dein Haustier wird gezeichnet… (1 Anfrage)', 'ペットを描いています…（1 リクエスト）', '펫을 그리는 중… (요청 1회)', 'Рисую питомца… (1 запрос)', 'Đang vẽ thú cưng… (1 yêu cầu)'],
    petMade: ['Made {name}! ♥', '{name} 做好了！♥', '{name} siap! ♥', '{name} jadi! ♥', '¡Listo: {name}! ♥', 'Pronto: {name}! ♥', 'Voilà {name} ! ♥', '{name} ist da! ♥', '{name} ができた！♥', '{name} 완성! ♥', 'Готово: {name}! ♥', 'Xong: {name}! ♥'],
    petMakeFail: ["Couldn't draw it. Try again, or describe it another way.", '没画成。请再试一次，或换个说法描述。', 'Tak dapat melukisnya. Cuba lagi, atau terangkan dengan cara lain.', 'Gagal menggambar. Coba lagi, atau jelaskan dengan cara lain.', 'No se pudo dibujar. Inténtalo de nuevo o descríbela de otra forma.', 'Não deu para desenhar. Tente de novo ou descreva de outro jeito.', 'Impossible de le dessiner. Réessayez ou décrivez-le autrement.', 'Das hat nicht geklappt. Versuch es noch mal oder beschreib es anders.', '描けませんでした。もう一度、または別の言い方で試してください。', '그리지 못했어요. 다시 하거나 다르게 설명해 보세요.', 'Не получилось нарисовать. Попробуйте ещё раз или опишите иначе.', 'Không vẽ được. Thử lại hoặc mô tả cách khác.'],
    petBusyWait: ['Killer is answering. Try again in a moment.', 'Killer 正在回答，请稍后再试。', 'Killer sedang menjawab. Cuba sebentar lagi.', 'Killer sedang menjawab. Coba sebentar lagi.', 'Killer está respondiendo. Inténtalo en un momento.', 'Killer está respondendo. Tente daqui a pouco.', 'Killer est en train de répondre. Réessayez dans un instant.', 'Killer antwortet gerade. Versuch es gleich noch mal.', 'Killer が回答中です。少し待ってから試してください。', 'Killer가 답하는 중이에요. 잠시 후 다시 해 보세요.', 'Killer отвечает. Попробуйте через минуту.', 'Killer đang trả lời. Thử lại sau giây lát.'],
    petMadeChat: ["Meet **{name}**, your new pet! It's sitting on the message box. Click it to pet it, or ⋯ to rename it or switch back.", '认识一下 **{name}**，你的新宠物！它坐在输入框上。点它摸摸它，或点 ⋯ 改名、换回其他宠物。', 'Kenali **{name}**, haiwan peliharaan baharu anda! Ia duduk di atas kotak mesej. Klik untuk mengusapnya, atau ⋯ untuk menukar nama atau jenis.', 'Kenalan dengan **{name}**, peliharaan barumu! Ia duduk di kotak pesan. Klik untuk mengelusnya, atau ⋯ untuk ganti nama atau jenis.', '¡Te presento a **{name}**, tu nueva mascota! Está sobre el cuadro de mensajes. Haz clic para acariciarla, o ⋯ para cambiarle el nombre o el tipo.', 'Conheça **{name}**, seu novo mascote! Ele fica na caixa de mensagem. Clique para fazer carinho, ou ⋯ para mudar o nome ou o tipo.', 'Voici **{name}**, votre nouveau compagnon ! Il est assis sur la zone de message. Cliquez pour le caresser, ou ⋯ pour le renommer ou changer d’espèce.', 'Das ist **{name}**, dein neues Haustier! Es sitzt auf dem Eingabefeld. Klick es zum Streicheln an, oder ⋯ zum Umbenennen oder Wechseln.', '新しいペットの **{name}** だよ！入力欄の上にいます。クリックでなでる、⋯ で名前や種類を変更。', '새 펫 **{name}**를 소개해요! 입력창 위에 앉아 있어요. 클릭해서 쓰다듬거나 ⋯ 로 이름이나 종류를 바꾸세요.', 'Знакомьтесь: **{name}**, ваш новый питомец! Он сидит на поле ввода. Нажмите, чтобы погладить, или ⋯, чтобы переименовать или сменить вид.', 'Đây là **{name}**, thú cưng mới của bạn! Nó ngồi trên ô nhập tin. Bấm để vuốt ve, hoặc ⋯ để đổi tên hay đổi loại.'],
    petT: ['Click to pet {name}. ⋯ for options.', '点击摸摸 {name}。⋯ 打开选项。', 'Klik untuk mengusap {name}. ⋯ untuk pilihan.', 'Klik untuk mengelus {name}. ⋯ untuk opsi.', 'Haz clic para acariciar a {name}. ⋯ para opciones.', 'Clique para fazer carinho em {name}. ⋯ para opções.', 'Cliquez pour caresser {name}. ⋯ pour les options.', 'Klicken, um {name} zu streicheln. ⋯ für Optionen.', 'クリックで {name} をなでる。⋯ で設定。', '클릭해서 {name} 쓰다듬기. ⋯ 옵션.', 'Нажмите, чтобы погладить {name}. ⋯ — настройки.', 'Bấm để vuốt ve {name}. ⋯ để tùy chọn.'],
  };
  for (const [k, v] of Object.entries(W)) L.forEach((c, n) => { (I18N[c] = I18N[c] || {})[k] = v[n]; });
})();

const petCfg = () => ({ on: true, kind: 'blob', name: '', love: 0, ...(saved.pet || {}) });
const petDefName = (kind) => (kind === 'made' ? (petCfg().made || {}).name || 'Pet' : (PET_KINDS[kind] || PET_KINDS.blob).name);
const petName = () => petCfg().name || petDefName(petCfg().kind);
function petSet(o) { saved.pet = { ...petCfg(), ...o }; save(); }
const PET = { st: 'idle', until: 0, act: Date.now(), wasBusy: false, seen: new WeakSet(), bubT: 0, px: 0, py: 0, making: false, desc: '', makeMsg: '' };

(() => {   // looks
  const st = document.createElement('style');
  st.textContent = `
  #f .composer{position:relative}
  .pet{position:absolute;right:26px;top:-41px;width:46px;height:46px;z-index:5;color:var(--lv,#ff3b47);cursor:pointer;user-select:none;-webkit-user-select:none;--px:0px;--py:0px}
  .pet[hidden]{display:none}
  .pet .pbody{width:46px;height:46px;transform-origin:50% 100%;animation:petBob 3.2s ease-in-out infinite;filter:drop-shadow(0 4px 6px rgba(0,0,0,.28))}
  .pet svg{width:100%;height:100%;overflow:visible}
  .pet .pbody{position:relative}
  .pet .pimg,.pet .pface,.petcard .kinds .pimg,.petcard .kinds .pface{position:absolute;inset:0;width:100%;height:100%}
  .petcard .kinds button{position:relative}
  .petcard .kinds .pimg,.petcard .kinds .pface{inset:4px;width:calc(100% - 8px);height:calc(100% - 8px)}
  .petcard .pmake{display:flex;gap:6px;margin-bottom:4px}
  .petcard .pmake input{margin:0;flex:1;min-width:0}
  .petcard .pmake button{flex:none;border-radius:9px;border:1px solid color-mix(in srgb,var(--lv,#ff3b47) 55%,transparent);background:color-mix(in srgb,var(--lv,#ff3b47) 16%,transparent);color:var(--text,#ecedf1);padding:0 10px;font-weight:600}
  .petcard .pmake button:disabled{opacity:.5}
  .petcard .pmst{min-height:16px;color:var(--dim,#9aa0ab);font-size:11.5px;margin-bottom:8px}
  .pet .bd{fill:currentColor}
  .pet .ft{filter:brightness(.82)}
  .pet .sh{fill:#fff;opacity:.32}
  .pet .wh,.pet .an{stroke:currentColor;stroke-width:1.6;stroke-linecap:round;fill:none;opacity:.8}
  .pet .bulb{fill:currentColor;filter:brightness(1.25)}
  .pet .ew{fill:#fff}
  .pet .pp{fill:#15161c;transform:translate(var(--px),var(--py));transition:transform .18s ease-out}
  .pet .gl{fill:#fff}
  .pet .ey{transform-origin:24px 25px;transition:transform .12s}
  .pet .mo{fill:none;stroke:#15161c;stroke-width:1.8;stroke-linecap:round;transform-origin:24px 32px;transition:transform .25s}
  .pet .ck{fill:#ff7aa8;opacity:0;transition:opacity .3s}
  .pet.blink .ey{transform:scaleY(.1)}
  .pet.st-sleep .ey{transform:scaleY(.1)}
  .pet.st-sleep .pbody{animation:petBreath 4.5s ease-in-out infinite}
  .pet.st-happy .ey{transform:scaleY(.55)}
  .pet.st-happy .ck,.pet.st-love .ck{opacity:.75}
  .pet.st-happy .pbody{animation:petHop .55s ease-out 2}
  .pet.st-love .pbody{animation:petSquish .5s ease-out}
  .pet.st-love .ey{transform:scaleY(.5)}
  .pet.st-sad .mo{transform:scaleY(-1)}
  .pet.st-sad .pbody{animation:petBreath 3s ease-in-out infinite;filter:saturate(.6) drop-shadow(0 4px 6px rgba(0,0,0,.28))}
  .pet.st-think .pbody{animation:petThink 1.1s ease-in-out infinite}
  .pet.st-think .bulb{animation:petGlow .8s ease-in-out infinite}
  .pet .zz{position:absolute;right:-6px;top:-10px;font:700 11px/1 system-ui,sans-serif;color:var(--dim,#9aa0ab);opacity:0;pointer-events:none}
  .pet.st-sleep .zz{animation:petZ 2.6s ease-in-out infinite}
  .pet .dots{position:absolute;left:50%;top:-12px;transform:translateX(-50%);display:none;gap:3px}
  .pet .dots i{width:4px;height:4px;border-radius:50%;background:currentColor;animation:petDot 1s ease-in-out infinite}
  .pet .dots i:nth-child(2){animation-delay:.15s}.pet .dots i:nth-child(3){animation-delay:.3s}
  .pet.st-think .dots{display:flex}
  .pet .pmore{position:absolute;left:-16px;top:12px;width:20px;height:20px;border-radius:50%;border:1px solid var(--line2,#323743);background:var(--panel,#15171d);color:var(--dim,#9aa0ab);font:700 12px/1 system-ui,sans-serif;display:grid;place-items:center;opacity:0;transition:opacity .15s;padding:0}
  .pet:hover .pmore,.pet:focus-within .pmore,.pet.menu .pmore{opacity:1}
  .petbub{position:absolute;right:-6px;bottom:calc(100% + 8px);max-width:230px;width:max-content;padding:6px 10px;border-radius:12px 12px 4px 12px;background:var(--panel2,#1b1e26);border:1px solid var(--line2,#323743);color:var(--text,#ecedf1);font:500 12.5px/1.35 system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.25);opacity:0;transform:translateY(4px);transition:opacity .2s,transform .2s;pointer-events:none}
  .petbub.on{opacity:1;transform:none}
  .petheart{position:absolute;left:50%;top:4px;color:#ff5c8a;font-size:14px;pointer-events:none;animation:petHeart 1.1s ease-out forwards}
  .petcard{position:absolute;right:-8px;bottom:calc(100% + 10px);width:264px;padding:12px;border-radius:14px;background:var(--panel,#15171d);border:1px solid var(--line2,#323743);box-shadow:0 14px 36px rgba(0,0,0,.35);cursor:default;z-index:30;color:var(--text,#ecedf1);font:13px/1.4 system-ui,sans-serif}
  .petcard[hidden]{display:none}
  .petcard label{display:block;color:var(--dim,#9aa0ab);font-size:11.5px;margin:0 0 4px}
  .petcard input{width:100%;box-sizing:border-box;padding:6px 9px;border-radius:9px;border:1px solid var(--line2,#323743);background:var(--bg2,#101217);color:inherit;margin-bottom:10px}
  .petcard .kinds{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:10px}
  .petcard .kinds button{height:44px;border-radius:10px;border:1px solid var(--line2,#323743);background:var(--bg2,#101217);color:var(--lv,#ff3b47);padding:4px}
  .petcard .kinds button.cur{border-color:var(--lv,#ff3b47);background:color-mix(in srgb,var(--lv,#ff3b47) 12%,transparent)}
  .petcard .kinds svg{width:100%;height:100%}
  .petcard .kinds .ew{fill:#fff}.petcard .kinds .pp{fill:#15161c}.petcard .kinds .gl,.petcard .kinds .ck{display:none}.petcard .kinds .bd{fill:currentColor}.petcard .kinds .sh{fill:#fff;opacity:.3}
  .petcard .kinds .mo{fill:none;stroke:#15161c;stroke-width:1.8}.petcard .kinds .wh,.petcard .kinds .an{stroke:currentColor;stroke-width:1.6;fill:none}
  .petcard .prow{display:flex;align-items:center;justify-content:space-between;gap:8px}
  .petcard .prow small{color:var(--dim,#9aa0ab)}
  .petcard .prow button{border:1px solid var(--line2,#323743);background:none;color:var(--dim,#9aa0ab);border-radius:9px;padding:5px 10px}
  .petcard .prow button:hover{color:var(--text,#ecedf1)}
  body.light .pet .pbody{filter:drop-shadow(0 4px 6px rgba(20,24,40,.18))}
  @keyframes petBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.5px)}}
  @keyframes petBreath{0%,100%{transform:scale(1,1)}50%{transform:scale(1.04,.96)}}
  @keyframes petHop{0%{transform:translateY(0) scale(1)}30%{transform:translateY(-9px) scale(.96,1.05)}60%{transform:translateY(0) scale(1.06,.94)}100%{transform:none}}
  @keyframes petSquish{0%{transform:scale(1)}35%{transform:scale(1.12,.86)}70%{transform:scale(.95,1.06)}100%{transform:none}}
  @keyframes petThink{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
  @keyframes petGlow{50%{filter:brightness(1.8)}}
  @keyframes petZ{0%{opacity:0;transform:translate(0,4px) scale(.8)}30%{opacity:1}100%{opacity:0;transform:translate(8px,-12px) scale(1.15)}}
  @keyframes petDot{0%,100%{opacity:.3;transform:translateY(0)}50%{opacity:1;transform:translateY(-3px)}}
  @keyframes petHeart{0%{opacity:0;transform:translate(-50%,0) scale(.6)}20%{opacity:1}100%{opacity:0;transform:translate(calc(-50% + var(--dx,0px)),-38px) scale(1.2)}}
  body.nomotion .pet .pbody,body.nomotion .pet .zz,body.nomotion .pet .dots i{animation:none!important}
  @media (prefers-reduced-motion:reduce){.pet .pbody,.pet .zz,.pet .dots i,.petheart{animation:none!important}}
  `;
  document.head.append(st);
})();

const petFaceSvg = (gl = true) => `<svg class="pface" viewBox="0 0 48 48" aria-hidden="true">${gl ? PET_FACE : PET_FACE.replace(/<circle class="gl"[^>]*>/g, '')}</svg>`;
function petSvg(kind, face = true) {
  const made = petCfg().made;
  if (kind === 'made' && made && made.svg) return `<img class="pimg" alt="" draggable="false" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(made.svg)}">${petFaceSvg(face)}`;
  const k = PET_KINDS[kind] || PET_KINDS.blob;
  return `<svg viewBox="0 0 48 48" aria-hidden="true">${k.svg}${face ? PET_FACE : PET_FACE.replace(/<circle class="gl"[^>]*>/g, '')}</svg>`;
}
function renderPet() {
  const host = document.querySelector('#f .composer');
  if (!host) return;
  let el = $('pet');
  if (!el) {
    el = document.createElement('div');
    el.id = 'pet'; el.className = 'pet st-idle';
    el.setAttribute('role', 'button'); el.tabIndex = 0;
    host.append(el);
    el.addEventListener('click', (e) => {
      if (e.target.closest('.petcard')) return;
      if (e.target.closest('.pmore')) { e.stopPropagation(); petCard(!el.classList.contains('menu')); return; }
      petPat();
    });
    el.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target === el) { e.preventDefault(); petPat(); } if (e.key === 'Escape') petCard(false); });
  }
  const c = petCfg();
  el.hidden = !c.on;
  el.dataset.kind = c.kind;
  el.title = tx('petT', { name: petName() });
  el.setAttribute('aria-label', el.title);
  const card = el.querySelector('.petcard'), open = card && !card.hidden;
  el.innerHTML = `<div class="pbody">${petSvg(c.kind)}</div><span class="zz">z z</span><span class="dots"><i></i><i></i><i></i></span>`
    + `<button type="button" class="pmore" aria-label="⋯">⋯</button><div class="petbub" aria-live="polite"></div><div class="petcard" hidden></div>`;
  if (open) petCard(true);
  const sw = $('petOn'); if (sw) sw.checked = c.on;
}
function petCard(open) {
  const el = $('pet'); if (!el) return;
  const card = el.querySelector('.petcard');
  el.classList.toggle('menu', open);
  card.hidden = !open;
  if (!open) return;
  const c = petCfg();
  card.innerHTML = `<label for="petNameIn">${esc(tx('petName'))}</label><input id="petNameIn" maxlength="16" value="${esc(c.name)}" placeholder="${esc(petDefName(c.kind))}">`
    + `<label>${esc(tx('petKind'))}</label><div class="kinds">${[...Object.keys(PET_KINDS), ...(c.made && c.made.svg ? ['made'] : [])].map((k) => `<button type="button" data-petkind="${k}" class="${k === c.kind ? 'cur' : ''}" title="${esc(petDefName(k))}" aria-label="${esc(petDefName(k))}">${petSvg(k, false)}</button>`).join('')}</div>`
    + `<label for="petDesc">${esc(tx('petMake'))}</label><div class="pmake"><input id="petDesc" maxlength="200" placeholder="${esc(tx('petMakePh'))}" value="${esc(PET.desc || '')}"><button type="button" data-petmake>${esc(tx('petMakeBtn'))}</button></div><div class="pmst" aria-live="polite">${esc(PET.makeMsg || '')}</div>`
    + `<div class="prow"><small>♥ ${esc(tx('petLove', { n: c.love }))}</small><button type="button" data-pethide>${esc(tx('petHide'))}</button></div>`;
  const inp = card.querySelector('#petNameIn');
  inp.addEventListener('input', () => { petSet({ name: inp.value.trim().slice(0, 16) }); el.title = tx('petT', { name: petName() }); });
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); petCard(false); el.focus(); } });
  card.querySelectorAll('[data-petkind]').forEach((b) => b.addEventListener('click', () => { petSet({ kind: b.dataset.petkind }); renderPet(); petCard(true); petState('happy', 1200); }));
  card.querySelector('[data-pethide]').addEventListener('click', () => { petCard(false); petSet({ on: false }); renderPet(); });
  const desc = card.querySelector('#petDesc'), mk = card.querySelector('[data-petmake]');
  desc.addEventListener('input', () => { PET.desc = desc.value; });
  const go = () => petMakeFromCard(desc.value);
  mk.addEventListener('click', go);
  desc.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } if (e.key === 'Escape') { e.preventDefault(); petCard(false); } });
  mk.disabled = !!PET.making;
}
document.addEventListener('click', (e) => { const el = $('pet'); if (el && el.classList.contains('menu') && e.target.isConnected && !el.contains(e.target)) petCard(false); });

function petState(st, ms = 0) {
  const el = $('pet'); if (!el) return;
  if (PET.st === 'love' && st !== 'love' && Date.now() < PET.until && st !== 'happy') return;   // a pat finishes first
  PET.st = st; PET.until = ms ? Date.now() + ms : 0;
  el.className = (el.className.replace(/\bst-\w+/g, '').replace(/\s+/g, ' ').trim() + ' st-' + st).trim();
}
function petSay(key, vars) {
  const el = $('pet'); if (!el || el.hidden) return;
  const b = el.querySelector('.petbub'); if (!b) return;
  b.textContent = tx(key, vars);
  b.classList.add('on');
  clearTimeout(PET.bubT);
  PET.bubT = setTimeout(() => b.classList.remove('on'), 2800);
}
function petPat() {
  const el = $('pet'); if (!el) return;
  const wasAsleep = PET.st === 'sleep';
  PET.act = Date.now();
  petSet({ love: petCfg().love + 1 });
  petState('love', 900);
  for (let k = 0; k < 3; k++) {
    const h = document.createElement('span');
    h.className = 'petheart'; h.textContent = '♥';
    h.style.setProperty('--dx', `${(k - 1) * 12}px`); h.style.animationDelay = `${k * 0.12}s`;
    el.append(h); setTimeout(() => h.remove(), 1500);
  }
  petSay(wasAsleep ? 'pet_hi' : 'pet_love', { name: petName() });
}

// ---- the AI makes a pet ----
const petPrompt = (desc) => `You are a character designer. Design a cute pet mascot as a tiny SVG: "${cap(desc, 200)}".
Rules:
- Reply with exactly two parts and nothing else: first a line "NAME: <one short cute name>", then the SVG code, starting with <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"> and ending with </svg>.
- Transparent background: no background rectangle. Keep everything inside x 2-46 and y 2-46; the pet stands at the bottom (feet around y 40-44).
- The app adds the face itself: do NOT draw eyes, pupils, eyebrows, a nose or a mouth.
- Where the face goes, the head must be one plain solid colour that is not dark: fully cover x 11 to 37 and y 18 to 35 with the head shape, with nothing else drawn inside that area.
- Make it charming and match the description: a clear silhouette, 2-4 colours, a lighter highlight, and the details (ears, horns, hat, crown, wings, tail, spots, paws) around the face.
- Shapes only: path, circle, ellipse, rect, polygon, line, g, and gradients. No text, no <image>, no <script>, no links. Under 2500 characters.`;
// the drawing, rebuilt from a short list of allowed shapes and settings (it is also only ever shown as a picture)
const PET_TAGS = new Set(['svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'polygon', 'polyline', 'line', 'defs', 'lineargradient', 'radialgradient', 'stop']);
const PET_ATTRS = new Set(['d', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'width', 'height', 'points', 'x1', 'y1', 'x2', 'y2', 'fx', 'fy', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin',
  'opacity', 'fill-opacity', 'stroke-opacity', 'fill-rule', 'transform', 'id', 'offset', 'stop-color', 'stop-opacity', 'gradientunits', 'gradienttransform', 'viewbox']);
const PET_VAL = /^[\w#%.,\s()+\-]*$/;
function petCleanSvg(t) {
  const m = String(t || '').replace(/```(?:svg|xml|html)?/gi, '').match(/<svg[\s\S]*?<\/svg>/i);
  if (!m) return null;
  const doc = new DOMParser().parseFromString(m[0], 'image/svg+xml');
  const root = doc.documentElement;
  if (!root || root.nodeName.toLowerCase() !== 'svg' || doc.getElementsByTagName('parsererror').length) return null;
  const NS = 'http://www.w3.org/2000/svg', out = document.implementation.createDocument(NS, 'svg', null);
  let shapes = 0, count = 0;
  const copy = (src, dst) => {
    for (const ch of src.children) {
      const tag = ch.localName.toLowerCase();
      if (!PET_TAGS.has(tag) || tag === 'svg' || ++count > 300) continue;
      const el = out.createElementNS(NS, ch.localName);
      for (const a of ch.attributes) {
        const n = a.name.toLowerCase(), v = a.value.trim();
        if (!PET_ATTRS.has(n) || v.length > 3000 || !PET_VAL.test(v.replace(/url\(#[\w-]+\)/g, ''))) continue;
        if (/url\(/i.test(v.replace(/url\(#[\w-]+\)/g, ''))) continue;   // only links to its own gradients
        el.setAttribute(a.name, v);
      }
      if (/^(path|circle|ellipse|rect|polygon|polyline|line)$/.test(tag)) shapes++;
      dst.append(el);
      copy(ch, el);
    }
  };
  const top = out.documentElement;
  top.setAttribute('viewBox', '0 0 48 48');
  copy(root, top);
  if (shapes < 3) return null;
  const svg = new XMLSerializer().serializeToString(top);
  return svg.length <= 20000 ? svg : null;
}
const petCleanName = (t) => ((String(t || '').match(/NAME\s*[:：]\s*\**\s*([\p{L}\p{N}][\p{L}\p{N} '-]{0,15})/u) || [])[1] || '').trim();
// one model draws (the quickest that draws well); a spare tries if that fails. Returns { svg, name } or null.
async function petMake(desc) {
  const team = typeof drawTeam === 'function' ? drawTeam(3) : AIS.filter((a) => isApi(a) && !a.noJudge && !needsKey(a)).slice(0, 3);
  const keep = fileTurn;
  if (!busy) fileTurn = true;   // a drawing needs a long reply
  try {
    for (const m of team.slice(0, 2)) {
      try {
        const text = await Promise.race([askAI(m, petPrompt(desc), { retry: true, label: 'drawing…', effort: 'low' }), tooSlow(75000)]);
        const svg = petCleanSvg(text);
        if (svg) return { svg, name: petCleanName(text) || 'Pet', desc: cap(desc, 200), at: Date.now() };
      } catch (e) { dbg('[killer] pet', e); }
    }
    return null;
  } finally { if (!busy) fileTurn = keep; }
}
function petAdopt(made) {
  petSet({ on: true, kind: 'made', made, name: '' });
  PET.act = Date.now();
  renderPet();
  petState('happy', 1800);
  petSay('pet_hi', { name: petName() });
}
async function petMakeFromCard(desc) {
  desc = String(desc || '').trim();
  if (!desc || PET.making) return;
  const card = () => $('pet') && $('pet').querySelector('.petcard');
  const status = (t) => { PET.makeMsg = t; const c = card(); const st = c && c.querySelector('.pmst'); if (st) st.textContent = t; const b = c && c.querySelector('[data-petmake]'); if (b) b.disabled = PET.making; };
  if (busy) return status(tx('petBusyWait'));
  PET.making = true; status(tx('petMaking')); petState('think');
  const made = await petMake(desc);
  PET.making = false;
  if (!made) { status(tx('petMakeFail')); petState('sad', 2000); return; }
  PET.desc = ''; PET.makeMsg = tx('petMade', { name: made.name });
  const open = card() && !card().hidden;
  petAdopt(made);
  if (open) petCard(true);
}
// in the chat: "make a pet: a purple dragon", "make me a pet that is a sleepy panda", "change my pet into a frog", 做一个宠物…
const PET_ASK = [
  /^(?:please\s+|can you\s+|could you\s+)?(?:make|create|draw|design|give)\s+(?:me\s+)?(?:a\s+|an\s+|my\s+)?(?:new\s+)?pet\b(?:\s+(?:that is|that's|which is|like|of|as|:)\s*|[\s:,-]+)?(.*)$/i,
  /^(?:please\s+)?(?:change|turn|make)\s+my\s+pet\s+(?:into|to|a|an|look like)\s+(.+)$/i,
  /^(?:帮我|请)?(?:做|画|创建|生成|设计)(?:一[个只])?(?:新)?宠物[：:,，\s]*(.*)$/,
  /^(?:buat(?:kan)?|lukis|cipta)\s+(?:saya\s+)?(?:satu\s+)?(?:haiwan peliharaan|peliharaan|pet)\b[\s:,-]*(.*)$/i,
];
function petAsk(q) {
  const t = String(q || '').trim();
  if (t.length > 260 || /```/.test(t)) return null;
  for (const re of PET_ASK) {
    const m = t.match(re);
    if (!m) continue;
    const rest = (m[1] || '').trim();
    if (/^(?:store|shop|website|web ?site|app|game|script|code|class|system|simulator|names?|list|sitter|insurance|food|care|feeder)\b|\b(?:website|app|script|code|program|function|game|simulator|database)\b|网站|游戏|代码|程序|商店/i.test(rest)) return null;   // something about pets, not a pet
    return { desc: rest || 'a cute little pet' };
  }
  return null;
}
async function petTurn(q, opts, pd, myRun) {
  dropHead();
  fileTurn = true;
  messages.push({ role: 'user', text: opts.show != null ? opts.show : q });
  const reqStart = useTotal(), t0 = Date.now();
  const msg = { role: 'killer', status: '', phase: '', final: '', q, show: opts.show, level: level().id, effort: curEffort(), t0 };
  messages.push(msg); liveMsg = msg;
  msg.phase = msg.status = '🐾 ' + tx('petMaking');
  renderChat();
  const made = await petMake(pd.desc);
  if (myRun !== runId) { msg.status = tx('stopped'); if (liveMsg === msg) liveMsg = null; return renderChat(true); }
  if (!made) { msg.status = tx('petMakeFail'); liveMsg = null; return renderChat(true); }
  petAdopt(made);
  msg.final = tx('petMadeChat', { name: made.name });
  msg._doneAt = Date.now(); msg.by = killerName();
  msg.secs = ((Date.now() - t0) / 1000).toFixed(1); msg.reqs = useTotal() - reqStart;
  liveMsg = null;
  saved.transcript = [...(saved.transcript || []), { q, a: `[Pet made: ${made.name}, ${made.desc}]` }].slice(-6);
  save();
  renderChat();
}

// what Killer is doing: checked a few times a second, nothing is changed in Killer itself
function petTick() {
  const el = $('pet');
  if (!el || el.hidden) return;
  const now = Date.now();
  const last = [...messages].reverse().find((m) => m.role === 'killer');
  if (busy) {
    PET.act = now;
    if (!PET.wasBusy) { PET.wasBusy = true; if (Math.random() < 0.45) petSay('pet_think'); }
    if (PET.st !== 'love') petState('think');
    return;
  }
  PET.wasBusy = false;
  if (last && last !== liveMsg && !PET.seen.has(last)) {   // each finished answer once, even one that took a split second
    PET.seen.add(last); PET.act = now;
    if (last.final) { petState('happy', 1400); if (Math.random() < 0.4) petSay('pet_done'); }
    else if (last.status && last.status !== tx('stopped')) { petState('sad', 2600); petSay('pet_oops'); }
    else petState('idle');
    return;
  }
  if (PET.until && now < PET.until) return;
  if (now - PET.act > 90000) { if (PET.st !== 'sleep') petState('sleep'); return; }
  if (PET.st !== 'idle') petState('idle');
}
function petBlink() {
  const el = $('pet');
  if (el && !el.hidden && PET.st !== 'sleep' && !document.hidden) { el.classList.add('blink'); setTimeout(() => el.classList.remove('blink'), 140); }
  setTimeout(petBlink, 2200 + Math.random() * 3800);
}
// the eyes follow the mouse; while you type they look at your words
let petRaf = 0;
document.addEventListener('mousemove', (e) => {
  if (petRaf) return;
  petRaf = requestAnimationFrame(() => {
    petRaf = 0;
    const el = $('pet'); if (!el || el.hidden || PET.st === 'sleep' || PET.st === 'think') return;
    const r = el.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160) * 1.7;
    el.style.setProperty('--px', `${((dx / d) * k).toFixed(2)}px`); el.style.setProperty('--py', `${((dy / d) * k).toFixed(2)}px`);
  });
}, { passive: true });
$('q').addEventListener('input', () => {
  PET.act = Date.now();
  const el = $('pet'); if (!el || el.hidden) return;
  if (PET.st === 'sleep') petState('idle');
  el.style.setProperty('--px', '-1.6px'); el.style.setProperty('--py', '0.9px');
});

// Settings > Pet
(() => {
  const before = $('openSettings');
  if (before && !$('petOn')) {
    const lab = document.createElement('label');
    lab.className = 'opt';
    lab.innerHTML = '<span data-i18n="petOpt">Pet</span> <input type="checkbox" class="switch" id="petOn">';
    before.before(lab);
    $('petOn').addEventListener('change', (e) => { petSet({ on: e.target.checked }); renderPet(); if (e.target.checked) { PET.act = Date.now(); petState('happy', 1400); petSay('pet_hi', { name: petName() }); } });
  }
})();

if (typeof applyLang === 'function') applyLang();
renderPet();
// a new language: the pet's tooltip follows (the rest reads the words when it speaks)
const petLangBase = applyLang;
applyLang = function () { const r = petLangBase.apply(this, arguments); const el = $('pet'); if (el) { el.title = tx('petT', { name: petName() }); el.setAttribute('aria-label', el.title); } return r; };
for (const m of messages) PET.seen.add(m);
setInterval(petTick, 350);
setTimeout(petBlink, 2500);
setTimeout(() => { if (petCfg().on) { petState('happy', 1200); petSay('pet_hi', { name: petName() }); } }, 1200);
