// Names of the free services stay encoded in this file; Killer shows only its own name.
const _h = (s) => new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)));
// KILLER: one question box that asks a whole team of free AI chat sites at once (in their own tabs, with your own
// logins), then lets judges from the team vote for the single best reply. You only see that one answer.
// Nothing is trained: Killer is the free AIs working together.
//
// How a turn works:
//  1. Every ticked AI gets the question (with the last answer as context for follow-ups).
//  2. Killer stops waiting for slow AIs soon after enough good answers arrive (Speed setting).
//  3. Broken replies (errors, refusals, "log in", rate limits) are dropped.
//  4. One quick judge (Fast) or 3 voting judges (Smart) each see the replies anonymously, in their own random order, and vote with a letter.
//  5. Most votes wins; ties go to the reply the other replies agree with most. No judge? Same agreement score.


const NOT_CHAT = /whisper|tts|speech|diffusion|guard|embed|bge|rerank|translat|summari|lyria|image|audio|ocr|clef|solaria/i;
const PROVIDERS = {
  [_h('a2lsbw==')]: { name: _h('S2lsbyBHYXRld2F5'), base: _h('aHR0cHM6Ly9haS1nYXRld2F5LmtpbG8uYWkvYXBpL3Yx'), noKey: true, keep: (id) => /[:/]free$/i.test(id) },
  [_h('cG9sbGluYXRpb25z')]: { name: _h('UG9sbGluYXRpb25z'), base: _h('aHR0cHM6Ly90ZXh0LnBvbGxpbmF0aW9ucy5haQ=='), chat: _h('aHR0cHM6Ly90ZXh0LnBvbGxpbmF0aW9ucy5haS9vcGVuYWk='), noKey: true },
  [_h('Z3JvcQ==')]: { name: _h('R3JvcQ=='), base: _h('aHR0cHM6Ly9hcGkuZ3JvcS5jb20vb3BlbmFpL3Yx'), keyUrl: _h('aHR0cHM6Ly9jb25zb2xlLmdyb3EuY29tL2tleXM='), keep: (id) => !NOT_CHAT.test(id) },
  [_h('Z2VtaW5p')]: { name: _h('R2VtaW5pIEFQSQ=='), base: _h('aHR0cHM6Ly9nZW5lcmF0aXZlbGFuZ3VhZ2UuZ29vZ2xlYXBpcy5jb20vdjFiZXRhL29wZW5haQ=='), keyUrl: _h('aHR0cHM6Ly9haXN0dWRpby5nb29nbGUuY29tL2FwaWtleQ=='), keep: (id) => new RegExp(_h('Z2VtaW5p'), 'i').test(id) && !NOT_CHAT.test(id) },
  [_h('b3JjYQ==')]: { name: _h('T3JjYVJvdXRlcg=='), base: _h('aHR0cHM6Ly9hcGkub3JjYXJvdXRlci5haS92MQ=='), keyUrl: _h('aHR0cHM6Ly9vcmNhcm91dGVyLmFpLw=='), keep: (id) => /-free$/i.test(id) },   // 2.65: free models only (never the paid ones)
  [_h('b3BlbnJvdXRlcg==')]: { name: _h('T3BlblJvdXRlcg=='), base: _h('aHR0cHM6Ly9vcGVucm91dGVyLmFpL2FwaS92MQ=='), keyUrl: _h('aHR0cHM6Ly9vcGVucm91dGVyLmFpL2tleXM='), keep: (id) => /:free$/i.test(id) },
  [_h('bWlzdHJhbA==')]: { name: _h('TWlzdHJhbCBBUEk='), base: _h('aHR0cHM6Ly9hcGkubWlzdHJhbC5haS92MQ=='), keyUrl: _h('aHR0cHM6Ly9jb25zb2xlLm1pc3RyYWwuYWkvYXBpLWtleXM='), keep: (id) => !NOT_CHAT.test(id) },
  [_h('Y2VyZWJyYXM=')]: { name: _h('Q2VyZWJyYXM='), base: _h('aHR0cHM6Ly9hcGkuY2VyZWJyYXMuYWkvdjE='), keyUrl: _h('aHR0cHM6Ly9jbG91ZC5jZXJlYnJhcy5haQ=='), keep: (id) => !NOT_CHAT.test(id) },
};

for (const p of Object.values(PROVIDERS)) if (p.noKey) { const l = document.createElement('link'); l.rel = 'preconnect'; l.href = new URL(p.base).origin; l.crossOrigin = ''; document.head.append(l); }

const AIS = window.KILLER_AIS || [

  { id: _h('a2lsby1nbG0='), name: _h('R0xNIDUuMw=='), kind: 'api', prov: _h('a2lsbw=='), on: true, prefer: [new RegExp(_h('Z2xtLTVcLjMuKmZyZWUk'), 'i'), new RegExp(_h('Z2xtLWxhdGVzdC4qZnJlZSQ='), 'i'), new RegExp(_h('Z2xtLipmcmVlJA=='), 'i')] },   // 2.61: the strongest free model (about double the others on the intelligence index)
  { id: _h('a2lsby11bHRyYQ=='), name: _h('TmVtb3Ryb24gVWx0cmE='), kind: 'api', prov: _h('a2lsbw=='), on: true, prefer: [new RegExp(_h('bmVtb3Ryb24tMy11bHRyYS4qZnJlZSQ='), 'i'), new RegExp(_h('bmVtb3Ryb24uKnVsdHJhLipmcmVlJA=='), 'i')] },
  { id: _h('a2lsby1tdXNl'), name: _h('TXVzZSAoTWV0YSk='), kind: 'api', prov: _h('a2lsbw=='), on: true, prefer: [new RegExp(_h('bXVzZS4qZnJlZSQ='), 'i'), new RegExp(_h('bWV0YVwvLipmcmVlJA=='), 'i')] },
  { id: _h('a2lsby1zdXBlcg=='), name: _h('TmVtb3Ryb24gU3VwZXI='), kind: 'api', prov: _h('a2lsbw=='), on: true, prefer: [new RegExp(_h('bmVtb3Ryb24uKnN1cGVyLipmcmVlJA=='), 'i')] },
  { id: _h('a2lsby1saWdodG5pbmc='), name: _h('TmVtb3Ryb24gTGlnaHRuaW5n'), kind: 'api', prov: _h('a2lsbw=='), on: true, prefer: [/lightning.*free$/i] },
  { id: _h('cG9sbGluYXRpb25z'), name: _h('UG9sbGluYXRpb25zIChHUFQp'), kind: 'api', prov: _h('cG9sbGluYXRpb25z'), on: true, model: _h('b3BlbmFp'), noJudge: true },   // 1 reply / 45 s
  { id: _h('a2lsby1nZW1tYQ=='), name: _h('R2VtbWEgKEdvb2dsZSk='), kind: 'api', prov: _h('a2lsbw=='), on: false, prefer: [new RegExp(_h('Z2VtbWEuKmZyZWUk'), 'i')] },
  { id: _h('a2lsby1mbGludA=='), name: _h('RmxpbnQ='), kind: 'api', prov: _h('a2lsbw=='), on: false, prefer: [new RegExp(_h('ZmxpbnQuKmZyZWUk'), 'i')] },
  { id: _h('a2lsby1hdXRv'), name: _h('S2lsbyBBdXRv'), kind: 'api', prov: _h('a2lsbw=='), on: false, prefer: [new RegExp(_h('XmtpbG8tYXV0b1wvZnJlZSQ='), 'i')] },
  // Free, but each needs a free API key from the site.
  { id: _h('Z2VtaW5pLWFwaQ=='), name: _h('R2VtaW5pIEFQSQ=='), kind: 'api', prov: _h('Z2VtaW5p'), prefer: [new RegExp(_h('Z2VtaW5pLTQtaHlkcm9nZW4oPyEuKihpbWFnZXx0dHN8bGl2ZXxhdWRpb3xlbWJlZCkp'), 'i'), new RegExp(_h('Z2VtaW5pLTNcLjgtZmxhc2goPyEuKihsaXRlfGxpdmV8aW1hZ2V8dHRzfGF1ZGlvKSk='), 'i'), new RegExp(_h('Z2VtaW5pLipmbGFzaCg/IS4qKGxpdGV8bGl2ZSkp'), 'i'), new RegExp(_h('Z2VtaW5p'), 'i')], top: true },   // 2.62: with a free key, the strongest model Killer can use (index 51 at high thinking)
  { id: _h('b3JjYS1kcw=='), name: _h('RGVlcFNlZWsgMTIxNA=='), kind: 'api', prov: _h('b3JjYQ=='), prefer: [new RegExp(_h('ZGVlcHNlZWstdjRcLjEtZmxhc2gtMTIxNC1mcmVlJA=='), 'i'), new RegExp(_h('ZGVlcHNlZWsuKi1mcmVlJA=='), 'i'), /-free$/i], top: true },   // 2.65: second free-key model (index 41 at max thinking; 50 a day free)
  { id: _h('Z3JvcQ=='), name: _h('R3JvcQ=='), kind: 'api', prov: _h('Z3JvcQ=='), prefer: [new RegExp(_h('bGxhbWEuKjcwYg=='), 'i'), new RegExp(_h('bGxhbWE='), 'i'), new RegExp(_h('cXdlbg=='), 'i')] },
  { id: _h('b3BlbnJvdXRlcg=='), name: _h('T3BlblJvdXRlcg=='), kind: 'api', prov: _h('b3BlbnJvdXRlcg=='), prefer: [new RegExp(_h('ZGVlcHNlZWsuKjpmcmVlJA=='), 'i'), new RegExp(_h('cXdlbi4qOmZyZWUk'), 'i'), new RegExp(_h('bGxhbWEuKjpmcmVlJA=='), 'i'), /:free$/i] },
  { id: _h('bWlzdHJhbC1hcGk='), name: _h('TWlzdHJhbCBBUEk='), kind: 'api', prov: _h('bWlzdHJhbA=='), prefer: [new RegExp(_h('bWlzdHJhbC0oc21hbGx8bWVkaXVtKS1sYXRlc3Q='), 'i'), new RegExp(_h('bWlzdHJhbA=='), 'i')] },
  { id: _h('Y2VyZWJyYXM='), name: _h('Q2VyZWJyYXM='), kind: 'api', prov: _h('Y2VyZWJyYXM='), prefer: [new RegExp(_h('bGxhbWEuKjcwYg=='), 'i'), new RegExp(_h('cXdlbg=='), 'i'), new RegExp(_h('bGxhbWE='), 'i')] },
];
for (const a of AIS) { a.kind = a.kind || 'api'; a.on = !!a.on; if (a.prov === _h('a2lsbw==')) a.model = a.model || _h('a2lsby1hdXRvL2ZyZWU='); }
const isApi = (ai) => ai.kind === 'api';
const provOf = (ai) => PROVIDERS[ai.prov] || ai;   // test pages give base/noKey on the AI itself
const needsKey = (ai) => isApi(ai) && !provOf(ai).noKey;
const JUDGE_ORDER = [_h('Z2VtaW5pLWFwaQ=='), _h('b3JjYS1kcw=='), _h('a2lsby1nbG0='), _h('a2lsby1zdXBlcg=='), _h('a2lsby11bHRyYQ=='), _h('ZGVlcHNlZWs='), _h('Y2hhdGdwdA=='), _h('Y2xhdWRl'), _h('Z2VtaW5p'), _h('a2lsby1tdXNl'), _h('cXdlbg=='), _h('a2ltaQ=='), _h('Z3JvcQ=='), _h('Y2VyZWJyYXM='), _h('a2lsby1nZW1tYQ=='), _h('Z2xt'), _h('Z3Jvaw=='), _h('bWlzdHJhbA=='), _h('bWlzdHJhbC1hcGk='), _h('b3BlbnJvdXRlcg=='), _h('a2lsby1hdXRv'), _h('a2lsby1mbGludA=='), _h('a2lsby1saWdodG5pbmc='), _h('Y29waWxvdA=='), 'aistudio', _h('cGVycGxleGl0eQ=='), _h('aHVnZ2luZ2NoYXQ='), _h('ZHVjaw=='), 'lmarena', _h('bWV0YQ=='), _h('cG9sbGluYXRpb25z')];   // 2.62: the free-key model first: much stronger than the no-key ones
const MAX_PER_ANSWER = 6000;
// Speed: when to stop waiting for slow AIs (seconds after the 1st / 2nd / 3rd good answer), how many judges
// (first: two judges race and the first clear vote decides), how long a judge may take, how much of each answer it reads.
const SPEEDS = {
  // Lite: short answers with no long thinking, only the 3 fastest ticked AIs + 1 quick judge (4 requests a question).
  lite: { after1: 4, after2: 3, after3: 0.5, judges: 1, judgeWait: 8, read: 1500, short: true, maxAsk: 3 },
  // Sonic: the fastest models race, the first good answer wins (no judge, no mix)
  sonic: { after1: 0, after2: 0, after3: 0, judges: 1, judgeWait: 4, read: 1200, short: false, maxAsk: 12, race: true, stream: true, hedge: { first: 1, more: 1, after: 900 } },
  fast: { after1: 6, after2: 5, after3: 1.5, judges: 2, first: true, judgeWait: 12, read: 2500 },
  balanced: { after1: 30, after2: 15, after3: 6, judges: 2, first: true, judgeWait: 30, read: 4000 },
  smart: { after1: 120, after2: 60, after3: 60, judges: 3, judgeWait: 90, read: MAX_PER_ANSWER },
};
// Quick judges first in Fast mode (they answer the judge question in about a second).
const FAST_JUDGES = [_h('a2lsby1saWdodG5pbmc='), _h('a2lsby1zdXBlcg=='), _h('a2lsby11bHRyYQ=='), _h('Z3JvcQ=='), _h('Y2VyZWJyYXM='), _h('Z2VtaW5pLWFwaQ==')];
const resting = {};   // ai id -> time its free limit resets (Fast/Balanced skip it until then instead of waiting)
// A free model that used up its allowance rests (saved, so it is remembered when Killer reopens); its AI then
// switches to another free model of the same service that still has allowance, instead of stopping.
const swappedTo = {};   // ai id -> the model that really answered (when it switched)
const modelResting = (m) => (saved.modelRest && saved.modelRest[m] || 0) > Date.now();
// 2.29: a model that says "busy" rests 1 min; busy again right after: 10 min (it kept failing in every question)
const busyStreak = {};
const busyRest = (m, said) => { busyStreak[m] = (busyStreak[m] || 0) + 1; return Math.max((said || 30) * 1000, busyStreak[m] >= 2 ? 600000 : 60000); };
function restModel(m, ms) {
  saved.modelRest = Object.fromEntries(Object.entries(saved.modelRest || {}).filter(([, t]) => t > Date.now()));
  saved.modelRest[m] = Date.now() + ms;
  save();
}
async function spareModel(ai, used) {
  const list = (await listModels(ai)).filter((m) => !used.has(m) && !modelResting(m) && !NOT_CHAT.test(m));
  if (!list.length) return '';
  const prov = ai.prov || ai.id;
  const sameProv = AIS.filter((a) => isApi(a) && (a.prov || a.id) === prov);
  const inTeam = new Set(sameProv.filter((a) => saved.on[a.id]).map((a) => saved.models[a.id] || autoModels[a.id]));
  const known = sameProv.map((a) => saved.models[a.id] || autoModels[a.id] || a.model);
  // good known models nobody in your team is using, then other known ones, then the rest
  const rank = (m) => (known.includes(m) ? 0 : 2) + (inTeam.has(m) ? 1 : 0);
  return list.sort((a, b) => rank(a) - rank(b))[0];
}
const MAX_CONTEXT = 3000;
const SONIC_SHORT = '';   // Sonic's reply style is in SONIC_SYS
// Sonic 2.0: the quick model writes much better Roblox code when it is reminded of the current rules
const ROBLOX_Q = /\b(roblox|luau|lua|studio|humanoid|tweenservice|remote ?event|remotefunction|leaderstats|datastore|serverscriptservice|localscript|modulescript|replicatedstorage|startergui|starterplayer|basepart|cframe|proximityprompt|obby|tycoon|simulator)\b/i;
const ROBLOX_TIPS = `
Roblox (Luau) rules - follow them exactly:
- task.wait / task.spawn / task.delay, never wait / spawn / delay. Services through game:GetService.
- Script in ServerScriptService (or inside a part), LocalScript in StarterPlayerScripts or StarterGui, ModuleScript in ReplicatedStorage.
- Use only what the task needs. Server-only jobs (timers, coins, leaderstats, spawning) need no RemoteEvent and no LocalScript.
- Something every N seconds: a while true do ... task.wait(N) end loop (inside task.spawn if more code follows). Heartbeat is only for smooth per-frame movement.
- Client to server only through a RemoteEvent in ReplicatedStorage; never trust values sent by the client.
- Move or spin an anchored part with CFrame: in RunService.Heartbeat use the deltaTime, e.g. part.CFrame *= CFrame.Angles(0, math.rad(90) * dt, 0); or use TweenService.
- Unanchored physics: constraints with attachments (HingeConstraint with ActuatorType Motor, AngularVelocity, LinearVelocity, AlignPosition). Never BodyVelocity, BodyGyro, BodyPosition or Motor6D for this.
- Create with Instance.new(class), set properties, then set Parent last.
- leaderstats: a Folder named leaderstats in the player, made in Players.PlayerAdded. DataStoreService calls inside pcall.
- Every variable must be defined in the scope where it is used.`;
const SONIC_SYS = (q = '') => ({ role: 'system', content: (ROBLOX_Q.test(q + ' ' + ((saved.transcript || []).slice(-1)[0] || {}).q) ? ROBLOX_TIPS.trim() + '\n\n' : '') + `You are ${killerName()}, a fast, friendly AI assistant. Never call yourself by another AI's or company's name.
Reply style:
- First sentence: the direct answer, with the key fact in **bold**.
- Then only what helps, kept tight: a short explanation, 2-5 bullet points, or numbered steps. Most replies stay under about 120 words.
- Markdown: **bold** key terms, lists, a small table only for a real comparison, code in fenced blocks with the language.
- Code must be correct and current (Roblox: Luau with task.wait, RunService.Heartbeat and its deltaTime, CFrame); keep it short and say in one line where to put it.
- Warm and natural; no filler (no "Great question", no "I hope this helps"), no emojis.` });
const SHORT = '\n\n(Answer briefly and clearly: about 100 words at most, no long introduction, unless I ask for detail.)';
// Questions about code or files: ask for complete files, each with its name, instead of a short answer.
const FILE_HINT = '\n\n(If your answer includes code or files: give complete files, each in its own code block, with the file name in bold on the line just before it, like **index.html**. A web page should work on its own when opened.)';
// A file request = a "make" word plus a thing to make ("make a counter web page", "write a Luau script"),
// or a file named outright ("index.html"). "Tips for learning to code" is not one.
const MAKE_WORDS = /\b(create|make|write|build|generate|code|program|design|develop|give me|show me|need|want|fix|improve|update|change|add)\b/i;
const THING_WORDS = /\b(websites?|webpages?|web pages?|landing pages?|pages?|apps?|application|games?|scripts?|programs?|functions?|class|modules?|bots?|plugins?|extensions?|templates?|files?|html|css|component|calculator|tool|cli|api|server|dashboard|form|ui|svg|json|csv|luau?|python|javascript|typescript|react|code for|snippet)\b/i;
const NAMED_FILE = /\b[\w-]+\.(html?|css|js|ts|tsx|jsx|py|lua|luau|json|svg|csv|md|sh|ps1|java|cs|cpp|go|rs|php)\b/i;
const isFileAsk = (q) => NAMED_FILE.test(q) || (MAKE_WORDS.test(q) && THING_WORDS.test(q));
let fileTurn = false;
let turnDiff = 2;   // 2.63: how hard this turn's question is (see qDifficulty)
const solo = () => true;   // Killer only: the free AIs behind it are never shown
// Killer's levels. Every level mixes answers; higher levels mix more models and wait for slower, more careful ones.
const KILLER_VER = '1.0';
// Level icons: one style (24px grid, filled, two tones of the level colour via currentColor).
const LV_ICONS = {
  // Sonic: a speed dart with motion lines
  sonic: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 8h5M1.5 12h4.5M2.5 16h5" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".45"/><path d="M8.5 4.2 22.5 12 8.5 19.8l3.2-7.8z" fill="currentColor"/><path d="M8.5 4.2 22.5 12h-10.8z" fill="#fff" opacity=".22"/></svg>',
  // Flash: a sharp lightning bolt
  flash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 1.8 4.2 13.6h6.6L9.3 22.2l10.5-12.4h-6.7z" fill="currentColor"/><path d="M14 1.8 4.2 13.6h6.6z" fill="#fff" opacity=".22"/></svg>',
  // Pro: a faceted gem
  pro: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.2h10.8L22 9.2 12 21.4 2 9.2z" fill="currentColor"/><path d="M2 9.2h20L17.4 3.2H6.6z" fill="#fff" opacity=".25"/><path d="M8.4 9.2 12 3.4l3.6 5.8L12 21.2z" fill="#fff" opacity=".16"/></svg>',
  // NoMistake: a shield with a check mark
  supra: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 9h5M1.5 13h4.5M2.5 17h5" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".45"/><path d="M8.5 5.6 21 13 8.5 20.4l3-7.4z" fill="currentColor"/><path d="M8.5 5.6 21 13h-9.5z" fill="#fff" opacity=".22"/><path d="M19.2 1c.3 1.9 1.1 2.7 3 3-1.9.3-2.7 1.1-3 3-.3-1.9-1.1-2.7-3-3 1.9-.3 2.7-1.1 3-3z" fill="currentColor"/></svg>',
  nomistake: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.6 3.4 5v6.3c0 5.2 3.6 9.6 8.6 11.1 5-1.5 8.6-5.9 8.6-11.1V5z" fill="currentColor" opacity=".9"/><path d="m7.6 12.2 3 3 5.8-6.2" fill="none" stroke="#0b0c10" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  // Astra: a four-point star with a small sparkle
  // 3.0 C: code brackets
  code: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5 2.5 12 8 18.5M16 5.5l5.5 6.5-5.5 6.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.8 3.2 10.2 20.8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity=".55"/></svg>',
  // 3.0 D3: a shaded cube
  d3: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8 21.2 7v10L12 22.2 2.8 17V7z" fill="currentColor"/><path d="M12 1.8 21.2 7 12 12.2 2.8 7z" fill="#fff" opacity=".3"/><path d="M12 12.2v10L2.8 17V7z" fill="#000" opacity=".18"/></svg>',
  // 3.0 Art: a paint palette
  art: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C6.3 2 2 6.2 2 11.6c0 5 4 8.9 8.4 8.9 1.6 0 2.2-1 2.2-2 0-1.5-1.2-1.8-1.2-3.1 0-1.2 1-2 2.3-2h2.7c3.3 0 5.6-2.3 5.6-5.4C22 4.8 17.6 2 12 2z" fill="currentColor"/><circle cx="7" cy="11.2" r="1.6" fill="#0b0c10" opacity=".55"/><circle cx="9.6" cy="6.7" r="1.6" fill="#0b0c10" opacity=".55"/><circle cx="14.6" cy="6.4" r="1.6" fill="#0b0c10" opacity=".55"/><circle cx="18" cy="10" r="1.6" fill="#0b0c10" opacity=".55"/></svg>',
  astra: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 1.8c.7 5.4 3 8.2 8.6 8.9-5.6.7-7.9 3.5-8.6 8.9-.7-5.4-3-8.2-8.6-8.9 5.6-.7 7.9-3.5 8.6-8.9z" fill="currentColor"/><path d="M11 1.8c.7 5.4 3 8.2 8.6 8.9H11z" fill="#fff" opacity=".22"/><path d="M19 14.6c.3 2.2 1.2 3.3 3.4 3.6-2.2.3-3.1 1.4-3.4 3.6-.3-2.2-1.2-3.3-3.4-3.6 2.2-.3 3.1-1.4 3.4-3.6z" fill="currentColor" opacity=".6"/></svg>',
};
// the engines behind the levels (how many models, drafts and checks); 3.0 keeps them and builds the five levels on them
const ENGINES = {
  sonic: { id: 'sonic', effort: 'low', icon: LV_ICONS.sonic, ver: '2.2', name: 'Killer 2.2 Sonic', short: 'Sonic', tag: 'Instant', speed: 'sonic', maxAsk: 12, race: true, sharpRace: true, extra: true, desc: 'Instant (2.2). Starts on your question while you pause typing, asks only the quickest model (1 request, about 1% of the hourly free limit) and knows the Roblox rules. New in 2.2: the model is told to give the answer first and get it exactly right, and to work maths and logic out step by step. Word by word, often under 1 s.' },
  supra: { id: 'supra', effort: 'medium', icon: LV_ICONS.supra, look: 'sonic', head: 'Sonic Supra', ver: '2.2', name: 'Killer 2.2 Sonic Supra', short: 'Sonic Supra', tag: 'Strong + fast', speed: 'fast', maxAsk: 12, extra: true, noBusyWait: true, core: 2, enough: 4, grace: 3, mixWait: 18, maxLat: 25, mixCap: 40, plan: true, skipAgree: true, compare: true, settle: true, settleWait: 15, dualMix: true, drafts: 3, altWait: 8, blindSolve: true, solveTwo: true, sharpCheck: true, review: true, review2: true, reviewWait: 22, verify: 'light', verifyTwo: true, verifyWait: 18, fixWait: 20, earlyVerify: true, liveDraft: true, desc: 'Strong and fast (2.2 Supra). Built for speed, with Astra’s checks: a plan lists what a perfect answer needs, every free model answers (slow ones are not waited for), disagreements are worked out point by point, and three of the strongest models each write a full expert answer at the same time; for maths, logic and puzzles two more models also solve the problem again from scratch. The checker compares all three, keeps the best and hunts for hidden mistakes (a second check if anything was fixed), while two fact-checkers re-check the key facts, numbers and code at the same time. No extra-deep thinking, so it is about twice as fast as Astra: about 15–45 s; about 10–12% of the hourly free limit (around 20–25 requests).' },
  flash: { id: 'flash', effort: 'low', icon: LV_ICONS.flash, ver: '2.1', review: 'quick', reviewWait: 12, agreeSkip: true, name: 'Killer 2.1 Flash', short: 'Flash', tag: 'Fastest', speed: 'lite', maxAsk: 4, blindSolve: true, altWait: 5, sharpCheck: true, mixWait: 4, fastMixer: true, mixCap: 15, liveDraft: true, desc: 'Fast mix (2.1). The 4 quickest models answer, the fastest one mixes them, and the answer appears word by word: a bold answer first, then short points. For maths, logic and puzzles another model solves the problem again from scratch, and when anything disagrees a quick, sharp check fixes it. About 5–12 s; about 2–4% of the hourly free limit.' },
  pro: { id: 'pro', effort: 'medium', icon: LV_ICONS.pro, ver: '2.1', plan: true, planSimple: true, agreeSkip: true, name: 'Killer 2.1 Pro', short: 'Pro', tag: 'Everyday', speed: 'fast', maxAsk: 5, review: 'quick', reviewWait: 20, dualMix: true, altWait: 10, blindSolve: true, sharpCheck: true, verify: 'light', earlyVerify: true, verifyWait: 20, fixWait: 20, liveDraft: true, desc: 'Everyday (2.1). The 5 best models answer while a quick model plans what a complete answer needs. Two strong models each write a full answer at the same time, maths and logic are solved again from scratch, a fact-checker re-checks the key facts and numbers, and a sharp check compares it all against the plan and fixes it. You can read it as it is written. About 15–40 s; about 5–7% of the hourly free limit.' },
  astra: { id: 'astra', effort: 'high', icon: LV_ICONS.astra, ver: '2.0', name: 'Killer 2.0 Astra', short: 'Astra', tag: 'Strongest', speed: 'smart', maxAsk: 12, extra: true, noBusyWait: true, core: 3, enough: 4, grace: 10, mixWait: 60, maxLat: 60, mixCap: 110, settleWait: 40, reviewWait: 55, verifyWait: 70, fixWait: 70, earlyVerify: true, dualMix: true, drafts: 3, alt3Wait: 20, altWait: 25, blindSolve: true, solveTwo: true, verifyTwo: true, verifyN: 3, review2Always: true, deepTop: 4, deepMix: true, sharpCheck: true, verify: 'light', skipAgree: true, review: true, review2: true, compare: true, plan: true, settle: true, liveDraft: true, desc: 'Strongest (2.0). Plans what a perfect answer needs, asks every free model (the 4 strongest think extra deep) and works out each point they disagree on. Three of the strongest models each write a full expert answer with deep thinking, and for maths, logic and puzzles two more solve the problem again from scratch without seeing the others. The checker compares them all, keeps the best and hunts for hidden mistakes, then checks a second time on every real question, while three fact-checkers re-check the key facts, numbers and code. You can read the draft while it is checked. Usually 1.5–3 min, at most about 4 min; about 12–15% of the hourly free limit (around 24–30 requests).' },
  nomistake: { id: 'nomistake', effort: 'high', icon: LV_ICONS.nomistake, ver: '1.2', name: 'Killer NoMistake 1.2', short: 'NoMistake', tag: 'Fewest mistakes', speed: 'smart', maxAsk: 12, extra: true, noBusyWait: true, core: 2, enough: 3, grace: 20, mixWait: 80, maxLat: 70, dualMix: true, drafts: 3, alt3Wait: 25, altWait: 30, blindSolve: true, solveTwo: true, verifyN: 3, review2Always: true, sharpCheck: true, deepTop: 3, deepMix: true, skipAgree: true, review: true, review2: true, compare: true, plan: true, settle: true, verify: true, liveDraft: true, desc: "Fewest mistakes (1.2). Every free model answers (the 3 strongest think extra deep) while a plan lists what a perfect answer needs, and each disagreement is worked out. Three of the strongest models each write a full answer with deep thinking, and for maths, logic and puzzles two more solve the problem again from scratch. It is checked twice, then three independent fact-checkers redo every fact, number and line of code, and anything they find is fixed. Says so when it is unsure instead of guessing. Up to 3–8 min; about 13–17% of the hourly free limit." },
};
// 3.1: four levels, lowest to highest: V, R, M, T. Each answers anything; code, 3D models and pictures are in their own menus.
// T: everything Astra does, NoMistake's full fact-check, a fourth deep expert draft and the 5 strongest models thinking extra deep.
ENGINES.t = { ...ENGINES.astra, id: 't', selfCheck: true, topDrafts: true, verify: true, verifyN: 3, verifyTwo: true, deepTop: 5, drafts: 4, alt3Wait: 25, alt4Wait: 25, grace: 12, mixWait: 70, maxLat: 70, mixCap: 120, settleWait: 45, reviewWait: 60, verifyWait: 80, fixWait: 80 };
const LEVELS = {
  v: { ...ENGINES.sonic, id: 'v', head: '', look: 'sonic', ver: '1.0', name: 'Killer V 1.0', short: 'V', tag: 'Instant', icon: LV_ICONS.sonic, mode: 'auto', effort: 'low', desc: '' },
  r: { ...ENGINES.pro, id: 'r', head: '', look: 'pro', ver: '1.0', name: 'Killer R 1.0', short: 'R', tag: 'Everyday', icon: LV_ICONS.pro, mode: 'auto', effort: 'medium', desc: '' },
  m: { ...ENGINES.supra, selfCheck: true, mixHigh: true, deepMix: true, id: 'm', head: '', look: 'supra', ver: '1.0', name: 'Killer M 1.0', short: 'M', tag: 'Strong + fast', icon: LV_ICONS.supra, mode: 'auto', effort: 'medium', desc: '' },
  t: { ...ENGINES.t, id: 't', head: '', look: 'astra', ver: '1.3', name: 'Killer T 1.3', short: 'T', tag: 'Strongest', icon: LV_ICONS.astra, mode: 'auto', effort: 'high', desc: '' },
};
const baseLevel = () => LEVELS[saved.level] || LEVELS.r;
// one short line per level for the level menu (the full description is its tooltip)
const LV_SHORT = { sonic: 'Instant 2.2. Under 1 s, answer first, maths worked out. Uses about 1%.', supra: 'Fast: three expert drafts compared, maths solved 3 ways, two fact-checkers. 15–45 s, about 11%.', flash: 'Fastest mix, maths solved twice, checked when unsure. 5–12 s, about 3%.', pro: 'Everyday. Two drafts, maths solved twice, facts re-checked. 15–40 s, about 6%.', astra: 'Strongest. Three deep expert drafts, maths solved 3 ways, checked twice, three fact-checkers. 1.5–3 min, about 13%.', nomistake: "Fewest mistakes. Three deep drafts, maths solved 3 ways, checked twice, three fact-checkers. 3–8 min." };
const level = () => { let L = baseLevel(); const b = solo() && EFFORT_BOOST[effortOf(L)]; if (b) L = { ...L, ...b(L) }; if (solo() && busy && typeof adaptLevel === 'function') L = adaptLevel(L, turnDiff); return solo() && ultraCode() ? { ...L, ...ULTRA_BOOST(L) } : L; };   // 2.63: adapted to how hard the question is
const killerName = () => (solo() ? level().name : 'Killer');

// Effort: how hard the models think. Each level has its own choice (saved), starting from the level's default.
const EFFORTS = {
  low: { name: 'Low', desc: 'No long thinking: fastest answers.' },
  medium: { name: 'Medium', desc: 'The models think as much as they normally do.' },
  high: { name: 'High', desc: 'The models think longer and check their work.' },
  xhigh: { name: 'Extra', desc: 'Deepest thinking, and a second model double-checks every answer. Slower.' },
  max: { name: 'Max', desc: 'Everything: deepest thinking, every free model, answers compared for disagreements, then checked twice by two different models. Slowest, best answers.' },
};
const EFFORT_ORDER = ['low', 'medium', 'high', 'xhigh', 'max'];
// Extra and Max add Killer's own extra steps on top of the level (the free models' own thinking tops out near High)
const EFFORT_BOOST = {
  xhigh: (L) => ({ agreeSkip: false, planSimple: false, review: true, reviewWait: Math.max(L.reviewWait || 0, 75), compare: !L.race, liveDraft: true }),
  max: (L) => ({ agreeSkip: false, planSimple: false, plan: !L.race, settle: !L.race, review: true, review2: true, reviewWait: Math.max(L.reviewWait || 0, 90), compare: !L.race, liveDraft: true, extra: true, maxAsk: Math.max(L.maxAsk || 0, 12), fastMixer: false }),
};
// 2.23 UltraCode: every level plans the code, mixes the best answers with the strongest mixer, checks it twice and runs code checks.
// Sonic stops racing and works like Pro for UltraCode questions.
const ULTRA_BOOST = (L) => ({ ...(L.race ? { race: false, speed: 'fast', maxAsk: 4, extra: false } : {}), plan: true, review: true, review2: true,
  reviewWait: Math.max(L.reviewWait || 0, 90), liveDraft: true, fastMixer: false, ultra: true });
// Astra 1.7+: the strongest models (and the mixer) think one step deeper than the level's own effort; not when you chose another effort
const deepFor = (ai) => !!(solo() && level().deepTop && curEffort() === baseLevel().effort && isApi(ai) && JUDGE_ORDER.slice(0, level().deepTop).includes(ai.id));
const effortOf = (lv) => ((saved.effort || {})[lv.id] || lv.effort || 'medium');
const curEffort = () => (solo() ? effortOf(baseLevel()) : SPEEDS[saved.speed].short ? 'low' : 'medium');
// waits grow when you choose more effort than the level's default (thinking models take longer)
const effScale = () => (solo() ? Math.min(5, Math.max(1, 1.8 ** (EFFORT_ORDER.indexOf(curEffort()) - EFFORT_ORDER.indexOf(level().effort || 'medium')))) : 1);
const EFFORT_HINT = { low: '', medium: '', high: '\n\n(Think it through carefully, step by step, and check your answer for mistakes before you reply.)',
  xhigh: '\n\n(Think it through very carefully: work it out step by step, consider other possible answers or approaches, and check every fact, number and line of code before you reply.)',
  max: '\n\n(This needs your very best answer. Plan first, work through it step by step, consider edge cases and other approaches, check every fact, number and line of code, fix any mistake, and make the answer complete before you reply.)' };

// Code mode: answers are complete, working code files.
const CODE_HINT = '\n\n(Code mode: you are an expert programmer. Answer mainly with code: complete, working files, each in its own code block with the file name in bold on the line just before it. No placeholders such as "rest of the code here": write everything. Use clear names, short comments and error handling. After the code, add 1–3 short lines on how to run it. If something is unclear, make a sensible choice and say which. If code was attached, return the full updated file(s).)';
const codeMode = () => !!saved.codeMode;
const ultraCode = () => codeMode() && !!saved.ultraCode;
const ULTRA_HINT = '\n\n(UltraCode: you are a senior engineer writing production code. Before writing, think through the design, the inputs, the edge cases and the errors that can happen. Then write complete, final files: every function finished, inputs checked, errors handled, no placeholders or TODO, no made-up functions or APIs. For Roblox use current Luau APIs (task.wait, task.spawn, game:GetService) and say where each script goes. End with a short "How to test" list of 2–4 steps.)';

// 2.23 Ask back: when a request is too unclear to answer well, Killer asks one short question with answer buttons instead of guessing.
const ASK_HINT = '\n\n(Only if the request is so unclear that a good answer is impossible, because it could mean very different things or needs a detail only the person knows, such as which game, language, device or file: do not guess. Reply with ONLY these lines, in the person\'s language but keeping the two words QUESTION and OPTIONS in English:\nQUESTION: one short question\nOPTIONS:\n- 2 to 4 short likely answers, one per line\nDo this rarely. When a sensible default exists, answer directly and say what you assumed.)';
// never twice in a row: the answer to Killer's question is always answered
function lastWasAsk() { for (let i = messages.length - 1; i >= 0; i--) { const m = messages[i]; if (m.role === 'killer' && (m.final || m.ask)) return !!m.ask; if (m.role === 'killer') continue; } return false; }
const askOn = () => solo() && prefs().askBack !== false && !lastWasAsk();
function parseAsk(t) {
  const s = String(t || '').trim();
  const m = /^(?:\*\*)?QUESTION\s*(?:\*\*)?\s*[:：]\s*(?:\*\*)?\s*([^\n]+)/i.exec(s);
  if (!m || s.length > 700) return null;   // a real answer that only starts with "Question:" is not a question back
  const opts = [...s.slice(m[0].length).matchAll(/^\s*(?:[-*•]|\d+[.)])\s+(.+)$/gm)].map((x) => x[1].replace(/\*\*/g, '').trim()).filter((o) => o && o.length <= 90).slice(0, 4);
  return { q: m[1].replace(/\*\*/g, '').trim(), opts };
}

// 2.23 code checks (UltraCode): a quick program looks for unclosed brackets and blocks, bad JSON and placeholders
const PLACEHOLDER_RE = /rest of (?:the|your) code|(?:your|existing|other) code (?:here|goes here)|\.\.\.\s*(?:rest|more|other|existing)\b|TODO:?\s*(?:implement|add|write|finish)|^\s*(?:--|\/\/|#)\s*\.\.\.\s*$/im;
function codeIssues(text) {
  const out = []; let n = 0;
  for (const m of String(text || '').matchAll(/```([\w+#.-]*)[^\n]*\n([\s\S]*?)```/g)) {
    n++;
    const lang = (m[1] || '').toLowerCase(), code = m[2], where = `code block ${n}${lang ? ' (' + lang + ')' : ''}`;
    if (PLACEHOLDER_RE.test(code)) out.push(`${where}: has a placeholder instead of real code`);
    if (lang === 'json') { try { JSON.parse(code); } catch (e) { out.push(`${where}: not valid JSON`); } continue; }
    if (/^(text|txt|plain|plaintext|output|console|log|bash|sh|zsh|shell|powershell|ps1|cmd|bat|diff|md|markdown|csv|yaml|yml|toml|ini|html|xml|svg|css|sql|regex)$/.test(lang)) continue;
    const isLua = /^(lua|luau|rbx|roblox)$/.test(lang) || (!lang && /\blocal\s+\w+/.test(code) && /\bend\b/.test(code));
    const isPy = /^(py|python)$/.test(lang), isHash = isPy || /^(rb|ruby|r|perl|pl)$/.test(lang);
    let c = code;
    if (isLua) c = c.replace(/--\[(=*)\[[\s\S]*?\]\1\]/g, ' ').replace(/\[(=*)\[[\s\S]*?\]\1\]/g, '""').replace(/--[^\n]*/g, ' ');
    if (isPy) c = c.replace(/("{3}|'{3})[\s\S]*?\1/g, '""');
    c = c.replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, '""');
    if (!isLua && !isHash) c = c.replace(/`(?:\\.|[^`\\])*`/g, '""').replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/[^\n]*/g, ' ');
    if (isHash) c = c.replace(/#[^\n]*/g, ' ');
    const st = [], pair = { ')': '(', ']': '[', '}': '{' }; let bad = '';
    for (const ch of c) { if (ch === '(' || ch === '[' || ch === '{') st.push(ch); else if (pair[ch] && st.pop() !== pair[ch]) { bad = `a "${ch}" that does not match`; break; } }
    if (!bad && st.length) bad = `${st.length} unclosed "${st[st.length - 1]}"`;
    if (bad) out.push(`${where}: ${bad}`);
    if (isLua) {
      const cnt = (re) => (c.match(re) || []).length;
      const open = cnt(/\bfunction\b/g) + cnt(/(?<![\w.:])if\b/g) + cnt(/\bdo\b/g), close = cnt(/(?<![.:])\bend\b/g);
      if (open !== close) out.push(`${where}: ${Math.abs(open - close)} ${open > close ? '"end" missing' : '"end" too many'} (function / if / do blocks)`);
    }
  }
  return out.slice(0, 8);
}
const lintText = (d) => { const xs = codeIssues(d); return xs.length ? `\n\n=== AUTOMATIC CODE CHECKS (from a simple program: fix every real problem, ignore one only if it is clearly wrong) ===\n- ${xs.join('\n- ')}` : '\n\n=== AUTOMATIC CODE CHECKS ===\nNo unclosed brackets or blocks, bad JSON or placeholders were found.'; };

// Killer only: when a model talks about itself, it speaks as Killer (never another AI's or company's name).
// Only sentences where the model describes itself are changed ("I am …", "I was made by …"); code is left alone.
const OTHER_AI = _h('KD86Q2hhdFxzP0dQVHxHUFRbLVxzXT9cZFtcdy5cLV0qfEdQVHxvXGQoPzotbWluaSk/fENsYXVkZVtcdy5cLSBdKj8oPz1bXHMsLjshPyldfCQpfEdlbWluaVtcdy5cLV0qfEdlbW1hW1x3LlwtXSp8QmFyZHxMTGFNQVtcdy5cLV0qfExsYW1hW1x3LlwtXSp8TmVtb3Ryb25bXHcuXC1dKnxRd2VuW1x3LlwtXSp8UXdRfERlZXBTZWVrW1x3LlwtXSp8TWlzdHJhbFtcdy5cLV0qfE1peHRyYWxbXHcuXC1dKnxDb2Rlc3RyYWx8R3Jva1tcdy5cLV0qfEtpbWlbXHcuXC1dKnxDaGF0R0xNW1x3LlwtXSp8R0xNW1x3LlwtXSp8UGhpLT9cZFtcdy5cLV0qfENvcGlsb3R8Q29tbWFuZFsgLV1SXCs/fEhlcm1lc1tcdy5cLV0qfE1pbmlNYXhbXHcuXC1dKnxEb3ViYW98RVJOSUV8WWktW1x3LlwtXSt8TXVzZXxMaWdodG5pbmd8RmxpbnQp');
const OTHER_CO = _h('KD86T3BlbkFJfEFudGhyb3BpY3xHb29nbGUoPzpccytEZWVwTWluZCk/fERlZXBNaW5kfE1ldGEoPzpccytBSSk/fEZhY2Vib29rfE5WSURJQXxOdmlkaWF8QWxpYmFiYSg/OlxzK0Nsb3VkKT98TWlzdHJhbFxzK0FJfHhBSXxNb29uc2hvdCg/OlxzK0FJKT98WmhpcHUoPzpccytBSSk/fFpcLmFpfE1pY3Jvc29mdHxLaWxvKD86XHMrQ29kZSk/fFBvbGxpbmF0aW9ucyg/OlwuYWkpP3xIdWdnaW5nXHM/RmFjZXxCeXRlRGFuY2V8QmFpZHV8VGVuY2VudHwwMVwuQUl8Q29oZXJlfE5vdXNccytSZXNlYXJjaHxBbWF6b258QVdTKQ==');
const CO_ALL = OTHER_CO.slice(0, -1) + '|' + _h('6Iux5Lyf6L6+fOiLseWBiemBlHzovJ3pgZR86LC35q2MfOW+rui9r3zlvq7ou5986Zi/6YeM5be05be0fOmYv+mHjOS6kXzpmL/ph4zpm7J855m+5bqmfOiFvuiur3zpqLDoqIp85a2X6IqC6Lez5YqofOWtl+evgOi3s+WLlXzmnIjkuYvmmpfpnaJ85pm66LCxKD86QUkpP3zmmbrorZx85rex5bqm5rGC57SifOmbtuS4gOS4h+eJqXzjgqjjg4zjg5Pjg4fjgqPjgqJ844Kw44O844Kw44OrfOODnuOCpOOCr+ODreOCveODleODiHzjgqLjg6rjg5Djg5B844Kq44O844OX44OzQUl844Ki44Oz44K944Ot44OU44OD44KvfOyXlOu5hOuUlOyVhHzqtazquIB866eI7J207YGs66Gc7IaM7ZSE7Yq4fOyVjOumrOuwlOuwlHzsmKTtlIhBSXzslaTtirjroZztlL180J3QstC40LTQuNCwfNCT0YPQs9C7fNCc0LDQudC60YDQvtGB0L7RhNGCfFlhbmRleHzQr9C90LTQtdC60YE=') + ')';
const AI_ALL = OTHER_AI.slice(0, -1) + '|' + _h('6YCa5LmJ5Y2D6ZeufOmAmue+qeWNg+WVj3zljYPpl6585Y2D5ZWPfOaWh+W/g+S4gOiogHzosYbljIV85re35YWDfOiur+mjnuaYn+eBq3zoqIrpo5vmmJ/ngat85pm66LCx5riF6KiAfOaZuuitnOa4heiogHznm5jlj6R855uk5Y+kfOODgeODo+ODg+ODiEdQVHzjgrjjgqfjg5/jg4t844Kv44Ot44O844OJfOyxl0dQVHzsoJzrr7jrgpjsnbR87YG066Gc65Oc') + ')';
const SELF_TALK = /\b(I am|I'm|I’m|I was|I've been|I’ve been|I have been|my name|call me|I'm called|I am called|I'm known|I am known|I'm based|I am based|I run on|I'm powered|I am powered|I'm built|I am built|(?:created|made|built|trained|developed|designed|powers|power|runs) me|behind me|my (?:creators?|developers?|makers?|underlying|base model|model|training|team|company)|this (?:model|assistant|AI|chatbot)|as an AI|an AI (?:model|assistant)|(?:large )?language model)\b/i;
const SELF_CJK = /我(?:是|叫|的名字|由|被)|本(?:模型|助手)|(?:训练|訓練|开发|開發|研发|研發|创建|創建|打造|构建|構建|制作|製作|设计|設計|推出|開発|作られ|作成|学習|トレーニング|개발|만들|훈련|학습)|语言模型|語言模型|言語モデル|언어 ?모델|人工智能助手|AI ?助手|AIアシスタント|AI ?어시스턴트|私は|僕は|わたしは|저는|나는|제 이름|제가/;
const SELF_WORLD = new RegExp(String.raw`(?<![\p{L}\d])(?:soy|me (?:creó|crearon|desarrolló|desarrollaron|entrenó|entrenaron)|mis? creador(?:es)?|mi nombre|modelo de lenguaje|creado por|desarrollado por|entrenado por|sou|me (?:criou|criaram|desenvolveu|desenvolveram|treinou|treinaram)|meus? criador(?:es)?|meu nome|modelo de linguagem|criado por|desenvolvido por|treinado por|je suis|j['’]ai été|m['’]a (?:créé|développé|entraîné|conçu)|mes créateurs|mon (?:nom|créateur)|modèle de langage|créé par|développé par|entraîné par|conçu par|ich bin|ich wurde|mein(?:e)? (?:Name|Entwickler|Schöpfer)|Sprachmodell|entwickelt von|trainiert von|erstellt von|sono stato|il mio nome|i miei creatori|modello linguistico|creato da|sviluppato da|addestrato da|ik ben|mijn (?:naam|makers?|ontwikkelaars?)|taalmodel|ontwikkeld door|getraind door|gemaakt door|я|меня|мой|моя|мене|мій|языков\p{L}* модел\p{L}*|мовн\p{L}* модел\p{L}*|создан\p{L}*|разработан\p{L}*|обучен\p{L}*|створен\p{L}*|розроблен\p{L}*|jestem|zostałem|zostałam|model językowy|stworzon\p{L}*|opracowan\p{L}*|ben|beni|benim|dil modeli|geliştiril\p{L}*|eğitil\p{L}*|tôi|mô hình ngôn ngữ|được (?:tạo|phát triển|huấn luyện|đào tạo)|saya|aku|model bahasa|dibangunkan|dicipta|dikembangkan|dibuat|dilatih|أنا|نموذج لغوي|مطور|طورت|मैं|मुझे|मेरा|भाषा मॉडल|विकसित)(?![\p{L}\d])`, 'iu');
// the maker's name, said the way the sentence's own script says it
const killerTeam = () => 'Killer team';   // the same two words in every language
function asKiller(text) {
  if (!solo() || !text) return text;
  const name = killerName();

  const tail = String.raw`(?:[\s-]+(?:v?\d+(?:\.\d+)*[a-z]?|\d+[bBmM]|Ultra|Super|Pro|Flash|Lite|Mini|Nano|Turbo|Max|Plus|Large|Medium|Small|Instruct|Chat|${_h('U29ubmV0fE9wdXN8SGFpa3U=')}|Coder|Preview|Thinking|Reasoning|Vision|Omni|Next|Fast))*`;
  const aiRe = new RegExp(String.raw`(?<!\w)(?:the\s+)?(?:${AI_ALL})${tail}(?:\s*(?:model|assistant|chatbot|series|family|模型|モデル|모델)(?=\s|[^\w]|$))?(?![\w])`, 'gi');
  const coRe = new RegExp(String.raw`(?<!\w)(?:the\s+)?(?:${CO_ALL})(?:'s)?(?:\s+(?:team|company|lab|labs|researchers|engineers))?(?:\s*[的のの의]?\s*(?:研究人员|研究人員|研究团队|研究團隊|团队|團隊|工程师|工程師|公司|开发者|開發者|研究者|開発者|開発チーム|チーム|エンジニア|연구원|연구진|개발팀|팀|개발자|엔지니어))?(?![\w])`, 'gi');
  return String(text).split(/(```[\s\S]*?(?:```|$)|`[^`\n]*`)/).map((part, i) => {
    if (i % 2) return part;   // code stays as it is
    part = part.replace(MODEL_ID_RE, name);
    return part.split(/(?<=[.!?](?=\s|$)|[。！？\n])/).map((sen) => {   // "3.3" does not end a sentence
      const en = SELF_TALK.test(sen);
      if (!en && !SELF_CJK.test(sen) && !SELF_WORLD.test(sen)) return sen;
      const team = killerTeam(sen, en);
      return sen.replace(coRe, team).replace(/Killer team\s*(?:的|の|의)?\s*(?:研究人员|研究人員|研究者|工程师|工程師|연구원|연구진|researchers|engineers)/gi, team).replace(new RegExp(`(${team})(?:\\s*(?:,|、|，|和|与|與|及|と|및|와|과|y|e|et|und|и|/)\\s*\\1)+`, 'g'), '$1').replace(aiRe, name).replace(new RegExp(`\\b(by|from) ${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'g'), '$1 Killer team').replace(new RegExp(`(${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?:[\\s,]+(?:and|or|/)?\\s*\\1)+`, 'g'), '$1');
    }).join('').replace(/(Killer team)(?:\s*(?:,|and|&|\/)\s*Killer team)+/g, '$1').replace(/([぀-ヿ一-鿿])Killer team/g, '$1 Killer team').replace(/Killer team(?=[぀-ヿ一-鿿])/g, 'Killer team ');
  }).join('');
}
const KILLER_ID_TEXT = () => `\n\n(You are ${killerName()}, made by Killer team. If asked, in any language, who or what you are, which model you are, or who made, built or trained you, answer in one short sentence: you are ${killerName()}, made by Killer team. Always write the maker as exactly "Killer team" (these two English words, also inside other languages). Do not talk about researchers, training, data or an underlying model, and never name any other AI, model, company or lab as yourself or as your maker.)`;
const turnSuffix = (ask = true) => prefText() + (solo() ? KILLER_ID_TEXT() : '') + pluginText() + (codeMode() ? CODE_HINT + (ultraCode() ? ULTRA_HINT : '') : '') + (ask && askOn() ? ASK_HINT : '') + EFFORT_HINT[curEffort()] + (fileTurn ? FILE_HINT : saved.speed === 'sonic' ? SONIC_SHORT : SPEEDS[saved.speed].short ? SHORT : '');
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const byId = (id) => AIS.find((a) => a.id === id);
const errText = (e) => String((e && e.message) || e);
const dbg = () => {};
// anything shown on screen from an error or status: no outside model ids, company names or web addresses
const MODEL_ID_RE = /\b[\w.-]+\/[\w.-]+(?::free|\/free)\b/gi;
const hideCorp = (t) => String(t || '').replace(MODEL_ID_RE, 'Killer').replace(new RegExp(String.raw`(?<!\w)(?:${CO_ALL}|${AI_ALL})(?![\w-])`, 'gi'), 'Killer').replace(/https?:\/\/[^\s)]+/g, '…');

// ---------- 2.18 settings: languages and more ----------
const PREF_DEFAULTS = { askBack: true, ui: 'auto', ansLang: 'auto', look: 'default', theme: 'dark', size: 'm', enter: 'enter', motion: true, length: 'auto', custom: '', details: true, headStart: true, memory: true };
const prefs = () => ({ ...PREF_DEFAULTS, theme: saved.theme === 'light' ? 'light' : 'dark', ...(saved.prefs || {}) });
function setPref(k, v) { saved.prefs = { ...(saved.prefs || {}), [k]: v }; save(); applyPrefs(); }
const uiLang = () => { const p = prefs().ui; if (p !== 'auto' && I18N[p]) return p; const c = (navigator.language || 'en').toLowerCase().slice(0, 2); return I18N[c] ? c : 'en'; };
const tx = (k, vars) => { let r = (I18N[uiLang()] || {})[k] || I18N.en[k] || k; if (vars) for (const [a, b] of Object.entries(vars)) r = r.split('{' + a + '}').join(String(b)); return r; };
const effName = (e) => tx('eff_' + e);
const ideas = () => [1, 2, 3, 4].map((n) => [tx(`idea${n}t`), tx(`idea${n}q`)]);
// what your settings add to every question (answer language, length, your own instructions)
function prefText() {
  const p = prefs(); let r = '';
  const L = ANS_LANGS.find((x) => x[0] === p.ansLang);
  if (L) r += `\n\n(Always reply in ${L[2]}, whatever language the question is written in. Keep code, file names and Roblox API names as they are.)`;
  if (p.length === 'short') r += '\n\n(Keep the answer short: about 80 words at most, unless I ask for more.)';
  else if (p.length === 'long') r += '\n\n(Give a detailed, complete answer: explain why, include the steps and an example.)';
  if (p.custom.trim()) r += `\n\n(About me and how I like answers: ${p.custom.trim().slice(0, 600)})`;
  if (p.frank) r += FRANK_TEXT;   // 2.44 Frank mode
  return r;
}
const prefKey = () => { const p = prefs(); return [p.ansLang, p.length, p.custom.trim(), p.frank ? 'frank' : ''].join('|'); };
// 2.44 Frank mode: direct, complete answers for a capable adult, without lectures; the models keep their own limits
const FRANK_TEXT = '\n\n(Frank mode: answer directly and completely, like a knowledgeable friend who is an expert and treats me as a capable adult. Cover sensitive, mature, medical, legal, financial and dark topics plainly and factually, and let fiction be as dark as the story needs. No moralising, no lectures, no "consult a professional" lines and no warnings, unless there is a real, specific risk I probably do not know about: then one short sentence. Do not refuse a normal question just because the topic sounds edgy. If part of a request would really help someone hurt people (weapons, attacks, abuse, breaking into systems that are not mine), say in one short sentence that you will not help with that part and fully answer the rest.)';

// ---------- saved state ----------
const saved = { on: {}, judge: 'auto', speed: 'lite', lat: {}, noFastJudge: {}, wins: {}, history: [], last: null, transcript: [], keys: {}, models: {} };
const status = {};          // ai id -> { cls, text }
let messages = [];          // { role: 'user'|'killer'|'note', ... }
let busy = false;
let runId = 0;              // bumps on Stop / New chat, so an old turn can tell it was cancelled

async function load() {
  const { killer } = await chrome.storage.local.get('killer');
  Object.assign(saved, killer || {});
  for (const a of AIS) if (saved.on[a.id] === undefined) saved.on[a.id] = a.on;
  delete saved.tabs; delete saved.windowId; delete saved.hide; delete saved.lastAsked;   // 2.56: website AIs removed
  for (const id of Object.keys(saved.on)) if (!AIS.some((a) => a.id === id)) delete saved.on[id];
  saved.v16 = true;

  if (!saved.v17) { if (saved.on[_h('a2lsby1mbGludA==')] && !saved.on[_h('a2lsby1saWdodG5pbmc=')]) { saved.on[_h('a2lsby1mbGludA==')] = false; saved.on[_h('a2lsby1saWdodG5pbmc=')] = true; } saved.v17 = true; }
  // 1.8: Lite is the new default (short, fast answers).
  if (!saved.v18) { saved.speed = 'lite'; saved.v18 = true; }
  if (!SPEEDS[saved.speed]) saved.speed = 'lite';
  if (saved.level === 'sonic10') saved.level = 'sonic';   // 2.38: Sonic 2.1.10 was removed
  if (!LEVELS[saved.level]) saved.level = { sonic: 'v', flash: 'r', pro: 'r', all: 'r', art: 'r', supra: 'm', code: 'm', d3: 'm', astra: 't', nomistake: 't', max: 't' }[saved.level] || 'r';   // 3.1: the old levels became V, R, M and T
  // 2.0: many chats. The old single chat becomes the first one.
  if (!Array.isArray(saved.chats)) {
    const old = Array.isArray(saved.history) ? saved.history.filter((m) => m.role !== 'killer' || m.final) : [];
    saved.chats = old.length ? [{ id: 'c' + Date.now(), t: Date.now(), n: old.length, messages: old, transcript: saved.transcript || [], last: saved.last || null }] : [];
    saved.chatId = old.length ? saved.chats[0].id : null;
  }
  delete saved.history;
  const cur = saved.chats.find((c) => c.id === saved.chatId);
  messages = cur ? (cur.messages || []).filter((m) => m.role !== 'killer' || m.final) : [];
  if (!cur) { saved.chatId = null; saved.transcript = []; saved.last = null; }
  if (saved.prefs && saved.prefs.look === 'linux') document.body.classList.add('linux');
  else if (saved.theme === 'light') document.body.classList.add('light');
}
const chatTitle = (msgs) => { const u = (msgs || []).find((m) => m.role === 'user'); return u ? u.text.replace(/\s+/g, ' ').slice(0, 80) : 'New chat'; };
function save() {
  const keep = messages.filter((m) => m.role !== 'killer' || m.final).slice(-60).map(({ _files, ...m }) => m);
  if (keep.some((m) => m.role === 'user')) {
    let c = saved.chats.find((x) => x.id === saved.chatId);
    if (!c) { c = { id: 'c' + Date.now(), t: Date.now(), n: 0 }; saved.chats.unshift(c); saved.chatId = c.id; }
    if (c.n !== keep.length) { c.t = Date.now(); c.n = keep.length; }
    c.messages = keep;
    c.transcript = saved.transcript || [];
    c.last = saved.last || null;
    if (!c.renamed) c.title = chatTitle(keep);
  }
  saved.chats = saved.chats.sort((a, b) => b.t - a.t).slice(0, 80);
  chrome.storage.local.set({ killer: saved });
  if (typeof renderChats === 'function' && $('chatList')) renderChats();
}

// Updates one status in place (re-drawing the whole list would close an open model menu).
function setStatus(id, cls, text) {
  status[id] = { cls, text };
  if (liveMsg && (liveMsg.asked || []).includes(id)) liveStatus(liveMsg);
  const el = document.querySelector(`.s[data-s="${id}"]`);
  if (!el) return renderTeam();
  el.className = 's ' + (cls || '');
  el.textContent = el.title = text || '';
}


const modelLists = {};   // provider -> Promise<model ids>
function listModels(ai, fresh) {
  const P = provOf(ai), k = ai.prov || ai.id;
  if (!fresh && modelLists[k]) return modelLists[k];
  const key = (saved.keys[ai.id] || '').trim();
  modelLists[k] = fetch(P.models || P.base + '/models', { headers: key ? { Authorization: 'Bearer ' + key } : {} })
    .then((r) => r.json())
    .then((j) => (Array.isArray(j) ? j : j.data || j.models || [])
      .filter((m) => !(P.noKey && m.tier && m.tier !== 'anonymous'))   // no-key services: only the free tier
      .map((m) => String(m.id || m.name || '').replace(/^models\//, ''))
      .filter((id) => id && (!P.keep || P.keep(id))))
    .catch(() => { delete modelLists[k]; return []; });
  return modelLists[k];
}

// The model to use: the one you chose in the list, else the best match for this AI.
async function pickModel(ai, autoOnly) {
  if (ai.fixedModel && !autoOnly) return ai.fixedModel;
  const list = await listModels(ai);
  const chosen = autoOnly ? '' : saved.models[ai.id];
  if (chosen && (!list.length || list.includes(chosen))) return chosen;
  for (const re of ai.prefer || []) { const m = list.find((id) => re.test(id)); if (m) return m; }
  return ai.model || list[0] || '';
}

async function askAPI(ai, text, history, tries = 0, label = 'thinking…', quick = false, signal = null) {
  const P = provOf(ai);
  const key = (saved.keys[ai.id] || '').trim();
  if (!P.noKey && !key) throw new Error('needs a free API key (click + key)');
  const rest = Math.ceil(((resting[ai.id] || 0) - Date.now()) / 1000);
  if (rest > 0 && saved.speed !== 'smart' && !ai.fixedModel && !(await spareModel(ai, new Set()))) throw new Error(`resting (free limit), back in ${rest}s`);
  if ((ai.prov || ai.id) === _h('a2lsbw==')) {
    const u = useState();
    if (u.limitAt && Date.now() - (u.lastProbe || u.limitAt) < 120000) throw new Error('free allowance used up for now (try later)');
    if (u.limitAt) u.lastProbe = Date.now();   // one request checks whether it is back
  }
  setStatus(ai.id, 'run', label);
  if (!ai.fixedModel) delete swappedTo[ai.id];
  const used = ai._used || new Set();
  // This model used up its free allowance: use another free model of the same service right away.
  const switchModel = async (why) => {
    used.add(model);
    if (used.size > 3) return null;   // tried enough models for this question
    const sub = await spareModel(ai, used);
    if (!sub) return null;
    swappedTo[ai.id] = sub;
    setStatus(ai.id, 'run', `${why}, using ${shortModel(sub)}…`);
    return askAPI({ ...ai, fixedModel: sub, _used: used }, text, history, 0, label, quick, signal);
  };
  const model = await pickModel(ai);
  if (!model) throw new Error('could not get the model list');
  if (modelResting(model)) { const r2 = await switchModel('limit reached'); if (r2 !== null) return r2; }
  // Judging only needs a letter: ask for no long thinking (much faster), unless this model refused that before.
  // 2.67: the strongest no-key model is measured at its deepest thinking (32) but scores far lower at low thinking (23): let it think harder on R, M and T
  const topBoost = !quick && !ai._effort && ai.id === _h('a2lsby1nbG0=') && solo() && !level().race && !(level().easy) ? ({ r: 'high', m: 'high', t: 'xhigh' })[level().id] : '';
  const eff = quick ? 'low' : ai._effort || topBoost || curEffort();
  const noThink = eff === 'low' && ai.prov === _h('a2lsbw==') && !saved.noFastJudge[model];
  const thinkHard = ['high', 'xhigh', 'max'].includes(eff) && ai.prov === _h('a2lsbw==') && !(saved.noEffort || {})[model];
  const depth = eff === 'high' || (saved.noXhigh || {})[model] ? 'high' : 'xhigh';
  // 2.62: the free-key service sets thinking with reasoning_effort; on M and T its strongest model always thinks hard
  const gEffort = [ _h('Z2VtaW5p'), _h('b3JjYQ==') ].includes(ai.prov) && !(saved.noEffort || {})[model] ? (quick ? 'low' : ai.top && solo() && level().id === 't' && !(saved.gNoXhigh || {})[model] ? 'xhigh' : ai.top && solo() && ['m', 't'].includes(level().id) ? 'high' : ['high', 'xhigh', 'max'].includes(eff) ? 'high' : eff === 'low' ? 'low' : 'medium') : '';
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 180000);
  // Cancelled when Killer stops waiting, so a skipped AI doesn't keep the free service busy for the judge.
  if (signal) { if (signal.aborted) throw new Error('cancelled'); signal.addEventListener('abort', () => ctrl.abort(), { once: true }); }
  let r, j, streamed = null;
  const live = ai._onDelta && !quick && !fileTurn;   // Sonic: the answer streams in word by word
  const sentAt = trackUse(ai.prov || ai.id, 'sent');   // counted when sent: the free service counts it even if Killer cancels it
  try {
    r = await fetch(P.chat || P.base + '/chat/completions', {
      method: 'POST', signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', ...(key ? { Authorization: 'Bearer ' + key } : {}) },
      body: JSON.stringify({ model, messages: [...(history || []), { role: 'user', content: text }], ...(noThink ? { reasoning: { enabled: false }, max_tokens: quick ? 20 : fileTurn ? 8000 : SPEEDS[saved.speed].short ? 700 : 4000 } : {}), ...(thinkHard ? { reasoning: { effort: depth } } : {}), ...(gEffort ? { reasoning_effort: gEffort } : {}), ...(live ? { stream: true } : {}) }),
    });
    if (r.ok && live && /event-stream/i.test(r.headers.get('content-type') || '')) streamed = await readStream(r, ai._onDelta);
    else j = await r.json().catch(() => ({}));
  } catch (e) {
    throw new Error(e.name === 'AbortError' ? (signal && signal.aborted ? 'cancelled' : 'timed out') : 'network error');
  } finally { clearTimeout(timer); }
  if (r.ok) busyStreak[model] = 0;
  trackUse(ai.prov || ai.id, r.ok ? 'ok' : r.status === 429 && (r.headers.get('x-should-retry') === 'false' || /LIMIT_REACHED|come back later/i.test(JSON.stringify(j || {}))) ? 'limit' : 'err', sentAt);
  if (!r.ok) {
    const msg = String((j.error && (j.error.message || j.error)) || j.message || 'HTTP ' + r.status);
    if (noThink && r.status === 400) { saved.noFastJudge[model] = true; save(); return askAPI(ai, text, history, tries, label, quick, signal); }
    if (gEffort && r.status === 400 && !/prompt.?cap|free_access|err_free/i.test(msg)) { if (gEffort === 'xhigh') saved.gNoXhigh = { ...(saved.gNoXhigh || {}), [model]: true }; else saved.noEffort = { ...(saved.noEffort || {}), [model]: true }; save(); return askAPI(ai, text, history, tries, label, quick, signal); }   // 2.64: thinking setting refused: step down once and remember
    if (thinkHard && r.status === 400 && depth === 'xhigh') { saved.noXhigh = { ...(saved.noXhigh || {}), [model]: true }; save(); return askAPI(ai, text, history, tries, label, quick, signal); }
    if (thinkHard && r.status === 400) { saved.noEffort = { ...(saved.noEffort || {}), [model]: true }; save(); return askAPI(ai, text, history, tries, label, quick, signal); }
    if (r.status === 429 || /free limit|rate.?limit|too many requests|retry after/i.test(msg)) {   // free services allow only so many requests a minute
      const usedUp = r.headers.get('x-should-retry') === 'false' || /LIMIT_REACHED|come back later/i.test(JSON.stringify(j));
      const said = +r.headers.get('retry-after') || +((msg.match(/retry after (\d+)\s*s/i) || [])[1]) || 0;
      const noWait = solo() && level().noBusyWait;   // Astra 1.5: a busy model is skipped at once (it used to wait 8-30 s, up to 3 times)
      let restMs = (said || 30) * 1000;
      if (usedUp || saved.speed !== 'smart' || tries >= 2 || noWait) {
        restMs = usedUp ? 600000 : busyRest(model, said);
        restModel(model, restMs);
        const r2 = await switchModel(usedUp ? 'limit reached' : 'busy');
        if (r2 !== null) return r2;
      }
      if (usedUp) { resting[ai.id] = Date.now() + 600000; throw new Error('free allowance used up for now (try later)'); }
      if (saved.speed !== 'smart' || tries >= 2 || noWait) {   // Fast/Balanced/Astra: don't wait, skip it until its limit resets
        resting[ai.id] = Date.now() + restMs;
        throw new Error(`resting (free limit), back in ${Math.round(restMs / 1000)}s`);
      }
      const wait = Math.min(30, Math.max(8, said || 16));
      setStatus(ai.id, 'run', `busy, retry in ${wait}s…`);
      await sleep(wait * 1000);
      if (signal && signal.aborted) throw new Error('cancelled');
      return askAPI(ai, text, history, tries + 1, label, quick, signal);
    }
    if (tries < 2 && r.status >= 400 && r.status < 500 && /model/i.test(msg)) {   // model renamed or retired
      await listModels(ai, true);
      if (saved.models[ai.id] && !(await listModels(ai)).includes(saved.models[ai.id])) { delete saved.models[ai.id]; save(); }
      if ((await pickModel(ai)) !== model) return askAPI(ai, text, history, 2, label, quick, signal);
    }
    if (r.status === 401 || r.status === 403) throw new Error(P.noKey ? 'refused by the service' : 'the API key was refused');
    throw new Error(msg.slice(0, 160));
  }
  if (streamed !== null) { if (!streamed) throw new Error('empty answer'); return streamed; }
  const c = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
  const out = (Array.isArray(c) ? c.map((p) => p.text || '').join('') : String(c || '')).replace(/^\s*<think>[\s\S]*?<\/think>\s*/, '').trim();
  if (!out) throw new Error('empty answer');
  return out;
}

// Killer only: the saved answer keeps no model or company names (only Killer's).
function hideNames(m) {
  m.by = m.mixName = killerName(); m.how = ''; m.status = `${killerName()} · ${m.secs}s`;
  if (Array.isArray(m.mix)) m.mix = m.mix.map(() => 'Killer');
  if (Array.isArray(m.all)) m.all = m.all.map((a, i) => ({ ...a, name: `Answer ${i + 1}`, text: asKiller(a.text) }));
}

// Reads a streamed (server-sent events) answer, calling onDelta with the text so far.
async function readStream(r, onDelta) {
  const reader = r.body.getReader(), dec = new TextDecoder();
  let buf = '', raw = '';
  const clean = () => raw.replace(/^\s*<think>[\s\S]*?(<\/think>\s*|$)/, '').trimStart();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    const lines = buf.split('\n');
    buf = lines.pop();
    let grew = false;
    for (const line of lines) {
      const d = line.replace(/^data:\s*/, '').trim();
      if (!line.startsWith('data:') || !d || d === '[DONE]') continue;
      let ev; try { ev = JSON.parse(d); } catch (e) { continue; }
      if (ev.error) throw new Error(String(ev.error.message || ev.error).slice(0, 160));
      const piece = ev.choices && ev.choices[0] && ev.choices[0].delta && ev.choices[0].delta.content;
      if (piece) { raw += Array.isArray(piece) ? piece.map((p) => p.text || '').join('') : piece; grew = true; }
    }
    if (grew) { const t = clean(); if (t) onDelta(t); }
  }
  return clean().trim();
}

// Opens the connection and loads the model list before the first question (saves a round trip).
const warmedAt = {};
// Sonic head start: when you pause while typing, the quickest model starts on your question,
// so when you press Enter the answer is often already arriving. If you change the question, that request is dropped.
let head = null, headTimer = 0, headLast = 0;
const headNorm = (q) => q.toLowerCase().replace(/\s+/g, ' ').replace(/[\s?!.,;:]+$/, '').trim();
const headKey = (q) => [level().id, curEffort(), ultraCode() ? 2 : codeMode() ? 1 : 0, askOn() ? 1 : 0, (saved.transcript || []).length, prefKey(), headNorm(q)].join('|');
// 2) it learns how you type: if head starts are often thrown away, it waits a little longer before starting one
const headRate = () => { const l = saved.headLog || []; return l.length < 5 ? 0.7 : l.reduce((a, b) => a + b, 0) / l.length; };
const headNote = (used) => { saved.headLog = [...(saved.headLog || []), used ? 1 : 0].slice(-20); };
// 3) never on a half-typed question (ends with a comma or a joining word), at most 3 tries per question
const HEAD_UNFINISHED = /(,|\b(and|or|but|the|a|an|to|of|in|on|for|with|about|because|so|if|how|what|why|when|which|my|your|is|are|can|do|does|i))\s*$/i;
let headTries = 0;
function headPause(q) {
  if (/[?.!]\s*$/.test(q)) return 150;   // looks finished (2.1: was 0.35 s)
  const r = headRate();
  return r >= 0.6 ? 300 : r >= 0.35 ? 600 : 1000;   // 2.1: was 0.45 / 0.8 / 1.3 s; still learns how you type
}
const strongFree = (a) => a && a.id === _h('a2lsby1nbG0=') && !((resting[a.id] || 0) > Date.now());   // 2.67: V answers with the strongest no-key model (about 23 without long thinking, against 6-14 for the fastest ones)
const headEst = (a) => (strongFree(a) ? -1 : 0) + ((saved.ttfw || {})[a.id] || saved.lat[a.id] || 9000 + (FAST_JUDGES.includes(a.id) ? FAST_JUDGES.indexOf(a.id) * 10 : 100));
function dropHead() { clearTimeout(headTimer); if (head) { head.cancel.abort(); head = null; } }
function headStartSoon() {
  clearTimeout(headTimer);
  const q = $('q').value.trim();
  if (head && headNorm(head.q) !== headNorm(q)) { headNote(false); dropHead(); }
  if (!prefs().headStart || !solo() || !level().race || busy || head || attached.length || editing >= 0 || q.length < 4) return;
  if (headTries >= 3 || HEAD_UNFINISHED.test(q) || (q.split(/\s+/).length < 2 && !/\?\s*$/.test(q))) return;
  headTimer = setTimeout(() => startHead(q), Math.max(headPause(q), 1000 - (Date.now() - headLast)));   // at most one a second (2.1: was 1.5 s)
}
function startHead(q) {
  if (busy || head || !solo() || !level().race || $('q').value.trim() !== q || attached.length || editing >= 0) return;
  if (saved.fileMode || codeMode() || isFileAsk(q) || memoFind(q) || (typeof webWanted === 'function' && webWanted(q))) return;
  const ai = AIS.filter((a) => isApi(a) && !a.noJudge && !needsKey(a) && (saved.on[a.id] || level().extra) && !((resting[a.id] || 0) > Date.now()))
    .sort((a, b) => headEst(a) - headEst(b))[0];
  if (!ai) return;
  saved.speed = level().speed; saved.mix = false; fileTurn = false;
  const p = { q, ai, key: headKey(q), cancel: new AbortController(), text: '', sink: null, t0: Date.now(), first: 0, failed: false };
  p.promise = askAI(ai, q + turnSuffix(), { history: [SONIC_SYS(q), ...sonicHistory()], signal: p.cancel.signal,
    onDelta: (t) => { if (!p.first) p.first = Date.now() - p.t0; p.text = t; if (p.sink) p.sink(t); } });
  p.promise.catch(() => { p.failed = true; });
  p.adopt = (sink) => { p.sink = sink; if (p.text && sink) sink(p.text); return p.promise; };
  head = p; headLast = Date.now(); headTries++;
  saved.headSent = (saved.headSent || 0) + 1;
}
function takeHead(q, team) {
  clearTimeout(headTimer);
  const h = head; head = null;
  if (!h) return null;
  if (h.key !== headKey(q) || !team.includes(h.ai) || h.failed) { h.cancel.abort(); headNote(false); return null; }
  saved.headUsed = (saved.headUsed || 0) + 1; headNote(true);
  return h;
}

function warmUp() {
  if (!solo() || !level().race) return;
  for (const a of AIS) {
    if (!isApi(a) || a.noJudge || !(saved.on[a.id] || a.on) || needsKey(a)) continue;
    const k = a.prov || a.id;
    if (Date.now() - (warmedAt[k] || 0) < 45000) continue;
    warmedAt[k] = Date.now();
    listModels(a, !!modelLists[k]);
  }
}

// The conversation so far (questions + the answers the user saw), for the no-tab AIs.
// Sonic 2.0: the last 2 turns, with long old answers trimmed (code answers keep more), so the first word comes sooner
const sonicHistory = () => transcriptMessages().slice(-4).map((m) => (m.role === 'assistant' ? { ...m, content: cap(m.content, /```/.test(m.content) ? 6000 : 1500) } : m));
function transcriptMessages() {
  const out = [];
  for (const t of (saved.transcript || []).slice(-6)) {
    out.push({ role: 'user', content: cap(t.q, 1500) });
    out.push({ role: 'assistant', content: cap(t.a, MAX_CONTEXT) });
  }
  return out;
}

// Ask one AI and return its reply text.
async function askAI(ai, text, { history = null, label, quick = false, signal = null, onDelta = null, effort = null } = {}) {
  return askAPI(onDelta || effort ? { ...ai, _onDelta: onDelta, _effort: effort } : ai, text, history, 0, label, quick, signal);
}

// ---------- prompts ----------
const cap = (t, n = MAX_PER_ANSWER) => (t.length > n ? t.slice(0, n) + '\n…(cut)' : t);

// Follow-ups: every AI except the one that wrote the last answer gets that answer as context,
// so "make it shorter" means the answer the user actually saw.
function questionFor(ai, q) {
  const last = saved.last;
  q += turnSuffix();
  if (!last || last.by === ai.id) return q;
  return `Earlier in this conversation the user asked:\n"""\n${cap(last.q, 800)}\n"""\nThe answer the user got was:\n"""\n${cap(last.a, MAX_CONTEXT)}\n"""\n\nNow the user says:\n${q}`;
}

const pickPrompt = (q, list, read = MAX_PER_ANSWER) => `Several assistants answered the same question. Pick the single best answer: the most correct, helpful and complete one that really answers what was asked.

QUESTION:
"""
${cap(q, 1500)}
"""

${list.map((r, i) => `=== ANSWER ${LETTERS[i]} ===\n${cap(r.text, read)}`).join('\n\n')}

Reply with ONLY the letter of the best answer (${LETTERS.slice(0, list.length).split('').join(', ')}). No other words.`;

// ---------- judging ----------
function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// Reads the judge's letter ("B", "**B**", "Answer B", "The best is B"). Returns -1 if there isn't a clear one.
function readLetter(reply, count) {
  const valid = LETTERS.slice(0, count);
  const t = String(reply).toUpperCase().trim();
  const alone = t.match(new RegExp(`^[^A-Z]*([${valid}])[^A-Z]*$`));
  if (alone) return valid.indexOf(alone[1]);
  const m = t.match(new RegExp(`(?:ANSWER|BEST|CHOOSE|PICK)\\s*(?:IS\\s*)?[:\\-]?\\s*\\**\\s*([${valid}])\\b`))
    || t.match(new RegExp(`(?:^|[^A-Z])([${valid}])(?:[^A-Z]|$)`));
  return m ? valid.indexOf(m[1]) : -1;
}

// Replies that are clearly not answers.
const JUNK = /^(i'?m sorry|sorry,|i can(?:'|no)t (?:help|assist|do)|something went wrong|an error occurred|error[:!]|network error|too many requests|rate limit|you'?ve (?:reached|hit)|please (?:log|sign) in|log in to|sign in to|unusual activity|we'?re experiencing|there was an error|request failed)/i;
const isJunk = (t) => t.length < 400 && JUNK.test(t.trim());

// How much a reply agrees with the others (shared words), slightly favoring complete replies.
const words = (t) => new Set(String(t).toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || []);
function agreement(list) {
  const sets = list.map((r) => words(r.text));
  return list.map((r, i) => {
    let sum = 0;
    sets.forEach((s, j) => {
      if (i === j) return;
      let inter = 0;
      for (const w of sets[i]) if (s.has(w)) inter++;
      const union = sets[i].size + s.size - inter;
      sum += union ? inter / union : 0;
    });
    const avg = list.length > 1 ? sum / (list.length - 1) : 1;
    return avg * (0.85 + 0.15 * Math.min(1, r.text.length / 1500));
  });
}

function judgeOrder(good) {
  const ids = [];
  if (saved.judge !== 'auto' && good.some((r) => r.ai.id === saved.judge)) ids.push(saved.judge);
  if (saved.speed !== 'smart') {
    for (const id of FAST_JUDGES) if (!ids.includes(id) && good.some((r) => r.ai.id === id)) ids.push(id);
    // then whoever answered quickest this time
    for (const r of good.slice().sort((a, b) => a.ms - b.ms)) if (isApi(r.ai) && !ids.includes(r.ai.id)) ids.push(r.ai.id);
  }
  for (const id of JUDGE_ORDER) if (!ids.includes(id) && good.some((r) => r.ai.id === id)) ids.push(id);
  for (const r of good) if (!ids.includes(r.ai.id)) ids.push(r.ai.id);
  const list = ids.map(byId);
  return list.filter((a) => !a.noJudge || a.id === saved.judge).concat(list.filter((a) => a.noJudge && a.id !== saved.judge));   // tightly limited AIs judge last
}

async function chooseBest(q, good, msg, myRun) {
  const agree = agreement(good);
  const byAgreement = (list) => list.slice().sort((a, b) => agree[good.indexOf(b)] - agree[good.indexOf(a)])[0];
  const sp = SPEEDS[saved.speed];
  const judges = judgeOrder(good).slice(0, Math.max(1, Math.min(sp.judges, good.length)));
  stepTo(msg, 'mix'); msg.phase = msg.status = `${good.length} answers in · ${judges.map((j) => j.name).join(', ')} ${judges.length === 1 ? 'is choosing the best' : sp.first ? 'choosing the best' : 'voting'}…`;
  liveStatus(msg);
  const votes = new Map();   // result -> number of votes
  const voters = [];
  // A judge that takes too long is skipped (then the most agreed-on answer wins).
  const late = (ms) => new Promise((_, rej) => setTimeout(() => rej(new Error('too slow')), ms));
  let firstVote;
  const gotFirst = new Promise((r) => { firstVote = r; });
  const all = Promise.all(judges.map(async (j) => {
    const order = shuffle(good);
    try {
      setStatus(j.id, 'run', 'judging…');
      const ask = askAI(j, pickPrompt(q, order, fileTurn ? MAX_PER_ANSWER : sp.read), { retry: false, label: 'judging…', quick: saved.speed !== 'smart' });
      const i = readLetter(await Promise.race([ask, late(sp.judgeWait * 1000)]), order.length);
      if (sp.first && votes.size) return;   // another judge already decided
      if (i >= 0) { votes.set(order[i], (votes.get(order[i]) || 0) + 1); voters.push(j.name); firstVote(); }
      setStatus(j.id, 'ok', i >= 0 ? 'voted' : 'no clear vote');
    } catch (e) { if (!(sp.first && votes.size)) setStatus(j.id, 'err', 'judge: ' + errText(e)); dbg('[killer] judge', j.id, errText(e)); }
  }));
  await (sp.first ? Promise.race([all, gotFirst]) : all);
  for (const j of judges) if (status[j.id] && status[j.id].cls === 'run') setStatus(j.id, 'ok', 'answered');   // judges that lost the race
  if (myRun !== runId) return null;
  if (!votes.size) return { best: byAgreement(good), how: `most agreed-on of ${good.length}` };
  const top = Math.max(...votes.values());
  const tied = [...votes.keys()].filter((r) => votes.get(r) === top);
  const best = tied.length === 1 ? tied[0] : byAgreement(tied);
  const total = [...votes.values()].reduce((a, b) => a + b, 0);
  return { best, how: total > 1 ? `${top} of ${total} judge votes, from ${good.length} answers` : `chosen from ${good.length} by ${voters[0]}` };
}

// ---------- Mix: every chosen model answers, then one of them combines all the answers into one ----------
const tooSlow = (ms) => new Promise((_, rej) => setTimeout(() => rej(new Error('too slow')), ms));
// Flash and Pro 1.3: how the final mixed answer should look
const LEVEL_STYLE = {
  flash: 'Format it for fast reading: start with the direct answer in one sentence with the key fact in **bold**, then add only what helps as 2-5 short bullet points or numbered steps (or a small table for a comparison). About 150 words at most unless the request asks for detail. No filler and no emojis.',
  pro: 'Format it so it is complete and easy to read: start with the direct answer in one or two sentences with the key fact in **bold**; then the details in short paragraphs, bullet points, numbered steps, a small table for comparisons, and code blocks with the language for code (say in one line where the code goes). Use short headings only when there are several parts. Keep it tight: about 250 words unless the request needs more. No filler and no emojis.',
};
LEVEL_STYLE.nomistake = 'Write it the way a careful world-class expert would, with zero mistakes. Start with the direct answer in one or two sentences, the key fact in **bold**. Then explain precisely, step by step, with the exact numbers, names and units. Check every fact, calculation and line of code before writing it. If something is uncertain, unknown or depends on details you do not have, say so plainly and briefly instead of guessing; never invent facts, numbers, sources, functions or APIs.';
LEVEL_STYLE.astra = 'Write it the way a world-class expert would. Start with the direct answer in one or two sentences with the key fact in **bold**. Then explain clearly and precisely: the reasoning or steps that matter, exact numbers, names and units, edge cases and common mistakes, and complete, working code in code blocks with the language (say in one line where each piece goes). Use headings, lists or a small table only where they make it easier to follow. Be complete but never padded: every sentence must add something. No filler and no emojis.';
LEVEL_STYLE.supra = LEVEL_STYLE.astra;   // 2.41 Sonic Supra writes like Astra
Object.assign(LEVEL_STYLE, { r: LEVEL_STYLE.pro, m: LEVEL_STYLE.astra, t: LEVEL_STYLE.nomistake, all: LEVEL_STYLE.pro, art: LEVEL_STYLE.pro, code: LEVEL_STYLE.astra, d3: LEVEL_STYLE.astra, max: LEVEL_STYLE.astra });   // 3.0
const SONIC_HINT = '\n\n(Answer directly and get it exactly right: the answer first, then only what helps. For maths or logic, work it out step by step before giving the result.)';   // 2.53 Sonic 2.2
const answerStyle = () => (solo() && level().agreeSkip && !fileTurn && LEVEL_STYLE[level().id] ? `\n\n(${LEVEL_STYLE[level().id]})` : '');   // Flash/Pro 2.0
const mixStyle = () => (solo() && !fileTurn && LEVEL_STYLE[level().id] ? ' ' + LEVEL_STYLE[level().id] : '');
const mixPrompt = (q, list, read, pts) => `You are the final writer. Several AI models answered the same request. Combine them into ONE final answer that is better than each of them: keep everything correct and useful from each answer, fix mistakes, add what is missing, and remove repetition. Do not mention the other answers, the models, or that you combined anything: just give the final answer, in the same language as the request. Write any maths as plain text with symbols (×, ÷, √, ², ≤, π, fractions like 1/12), never LaTeX such as \\frac or \\( \\).${fileTurn
  ? ' If the answers contain code or files: output complete, working files (never partial snippets or "same as before"), each in its own code block with the file name in bold on the line just before it, like **index.html**.'
  : SPEEDS[saved.speed].short ? ' Keep it short and clear (about 150 words at most) unless the request asks for detail.' : ''}${mixStyle()}${prefText().replace(/\n+/g, ' ')}

REQUEST:
"""
${cap(q, 2000)}
"""

${list.map((r, i) => `=== ANSWER ${i + 1} ===\n${cap(r.text, read)}`).join('\n\n')}${conflictText(pts, 'For each point above, work out carefully which version is correct (or the right answer if none is) and use only that.')}${verdictText()}${planText()}

${solo() ? `If the request asks who or what you are, you are ${killerName()}, an AI model. Never name any other AI model or company as yourself.` : `If the request asks who or what you are, you are "${curMix().name}", one AI model made by mixing ${list.map((r) => r.ai.name).join(' + ')}.`}

${pluginText()}
Now write the single combined final answer.`;

// Astra 1.3: a fast model lists the points where the answers disagree, so the mixer and the checker settle each one.
const comparePrompt = (q, list, read) => `Several assistants answered the same request. Compare their answers and list the specific points where they DISAGREE, or where one of them is probably wrong: facts, numbers, names, dates, steps, maths, or code (bugs, wrong functions, missing parts).

Rules:
- At most 6 points, one short line each, starting with "- ".
- Say what the disagreement is about, not which answer is right.
- If they all agree on everything that matters, reply with exactly: AGREE

REQUEST:
"""
${cap(q, 1500)}
"""

${list.map((r, i) => `=== ANSWER ${i + 1} ===\n${cap(r.text, read)}`).join('\n\n')}`;
async function compareAnswers(q, good, msg, myRun) {
  const order = good.filter((r) => isApi(r.ai) && !r.ai.noJudge).sort((a, b) => a.ms - b.ms).map((r) => r.ai);
  for (const m of order.slice(0, 2)) {
    if (myRun !== runId) return null;
    stepTo(msg, 'compare'); msg.phase = msg.status = `⚖ ${killerName()} is comparing ${good.length} answers…`;
    liveStatus(msg);
    try {
      const text = String(await Promise.race([askAI(m, comparePrompt(q, good, fileTurn ? 6000 : 2500), { retry: false, label: 'comparing…', effort: 'low' }), tooSlow(25000)]) || '');
      if (myRun !== runId) return null;
      if (/^\s*AGREE\b/i.test(text)) return [];
      const points = text.split('\n').map((l) => l.trim()).filter((l) => /^([-*•]|\d+[.)])\s+\S/.test(l)).map((l) => cap(l.replace(/^([-*•]|\d+[.)])\s+/, ''), 220)).slice(0, 6);
      if (points.length) return points;
    } catch (e) { dbg('[killer] compare', m.id, errText(e)); }
  }
  return null;   // no comparison: mix as before
}
const conflictText = (pts, how) => (pts && pts.length ? `\n\n=== POINTS WHERE THE ANSWERS DISAGREE ===\n${pts.map((p) => '- ' + p).join('\n')}\n${how}` : '');

// Who combines: your chosen judge, then the strongest models; a tightly limited AI (it just answered) last.
function mixerOrder(good) {
  const ids = [];
  if (saved.judge !== 'auto' && good.some((r) => r.ai.id === saved.judge)) ids.push(saved.judge);
  for (const id of JUDGE_ORDER) if (!ids.includes(id) && good.some((r) => r.ai.id === id)) ids.push(id);
  for (const r of good) if (!ids.includes(r.ai.id)) ids.push(r.ai.id);
  const list = ids.map(byId);
  const rank = (a) => (a.noJudge && a.id !== saved.judge ? 2 : isApi(a) ? 0 : 1);
  return list.slice().sort((a, b) => rank(a) - rank(b));
}

// Astra 1.4+: a plan of what a perfect answer needs (written while the models answer) and the worked-out verdicts on
// every point where the answers disagreed. The mixer writes from them and the checker checks against them.
let turnPlan = '', turnVerdicts = '', turnAlt = '', turnSolve = '';   // 2.47 turnSolve: Astra's from-scratch solution   // 2.43 turnAlt: Supra's second expert draft, for the checker
// 2.63: how hard the question is (1 easy, 2 normal, 3 hard, 4 very hard), guessed from the words alone (no request).
// Easy questions get a lighter, quicker version of the level; hard ones get more drafts, deeper thinking and more checks.
function qDifficulty(q, file) {
  q = String(q || '').trim();
  const words = q.split(/\s+/).length, maths = solveWorth(q);
  const code = /```|\b(?:code|script|function|class|bug|error|exception|compile|regex|sql|api|algorithm|luau?|python|javascript|typescript|java|c\+\+|rust|html|css)\b/i.test(q);
  const deep = /\b(?:prove|proof|derive|olympiad|competition|rigorous|optimi[sz]e|complexity|edge cases?|step[- ]by[- ]step|integral|differential|eigen|theorem|lemma|counterexample|trade-?offs?|architecture|design (?:a|the)|from scratch)\b/i.test(q);
  const multi = (q.match(/\?/g) || []).length >= 2 || /\b(?:and then|after that|also|then)\b/i.test(q) && words > 25;
  const why = /\b(?:why|how does|how do|explain|compare|analy[sz]e|evaluate|pros and cons|difference between)\b/i.test(q);
  if (isSmallTalk(q)) return 1;
  if (file) return deep || words > 60 ? 4 : 3;
  let d = 2;
  if (words <= 8 && !maths && !code && !deep && !why) d = 1;   // a short look-up: "capital of France", "who wrote Hamlet"
  if (maths || code || (why && words > 25) || multi) d = 3;
  if (deep || (maths && (words > 45 || (q.match(/\d+/g) || []).length >= 6)) || (code && words > 80)) d = 4;
  return d;
}
function adaptLevel(L, d) {
  if (!L || L.race || !d || d === 2) return L;
  if (d === 1) return { ...L, dualMix: false, drafts: 0, blindSolve: false, solveTwo: false, verify: L.verify ? 'light' : L.verify, verifyN: 1, verifyTwo: false, review2: false, review2Always: false, deepTop: 0, deepMix: false, compare: false, settle: false, plan: false, topDrafts: false, maxAsk: Math.min(L.maxAsk || 5, 5), core: L.core ? 1 : 0, grace: Math.min(L.grace || 3, 3), mixWait: Math.min(L.mixWait || 20, 20), easy: true };
  const hard = { ...L, dualMix: true, drafts: Math.max(L.drafts || 0, 3), topDrafts: true, blindSolve: true, deepMix: true, deepTop: Math.max(L.deepTop || 0, 2), review: L.review === 'quick' ? true : L.review, review2: true, selfCheck: true, compare: true, settle: true, plan: true, planSimple: false, agreeSkip: false,
    mixCap: Math.max(L.mixCap || 40, 70), mixWait: Math.max(L.mixWait || 18, 35), altWait: Math.max(L.altWait || 10, 20), alt3Wait: Math.max(L.alt3Wait || 2, 20), alt4Wait: Math.max(L.alt4Wait || 2, 20), reviewWait: Math.max(L.reviewWait || 20, 45) };
  if (d === 3) return hard;
  return { ...hard, solveTwo: true, review2Always: true, verify: L.verify || 'light', verifyN: Math.max(L.verifyN || 1, 2), verifyTwo: true, earlyVerify: true, deepTop: Math.max(L.deepTop || 0, 3), drafts: Math.max(L.drafts || 0, 3), mixCap: Math.max(L.mixCap || 40, 100), mixWait: Math.max(L.mixWait || 18, 50) };
}
// 2.47 Astra 1.9: questions with one right answer (maths, logic, puzzles, counting) are solved again from scratch
const solveWorth = (q) => { q = String(q || ''); return !isSmallTalk(q) && q.length < 4000 && (/\d\s*[-+*/×÷^=<>%]\s*\(?\d|\b(?:solve|calculate|compute|evaluate|simplify|prove|derive|integral|derivative|equation|probability|how many|how much|what is the (?:value|sum|product|remainder)|puzzle|riddle|logic|minimum|maximum|optimal)\b|[计算求解证明概率多少几]|\b(?:kira|berapa|hitung)\b/i.test(q)); };
const solveText = () => (solo() && turnSolve ? `\n\n=== A SEPARATE SOLUTION (worked out from scratch by another strong model that did not see the draft) ===\n${turnSolve}\n(If a final result differs from the draft's, do not just pick one or follow the majority: work the problem out yourself step by step and keep whichever is right. If they agree, use them as a check.)` : '');
async function blindSolve(q, good, which = 0) {   // 2.51: which = 1 for a second, separate solver (Astra 2.0)
  const ok = mixerOrder(good).filter((a) => isApi(a) && !a.noJudge && good.some((r) => r.ai === a && r.text));   // only models that just answered (so they work right now)
  const from = level().drafts >= 3 ? level().drafts : 2, tops = ok.filter((a) => a.top), m = level().topDrafts ? (tops.length >= 2 ? tops[which ? 0 : 1] : ok[0]) : which ? ok[from + 1] || ok[from + 2] : ok[from] || ok[2] || ok[1];   // 2.63: hard questions: the strongest model solves it again too   // not one of the models already writing a draft
  if (which && !m) return null;
  if (!m) return null;
  try {
    const text = await Promise.race([askAI(m, `Solve this problem from scratch. Work carefully step by step, check every step and the final result (for example by substituting it back or counting again), and watch for trick wording.\n\n=== PROBLEM ===\n${cap(q, 6000)}${turnSuffix(false)}\n\nEnd with one line: FINAL: <the final answer>`, { retry: false, label: 'solving again…', effort: level().deepMix && curEffort() === baseLevel().effort ? 'xhigh' : undefined }), tooSlow((level().mixCap || 60) * 1000 * effScale())]);
    if (!text || isJunk(text) || text.trim().length <= 10) return null;
    return { text, by: m };
  } catch (e) { dbg('[killer] blind solve', m.id, errText(e)); return null; }
}
const altText = () => (solo() && turnAlt ? `\n\n=== A SECOND DRAFT (written separately by another strong model) ===\n${turnAlt}\n(Compare the drafts point by point. Keep the first draft's structure, but take anything another draft gets more right, more complete or more clearly, and drop anything that only one draft claims without good reason.)` : '');
const planText = () => (solo() && turnPlan ? `\n\n=== WHAT A PERFECT ANSWER NEEDS (a plan: the answer must cover every MUST item and avoid every PITFALL) ===\n${turnPlan}` : '');
const verdictText = () => (solo() && turnVerdicts ? `\n\n=== VERDICTS ON THE DISPUTED POINTS (worked out carefully: follow them unless you are certain one is wrong) ===\n${turnVerdicts}` : '');
const planPrompt = (q) => `You are planning an expert answer. Do NOT answer the request. Write only:
GOAL: one line, what the person really needs.
MUST: 3-6 short bullets, the facts, steps, parts or checks a complete and correct expert answer needs.
PITFALLS: 2-4 short bullets, the likely mistakes, misconceptions, edge cases or traps.
${ultraCode() ? 'This is a code request: MUST names the files, services and APIs and the parts the code needs; PITFALLS names the bugs, edge cases and wrong API names to avoid.\n' : ''}At most 150 words, no code.

REQUEST:
"""
${cap(q, 2000)}
"""`;
// the quickest free model that can take an extra job right now
function helperModels(skip = []) {
  return AIS.filter((a) => isApi(a) && !a.noJudge && !needsKey(a) && !skip.includes(a) && (saved.on[a.id] || a.on) && !((resting[a.id] || 0) > Date.now()))
    .sort((a, b) => helperEst(a) - helperEst(b));
}
// measured speed first; never measured: the known quick models first
const helperEst = (a) => saved.lat[a.id] || (FAST_JUDGES.includes(a.id) ? 20000 + FAST_JUDGES.indexOf(a.id) * 1000 : 30000);
async function makePlan(q, myRun) {
  for (const m of helperModels().slice(0, 3)) {
    if (myRun !== runId) return;
    try {
      const text = String(await Promise.race([askAI(m, planPrompt(q), { retry: false, label: 'planning…', effort: 'low' }), tooSlow(45000)]) || '').trim();
      if (myRun !== runId) return;
      if (text.length > 30 && !isJunk(text) && /MUST/i.test(text)) { turnPlan = cap(text, 1400); return; }
    } catch (e) { dbg('[killer] plan', m.id, errText(e)); }
  }
}
const settlePrompt = (q, list, pts, read) => `Several answers to the request below disagree on the points listed. For EACH point, think it through carefully from first principles and well-established facts (work the maths, trace the code, check the definitions), then decide what is actually correct.

Reply with one line per point and nothing else:
- <the point>: <the correct answer> (<one short reason>)
If you cannot be sure, give the most likely answer and say "likely".

REQUEST:
"""
${cap(q, 1500)}
"""

=== POINTS ===
${pts.map((p) => '- ' + p).join('\n')}

${list.map((r, i) => `=== ANSWER ${i + 1} ===\n${cap(r.text, read)}`).join('\n\n')}`;
async function settlePoints(q, good, pts, msg, myRun) {
  // the quickest models that just answered well (the slowest ones often run out of time here)
  const order = good.filter((r) => isApi(r.ai) && !r.ai.noJudge).sort((x, y) => x.ms - y.ms).map((r) => r.ai);
  for (const m of order.slice(0, 2)) {
    if (myRun !== runId) return;
    stepTo(msg, 'settle'); msg.phase = msg.status = `⚖ ${killerName()} is comparing: working out ${pts.length} disputed point${pts.length > 1 ? 's' : ''}…`;
    liveStatus(msg);
    try {
      const text = String(await Promise.race([askAI(m, settlePrompt(q, good, pts, fileTurn ? 5000 : 2500), { retry: false, label: 'comparing…' }), tooSlow((level().settleWait || 60) * 1000 * effScale())]) || '');
      if (myRun !== runId) return;
      const lines = text.split('\n').map((l) => l.trim()).filter((l) => /^([-*•]|\d+[.)])\s+\S/.test(l)).map((l) => cap(l.replace(/^([-*•]|\d+[.)])\s+/, '- '), 300)).slice(0, 8);
      if (lines.length) { turnVerdicts = lines.join('\n'); return; }
    } catch (e) { dbg('[killer] settle', m.id, errText(e)); }
  }
}

// 2.43 Supra: the second-strongest mixer writes its own version quietly, alongside the main one
async function altMix(q, good, msg, myRun, pts, idx = 1) {   // 2.50: idx 1 = the 2nd draft, 2 = the 3rd (Supra)
  const L = level(), ok = mixerOrder(good).filter((a) => isApi(a) && !a.noJudge && good.some((r) => r.ai === a && r.text)), tops = ok.filter((a) => a.top), m = L.topDrafts ? (tops.length >= 2 ? tops[idx % 2] : ok[0]) : ok[idx];   // 2.66: two free-key models: the drafts are split between them   // 2.63: hard questions: every draft by the strongest model
  if (!m) return null;
  const angle = L.topDrafts ? ['', '\n\n(Write your own version independently: re-derive every number and fact yourself, and organise it differently from the obvious first draft.)', '\n\n(Write your own version independently: start from the hardest part of the request and work outwards, checking each step.)', '\n\n(Write your own version independently: first list what could go wrong or be misread in this request, then answer it carefully.)'][Math.min(idx, 3)] : '';
  try {
    const text = await Promise.race([askAI(m, mixPrompt(q, good, Math.max(SPEEDS[saved.speed].read, 2500), pts) + angle, { retry: false, label: 'mixing (2nd draft)…', effort: L.deepMix && curEffort() === baseLevel().effort ? 'xhigh' : L.mixHigh && curEffort() === baseLevel().effort ? 'high' : undefined }), tooSlow((L.mixCap || 60) * 1000 * effScale())]);
    if (myRun !== runId || !text || isJunk(text) || text.trim().length <= 20) return null;
    return { text, by: m };
  } catch (e) { dbg('[killer] 2nd draft', m.id, errText(e)); return null; }
}
async function combineAll(q, good, msg, myRun, pts) {
  const read = fileTurn ? MAX_PER_ANSWER : Math.max(SPEEDS[saved.speed].read, 2500);
  const L = solo() ? level() : {};
  const wait = (L.mixCap && !fileTurn ? L.mixCap : saved.speed === 'smart' ? 120 : fileTurn ? 120 : 40) * 1000 * effScale();
  // Flash: the model that answered fastest also mixes fastest; others: the strongest mixer first
  const mixers = L.fastMixer ? good.filter((r) => isApi(r.ai) && !r.ai.noJudge).sort((a, b) => a.ms - b.ms).map((r) => r.ai).concat(mixerOrder(good)).filter((a, i, all) => all.indexOf(a) === i) : mixerOrder(good);
  for (const m of mixers.slice(0, L.fastMixer ? 2 : 3)) {
    if (myRun !== runId) return null;
    stepTo(msg, 'mix'); msg.phase = msg.status = solo() ? `🧪 ${killerName()} is mixing ${good.length} answers into one…` : `🧪 ${m.name} is mixing ${good.length} answers into one…`;
    liveStatus(msg);
    setStatus(m.id, 'run', 'mixing…');
    try {
      // Astra 1.3: the mixed draft shows up word by word while it is written
      const onDelta = solo() && L.liveDraft ? (t) => { if (myRun !== runId) return; if (!msg.firstMs && msg.t0) msg.firstMs = Date.now() - msg.t0; msg.stream = asKiller(t); msg.drafting = true; liveDraw(msg); } : null;
      const text = await Promise.race([askAI(m, mixPrompt(q, good, read, pts), { retry: false, label: 'mixing…', onDelta, effort: L.deepMix && curEffort() === baseLevel().effort ? 'xhigh' : L.mixHigh && curEffort() === baseLevel().effort ? 'high' : undefined }), tooSlow(wait)]);
      if (myRun !== runId) return null;
      if (text && !isJunk(text) && text.trim().length > 20) { setStatus(m.id, 'ok', '🧪 mixed'); return { text, by: m }; }
      setStatus(m.id, 'err', 'mix: bad answer');
      delete msg.stream;
    } catch (e) { delete msg.stream; setStatus(m.id, 'err', 'mix: ' + errText(e)); dbg('[killer] mix', m.id, errText(e)); }
  }
  return null;
}

// Astra (1.2): after mixing, a different model checks the mixed answer and fixes what is wrong.
// Astra 1.7+: the checker also hunts for the mistakes a quick read misses
const SHARP_CHECK = '- Hidden mistakes: question every assumption the draft makes; look for a skipped step, a missed edge case or exception, a unit, sign or off-by-one slip, an outdated fact, and any claim stated more surely than it should be.\n- Better answer: if a clearly better method, fix or explanation exists, use it instead.\n';
const reviewPrompt = (q, draft, pts) => `You are the final checker. Below is a request and a draft answer that was written by mixing several answers.

Check the draft like a strict expert reviewer, one point at a time:
1. Correct: every fact, number, name, date, formula and step. Redo any maths. Trace any code line by line: bugs, missing parts, wrong API or function names, anything that would not run.
2. Complete: it answers exactly what was asked, all of it${turnPlan ? ', and covers every MUST item in the plan below without falling into any PITFALL' : ''}.
3. Clear: the direct answer comes first, and nothing is padded, repeated or vague.
${solo() && level().sharpCheck ? SHARP_CHECK : ''}${ultraCode() ? '4. Code (UltraCode): it runs the first time: no syntax errors, every bracket and block closed, every variable defined, only real functions and APIs, inputs checked, errors handled, no placeholders or TODO, and the How to test steps are right.\n' : ''}Then write the corrected, complete final answer.
- If something is wrong or missing, fix it.
- If the draft is already correct, return it as it is.
- Keep the same format: headings, lists, code blocks and the bold lines that name files or say where scripts go. Write any maths as plain text with symbols (×, ÷, √, ², ≤, π, fractions like 1/12), never LaTeX such as \\frac or \\( \\).
- Reply with ONLY the final answer. No notes about the checking, no "here is the corrected version".

=== REQUEST ===
${q}${turnSuffix(false)}

=== DRAFT ANSWER ===
${draft}${conflictText(pts, 'The answers it was mixed from disagreed on the points above: check each of them in the draft with extra care.')}${verdictText()}${planText()}${altText()}${solveText()}${ultraCode() ? lintText(draft) : ''}`;
// 2.25 NoMistake: two independent fact-checkers redo every checkable point; a third model fixes what they found
const verifyPrompt = (q, ans) => `You are an independent fact-checker. Your only job is to find mistakes.
Check every checkable point of the answer below yourself, from first principles: each fact, name, date, number and unit; every calculation (redo it); every step of reasoning; and for code: the syntax, that every function and API really exists, and what the code really does. Also check that it answers exactly what was asked, all of it.
Reply with ONLY lines in this form, at most 12:
WRONG: <the mistake> -> <the correct version, and why>
MISSING: <something the request needs that the answer leaves out>
If you find nothing wrong, reply with exactly: CLEAN
Do not list things that are correct, and do not comment on style.

=== REQUEST ===
${cap(q, 6000)}

=== ANSWER ===
${res_cap(ans)}`;
const res_cap = (t) => cap(t, 16000);
// worth a fact-check: not small talk or a poem/story, and not when every model already agreed (unless there is code)
const factWorth = (q, t, msg) => !isSmallTalk(String(q || '')) && !/^\s*(?:please\s+)?(?:write|compose|make up|create)\b[^\n]{0,40}\b(?:poem|story|joke|song|lyrics|rap)\b/i.test(q || '') && (/```/.test(t) || !msg.leadAgree);
// 2.45 Astra 1.8: the fact-checkers can start on the draft while the hard check runs; their flags are applied to the checked answer
function verifyStart(q, res, good, msg) {
  const strong = mixerOrder(good).filter((a) => isApi(a) && !a.noJudge && a !== res.by);
  const pool = strong.concat(helperModels([res.by]).filter((a) => !strong.includes(a)));
  const light = level().verify === 'light';
  if (light && !factWorth(msg.q || q, res.text, msg)) return null;
  const vs = pool.slice(0, level().verifyN || (light && !level().verifyTwo ? 1 : 2));   // 2.51 Astra 2.0: three fact-checkers
  if (!vs.length) return null;
  const wait = (level().verifyWait || 120) * 1000 * effScale();
  return { vs, runs: Promise.all(vs.map((m) => Promise.race([askAI(m, verifyPrompt(q, res.text), { retry: false, label: 'verifying…' }), tooSlow(wait)]).then((t) => String(t || '')).catch(() => null))) };
}
async function verifyFinal(q, res, good, msg, myRun, pre) {
  if (pre === null) return;   // started early and found nothing worth checking
  if (msg._checkUntil && msg._checkUntil - Date.now() < 4000) return;   // 2.52: out of checking time
  const strong = mixerOrder(good).filter((a) => isApi(a) && !a.noJudge && a !== res.by);
  const pool = strong.concat(helperModels([res.by]).filter((a) => !strong.includes(a)));
  const light = level().verify === 'light';   // Astra 1.7: one fact-checker, skipped when there is nothing to check
  if (!pre && light && !factWorth(msg.q || q, res.text, msg)) return;
  const vs = pre ? pre.vs : pool.slice(0, level().verifyN || (light && !level().verifyTwo ? 1 : 2));   // 2.43 Supra: two fact-checkers
  if (!vs.length || myRun !== runId) return;
  stepTo(msg, 'facts'); msg.phase = msg.status = light ? `🛡 ${killerName()} is re-checking the key facts…` : `🛡 ${killerName()} is re-checking every fact…`;
  liveStatus(msg);
  const wait = (level().verifyWait || 120) * 1000 * effScale();   // 2.42 Supra: a short limit
  const runs = pre ? await Promise.race([pre.runs, sleep(Math.max(1000, (msg._checkUntil || Infinity) - Date.now()))]).then((r) => r || []) : await Promise.all(vs.map((m) => Promise.race([askAI(m, verifyPrompt(q, res.text), { retry: false, label: 'verifying…' }), tooSlow(wait)]).then((t) => String(t || '')).catch(() => null)));
  if (myRun !== runId) return;
  const ok = runs.filter((t) => t && !isJunk(t));
  if (!ok.length) return;
  const seen = new Set(), flags = [];
  for (const t of ok) for (const m of t.matchAll(/^\s*[-*]?\s*(?:\*\*)?(WRONG|MISSING)(?:\*\*)?\s*:\s*(.+)$/gim)) {
    const f = `${m[1].toUpperCase()}: ${m[2].trim()}`, k = f.toLowerCase().replace(/\W+/g, ' ').slice(0, 80);
    if (!seen.has(k)) { seen.add(k); flags.push(f); }
  }
  msg.verified = { n: ok.length, flags: Math.min(flags.length, 12), fixed: false };
  if (!flags.length) return;
  stepTo(msg, 'facts'); msg.phase = msg.status = `🛡 Fixing ${flags.length > 1 ? flags.length + ' points' : 'a point'} the fact-checkers found…`;
  liveStatus(msg);
  if (level().liveDraft) msg.stream = asKiller(res.text);
  const fixers = pool.filter((a) => !vs.includes(a)).concat(vs);
  for (const fixer of fixers.slice(0, 2)) {
    if (myRun !== runId) return;
    if (msg._checkUntil && msg._checkUntil - Date.now() < 4000) return;   // 2.52: out of checking time
    try {
      let t = await Promise.race([askAI(fixer, `You are the final editor. Independent fact-checkers reviewed the answer below and flagged the points listed. Check each flag yourself first: fix it only if it is really wrong or really missing, and ignore a flag that is itself wrong. Change nothing else. Then reply with ONLY the complete final answer, in the same format (headings, lists, code blocks, bold file names), with nothing about the checking.

=== REQUEST ===
${cap(q, 6000)}${turnSuffix(false)}

=== FLAGS ===
- ${flags.slice(0, 12).join('\n- ')}

=== ANSWER ===
${res_cap(res.text)}`, { retry: false, label: 'fixing…' }), tooSlow(Math.min((level().fixWait || 150) * 1000 * effScale(), Math.max(4000, (msg._checkUntil || Infinity) - Date.now())))]);
      t = String(t || '').replace(/^\s*(here is|here's)[^\n]{0,80}\n+/i, '');
      if (t && !isJunk(t) && t.trim().length >= res.text.trim().length * 0.5) { res.text = t; msg.verified.fixed = true; return; }
    } catch (e) { dbg(e); }
  }
}
async function ultraFix(q, text, by, good, msg, myRun, pts) {
  const before = codeIssues(text);
  if (!before.length || myRun !== runId) return text;
  const chk = await reviewAnswer(q, text, by, good, msg, myRun, pts, null, true);
  if (!(chk && myRun === runId && codeIssues(chk.text).length < before.length)) return text;
  msg.noFix = false; msg.checked = msg.checked ? 'twice' : 'full';   // the code checks found something and it was fixed
  return chk.text;
}
async function reviewAnswer(q, draft, mixer, good, msg, myRun, pts, skip = null, second = false) {
  const quick = level().review === 'quick';
  let order = mixerOrder(good).filter((a) => a !== mixer && a !== skip && isApi(a) && !a.noJudge);
  if (order.length < 2) order = order.concat(AIS.filter((a) => isApi(a) && !a.noJudge && !needsKey(a) && a !== mixer && a !== skip && !order.includes(a) && (saved.on[a.id] || a.on) && !((resting[a.id] || 0) > Date.now()))
    .sort((a, b) => (saved.lat[a.id] || 9000) - (saved.lat[b.id] || 9000)));
  if (quick) order = order.slice().sort((a, b) => (saved.lat[a.id] || 9000) - (saved.lat[b.id] || 9000));   // the fastest checker
  let wait = (fileTurn ? (quick ? 60 : 150) : (level().reviewWait || 75)) * 1000 * effScale();
  if (solo() && level().selfCheck && mixer && !second && (mixer.top || mixer === mixerOrder(good).filter((a) => isApi(a) && !a.noJudge)[0])) order = [mixer, ...order];   // 2.62 T: the strongest model checks its own draft first, then another model
  for (const m of order.slice(0, quick ? 1 : 2)) {
    if (myRun !== runId) return null;
    if (msg._checkUntil) { const left = msg._checkUntil - Date.now(); if (left < 4000) return null; wait = Math.min(wait, left); }   // 2.52: out of checking time
    stepTo(msg, second ? 'check2' : 'check'); msg.phase = msg.status = solo() ? `✦ ${killerName()} is ${second ? 'checking the answer a second time' : 'checking the mixed answer'}…` : `✦ ${m.name} is checking the mixed answer…`;
    liveStatus(msg);
    try {
      let text = await Promise.race([askAI(m, reviewPrompt(q, draft, pts), { retry: false, label: 'checking…' }), tooSlow(wait)]);
      if (myRun !== runId) return null;
      text = String(text || '').replace(/^\s*(here is|here's)[^\n]{0,80}(corrected|final|checked)[^\n]*\n+/i, '');
      // a check that drops most of the answer is not trusted: keep the mixed answer then
      if (text && !isJunk(text) && text.trim().length >= draft.trim().length * 0.45) return { text, by: m };
    } catch (e) { dbg('[killer] check', m.id, errText(e)); }
  }
  return null;
}

// ---------- free usage ----------
// The free service's published limit: 200 requests an hour per internet connection (IP address), shared by all free models.
// It doesn't report what is left, so Killer counts every request it sends in the last 60 minutes against that limit.
const USE_LIMIT = 200, USE_WINDOW = 60 * 60 * 1000;
function useState() {
  const u = saved.usage = saved.usage || {};
  u.log = (u.log || []).filter((t) => Date.now() - t < USE_WINDOW).slice(-400);
  u.total = u.total || 0;
  return u;
}
const useTotal = () => useState().total;
function trackUse(prov, how, sentAt) {
  if (prov !== _h('a2lsbw==')) return 0;   // the shared free allowance every main model uses
  const u = useState(), now = Date.now();
  if (how === 'sent') { u.total++; u.log.push(now); }
  else if (how === 'limit') { const i = u.log.lastIndexOf(sentAt); if (i >= 0) { u.log.splice(i, 1); u.total--; } if (!u.limitAt) u.limitAt = now; }   // a refused request doesn't count
  else if (how === 'ok') u.limitAt = 0;
  save(); renderUsage();
  return now;
}
function usageNow() {
  const u = useState(), now = Date.now();
  if (u.limitAt && now - u.limitAt > USE_WINDOW) u.limitAt = 0;   // an hour later it has certainly come back
  const used = u.log.length;
  const pct = u.limitAt ? 100 : Math.min(100, Math.round((used / USE_LIMIT) * 100));
  const oldest = used ? Math.min(...u.log) : 0;
  return { u, used, pct, left: Math.max(0, USE_LIMIT - used), frees: oldest ? oldest + USE_WINDOW : 0, early: !!u.limitAt && used < USE_LIMIT * 0.9 };
}
const clock = (t) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
function renderUsage() {
  const chip = $('usageChip'); if (!chip) return;
  const { pct, used } = usageNow();
  const cls = pct >= 100 ? 'full' : pct >= 85 ? 'high' : pct >= 60 ? 'mid' : 'low';
  chip.className = `usechip soloonly u-${cls}`;
  chip.style.setProperty('--p', pct + '%');
  chip.querySelector('b').textContent = pct + '%';
  const side = $('sideUsage');
  if (side) {
    const n = usageNow();
    side.className = `sideuse soloonly u-${cls}`;
    side.style.setProperty('--p', pct + '%');
    $('sideUsePct').textContent = pct + '%';
    $('sideUseNote').textContent = n.u.limitAt ? tx('limitBack', { t: clock(n.early || !n.frees ? n.u.limitAt + USE_WINDOW : n.frees) }) : tx('usageNote', { used, limit: USE_LIMIT, left: n.left });
  }
  chip.title = tx('usageChipT', { p: pct, used, limit: USE_LIMIT });
  if (!$('usagePop').hidden) $('usagePop').innerHTML = usagePopHtml();
}
function usagePopHtml() {
  const { u, used, pct, left, frees, early } = usageNow();
  const cls = pct >= 100 ? 'full' : pct >= 85 ? 'high' : pct >= 60 ? 'mid' : 'low';
  const back = u.limitAt ? (frees && !early ? clock(frees) : clock(u.limitAt + USE_WINDOW)) : '';
  return `<div class="uph"><b>${esc(tx('freeUsage'))}</b><span class="upct u-${cls}">${pct}%</span></div>
    <div class="ubig u-${cls}" style="--p:${pct}%"><i></i></div>
    <p>${u.limitAt ? tx('limitReachedP', { t: back }) : tx('usedP', { used, limit: USE_LIMIT, left })}</p>
    ${!u.limitAt && used ? `<p class="usmall">${tx('oldestFrees', { t: clock(frees) })}</p>` : ''}
    ${early ? `<p class="usmall">${tx('limitEarly', { limit: USE_LIMIT })}</p>` : ''}
    <p class="usmall">${tx('limitInfo', { limit: USE_LIMIT })}</p>
    <p class="usmall">${tx('reqPerAnswer')}</p>`;
}
function toggleUsage(anchor) {
  const m = $('usagePop');
  if (!m.hidden) { m.hidden = true; return; }
  m.innerHTML = usagePopHtml(); m.hidden = false;
  const r = anchor.getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight;
  m.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px';
  m.style.top = (r.top > innerHeight / 2 && r.top - h - 6 > 8 ? r.top - h - 6 : Math.min(innerHeight - h - 8, r.bottom + 6)) + 'px';
}

// ---------- one turn: everyone answers, the best reply is shown ----------
// 2.16.1 request saver: same quality, fewer requests
// 1) small talk ("hi", "thanks", "ok") gets one quick reply on every level: mixing a greeting adds nothing
const SMALL_TALK = /^(hi+|hello+|hey+|hiya|howdy|yo|sup|good (morning|afternoon|evening|night)|how are you( doing)?|what'?s up|thanks?( you)?|thank you( so much| very much)?|thx|ty|ok(ay)?|k|cool|nice|great|awesome|perfect|bye|goodbye|good ?bye|see (you|ya)|lol|haha+|wow|yes|no|yep|yeah|nope|sure)(\s+(there|man|bro|buddy|killer|again|a lot|so much|everyone|all))?[\s!.?,:;)(~^*-]*$/i;
// 2.32 Pro 2.0: a short, simple question needs no plan (1 request less). Anything to explain, compare, write, fix or work out is planned.
const simpleAsk = (q) => { const t = String(q).trim(); return t.length <= 90 && t.split(/\s+/).length <= 12 && !/```|\n/.test(t) && !/\d\s*[-+*/^x×÷=]\s*\d/.test(t)
  && !/\b(how|why|steps?|guide|plan|compare|comparison|difference|differences|vs\.?|versus|pros|cons|explain|write|code|script|function|make|build|create|design|list|essay|story|poem|analy[sz]e|summar\w*|review|fix|debug|error|calculate|solve|prove|recommend|best|should)\b/i.test(t)
  && !/[怎为如何比较区别解释写代码步骤计算]|どう|なぜ|比較|説明|方法|어떻게|왜|비교|설명|cómo|por qué|comment|pourquoi|wie|warum|como|porque|bagaimana|mengapa|kenapa|как|почему|sao|thế nào|tại sao/i.test(t); };
const isSmallTalk = (q) => q.length <= 40 && SMALL_TALK.test(q.trim());
// 2) answer memory: the same self-contained question at the same level and effort, asked again in a new chat
//    within 6 hours, is answered from memory (0 requests). Retry always asks again.
const MEMO_HOURS = 6;
const memoKey = (q) => q.toLowerCase().replace(/\s+/g, ' ').replace(/[\s?!.]+$/, '').trim();
const memoOk = (q) => q.trim().length >= 8 && !isSmallTalk(q) && !/\b(joke|story|poem|song|rap|random|another|again|different|new|idea|ideas|names?|surprise|today|tonight|tomorrow|yesterday|now|current|latest|news|weather|time|date|price|prices|score|this|that|it|above|previous|more)\b/i.test(q);
function memoFind(q) {
  if (!prefs().memory || !solo() || (saved.transcript || []).length || !memoOk(q)) return null;
  const k = memoKey(q), L = level().id, e = curEffort();
  return (saved.memo || []).find((x) => x.k === k && x.lv === L && x.eff === e && x.pk === prefKey() && Date.now() - x.at < MEMO_HOURS * 3600e3) || null;
}
function remember(q, a, msg) {
  if (!prefs().memory || !solo() || !msg.fresh || msg.quick || msg.web || fileTurn || (msg.files && msg.files.length) || !memoOk(q)) return;
  const k = memoKey(q);
  saved.memo = [{ k, a: cap(a, 12000), lv: msg.level, eff: msg.effort, pk: prefKey(), at: Date.now() }, ...(saved.memo || []).filter((x) => !(x.k === k && x.lv === msg.level && x.eff === msg.effort) && Date.now() - x.at < MEMO_HOURS * 3600e3)].slice(0, 20);
}
// 3) Pro's quick check is skipped when the models clearly agree (no code, same numbers, same names, same content)
const wordsOf = (t) => new Set((String(t).toLowerCase().match(/[a-zÀ-ɏ]{5,}/g) || []));
const numsOf = (t) => new Set((String(t).match(/\d+(?:[.,]\d+)?/g) || []).map((n) => n.replace(',', '.')));
const namesOf = (t) => new Set((String(t).replace(/(^|[.!?:\n]\s*|[-*•]\s+|#+\s*|\*\*)([A-Z])/g, '$1').match(/\b[A-Z][a-z]{2,}\b/g) || []));
const leadOf = (t) => (String(t).replace(/^[\s#>*_-]+/, '').match(/^[^\n]*?[.!?](?=\s|$)|^[^\n]+/) || [''])[0];   // the opening sentence
const LEAD_SKIP = new Set('The This That These Those It Its In On At By Of For To An And But Or If When What Why How Which Who Yes No Here There You Your Use Most Some Many Both Each Every Generally Typically Usually About Around Approximately Roughly Overall Answer Short Sure'.split(' '));
const leadNames = (t) => new Set((leadOf(t).match(/\b[A-Z][a-z]{2,}\b/g) || []).filter((w) => !LEAD_SKIP.has(w)));   // names in the opening sentence, the first word too
const overlap = (a, b) => { if (!a.size || !b.size) return 1; let n = 0; for (const x of a) if (b.has(x)) n++; return n / Math.min(a.size, b.size); };
// Astra 1.5: every answer opens with the same key facts (the same numbers, or the same names): nothing to settle.
// Never for code; an answer that opens with no number and no name means the full comparison runs.
function leadAgree(q, good) {
  if (good.length < 3 || good.some((r) => /```/.test(r.text)) || /\b(code|script|luau|lua|python|javascript|typescript|function|error|bug|fix|debug|proof|regex|sql)\b/i.test(q)) return false;
  const ks = good.map((r) => ({ n: numsOf(leadOf(r.text)), m: leadNames(r.text) }));
  const hasN = ks.map((k) => k.n.size > 0);
  if (hasN.some(Boolean)) {
    if (!hasN.every(Boolean)) return false;
    for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) if (overlap(ks[i].n, ks[j].n) < 1) return false;
    return true;
  }
  if (ks.some((k) => !k.m.size)) return false;
  for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) if (overlap(ks[i].m, ks[j].m) < 1) return false;
  return true;
}
function answersAgree(q, good) {
  if (good.length < 2 || /```/.test(good.map((r) => r.text).join('')) || /\b(code|script|luau|lua|python|javascript|function|error|bug|fix|debug|calculate|solve|equation|maths?|proof)\b|\d\s*[-+*/^x×÷=]\s*\d/i.test(q)) return false;
  for (let i = 0; i < good.length; i++) for (let j = i + 1; j < good.length; j++) {
    const a = good[i].text, b = good[j].text;
    if (overlap(numsOf(a), numsOf(b)) < 0.6 || overlap(namesOf(a), namesOf(b)) < 0.5 || overlap(wordsOf(a), wordsOf(b)) < 0.45) return false;
    if (overlap(leadNames(a), leadNames(b)) < 1 || overlap(numsOf(leadOf(a)), numsOf(leadOf(b))) < 1) return false;   // the opening answer must name the same things
  }
  return true;
}
// 4) Max: the second check is skipped when the first check found nothing to fix
const sameText = (a, b) => { const x = wordsOf(a), y = wordsOf(b); return overlap(x, y) >= 0.97 && Math.abs(String(a).length - String(b).length) <= String(a).length * 0.03; };

async function turn(q, opts = {}) {
  clearTimeout(headTimer); headTries = 0;
  const myRun = ++runId;
  if (solo() && !(opts.files && opts.files.length) && typeof mpageAsk === 'function' && mpageAsk(q)) return mpageTurn(q, opts, myRun);   // 2.35 one HTML page of your pictures and videos
  if (solo() && !(opts.files && opts.files.length) && typeof m3dAsk === 'function') { const d3 = m3dAsk(q); if (d3) return m3dTurn(q, opts, d3, myRun); }   // 2.40 a 3D model
  if (solo() && !(opts.files && opts.files.length) && typeof petAsk === 'function') { const pd = petAsk(q); if (pd) return petTurn(q, opts, pd, myRun); }   // 2.34 the AI makes your pet
  if (solo() && !(opts.files && opts.files.length) && typeof mediaKind === 'function') { const mk = mediaKind(q); if (mk) return mediaTurn(q, opts, mk, myRun); }   // 2.24 pictures and videos
  fileTurn = !!saved.fileMode || codeMode() || isFileAsk(q);
  const hasFiles = !!(opts.files && opts.files.length);
  const webWant = solo() && !hasFiles && typeof webWanted === 'function' && webWanted(q);   // 2.26 web search
  const memo = !opts.fresh && !fileTurn && !hasFiles && !webWant ? memoFind(q) : null;
  if (memo) {   // answered from memory: 0 requests
    dropHead();
    messages.push({ role: 'user', text: opts.show != null ? opts.show : q });
    const m = { role: 'killer', status: '', final: memo.a, q, show: opts.show, level: level().id, effort: curEffort(), by: killerName(), memo: true, secs: '0.0', reqs: 0 };
    messages.push(m);
    saved.last = { q, a: memo.a, by: '' };
    saved.transcript = [...(saved.transcript || []), { q, a: memo.a }].slice(-6);
    save(); renderChat();
    return;
  }
  turnDiff = solo() ? qDifficulty(q, fileTurn) : 2;   // 2.63
  const tiny = solo() && !fileTurn && !hasFiles && !webWant && !level().race && isSmallTalk(q);   // small talk: one quick reply
  const raceNow = solo() && (level().race || tiny);
  const fresh = !(saved.transcript || []).length;
  if (solo()) { saved.mix = !raceNow; saved.speed = raceNow ? 'sonic' : level().speed; }
  const mix = !!saved.mix;
  let team = AIS.filter((a) => (solo() ? isApi(a) && (saved.on[a.id] || (level().extra && !needsKey(a))) && !(raceNow && a.noJudge && !level().extra) : saved.on[a.id]));
  if (solo() && !team.length) team = AIS.filter((a) => isApi(a) && a.on && !needsKey(a));
  if (solo() && level().maxLat && !fileTurn) {   // Astra 1.5, NoMistake 1.1
    const core = JUDGE_ORDER.slice(0, 2), quick = team.filter((a) => core.includes(a.id) || !((saved.lat || {})[a.id] > level().maxLat * 1000 * effScale()));
    if (quick.length >= 4) { for (const a of team) if (!quick.includes(a)) saved.lat[a.id] = Math.round(saved.lat[a.id] * 0.85); team = quick; }   // left out this time, tried again in a few questions
  }
  const maxAsk = solo() ? (tiny ? ENGINES.sonic.maxAsk : level().maxAsk) : mix ? 8 : SPEEDS[saved.speed].maxAsk;   // Mix uses every model in your equation
  if (maxAsk && (team.length > maxAsk || (solo() && raceNow))) {
    // fastest first (measured), resting AIs last
    const quick = (a) => (FAST_JUDGES.includes(a.id) ? FAST_JUDGES.indexOf(a.id) * 10 : 100);
    const est = (a) => (solo() && raceNow && strongFree(a) ? -1e8 : 0) + ((resting[a.id] || 0) > Date.now() ? 1e9 : 0) + (((solo() && raceNow && (saved.ttfw || {})[a.id]) || saved.lat[a.id]) || (9000 + quick(a))) + (a.noJudge ? (solo() && raceNow ? 1e6 : 500) : 0);   // Sonic: tightly limited models only as a last resort
    const topFirst = (a) => (a.top && !raceNow && !((resting[a.id] || 0) > Date.now()) ? -1e9 : 0);   // 2.65: a strong free-key model is always asked (except on V)
    team = team.slice().sort((a, b) => est(a) + topFirst(a) - est(b) - topFirst(b)).slice(0, maxAsk);
    for (const a of AIS) if (saved.on[a.id] && !team.includes(a) && saved.lat[a.id]) saved.lat[a.id] = Math.round(saved.lat[a.id] * 0.85);   // give the others another try later
  }
  if (!team.length) { messages.push({ role: 'note', text: solo() ? tx('notAvailable') : 'Tick at least one AI on the left.' }); return renderChat(); }
  messages.push({ role: 'user', text: opts.show != null ? opts.show : q, files: opts.files && opts.files.length ? opts.files : undefined });
  const reqStart = useTotal();
  const msg = { role: 'killer', status: '', phase: mix ? `🧪 Mixing ${team.length} models…` : `Asking ${team.length} AIs…`, final: '', q, show: opts.show, files: opts.files, fixDepth: opts.fixDepth || 0, level: solo() ? level().id : undefined, effort: solo() ? curEffort() : undefined, code: codeMode() || undefined, ultra: ultraCode() || undefined, asked: team.map((a) => a.id), t0: Date.now(), quick: tiny || undefined, fresh };
  for (const a of team) status[a.id] = { cls: 'run', text: 'waiting…' };
  msg._reqStart = reqStart; msg.diff = turnDiff;
  messages.push(msg);
  liveMsg = msg;
  if (raceNow && !webWant) setTimeout(() => { if (messages.includes(msg)) renderChat(); }, 0);   // Sonic 2.1: the request goes out first, then the screen is drawn
  else renderChat();
  turnPlan = ''; turnVerdicts = ''; turnAlt = ''; turnSolve = '';
  if (webWant) { const w = await webSearch(q, msg, myRun); if (myRun !== runId) return; if (w) q = `${q}\n\n${w}`; }   // 2.26: results go to every model
  msg.noPlan = !!(solo() && level().planSimple && !fileTurn && !hasFiles && simpleAsk(msg.q || q));
  const planP = solo() && level().plan && mix && !tiny && !msg.noPlan ? makePlan(q, myRun) : null;   // Astra: planned while the models answer (1 request)

  // Everyone answers. Once enough good answers are in, Killer stops waiting for slow AIs (see SPEEDS).
  const results = [];
  const t0 = Date.now(); msg.t0 = t0;
  const sp = SPEEDS[saved.speed];
  const goodAt = [];   // when the 1st, 2nd, 3rd good answer arrived
  let collecting = true;   // answers that arrive after Killer stopped waiting are ignored
  // wakes the wait loop the moment a good answer arrives; a fresh one after each answer, so the loop never spins
  let gotGood, goodSignal;
  const armSignal = () => { goodSignal = new Promise((r) => { gotGood = r; }); };
  armSignal();
  const cancel = new AbortController();
  // Sonic: the first model to start typing leads and its words show at once; the rest are backups
  let lead = null, drawQueued = false;
  const firstWord = {};
  const drawLive = () => { if (drawQueued) return; drawQueued = true; requestAnimationFrame(() => { drawQueued = false; if (collecting) liveStatus(msg); }); };
  const onDeltaFor = (ai) => (sp.stream && !fileTurn ? (t) => {
    if (!collecting || (lead && lead !== ai) || myRun !== runId) return;
    if (!firstWord[ai.id]) firstWord[ai.id] = hs && ai === hs.ai && hs.first ? hs.first : Date.now() - t0;
    if (!msg.firstMs) msg.firstMs = Date.now() - t0;   // what you actually waited for the first word
    if (!lead) lead = ai;
    msg.stream = asKiller(t); drawLive();
  } : null);
  const history = sp.race ? [...(fileTurn ? [] : [SONIC_SYS(q)]), ...sonicHistory()] : transcriptMessages();   // Sonic: less to read = faster first word
  // Sonic 2.0: start with the quickest model only (1 request = 1% of the hour); ask 1 more only if no word came
  // within 0.9 s (the quickest normally starts in 0.5–0.7 s), and replace one that fails at once.
  // Other levels ask everyone at once.
  const queue = team.slice(), launched = [];
  const hs = solo() && sp.race && !fileTurn && !webWant ? takeHead(q, team) : (dropHead(), null);   // Sonic: the answer may already be on its way
  if (hs) { queue.splice(queue.indexOf(hs.ai), 1); queue.unshift(hs.ai); msg.headStart = true; cancel.signal.addEventListener('abort', () => hs.cancel.abort(), { once: true }); }
  let inflight = 0, lastLaunch = 0, finished = false;
  const doneAt = {};   // when each model finished (Astra 1.5 stops waiting for slow extras)
  const launch = (n) => { for (let k = 0; k < n && queue.length; k++) { const ai = queue.shift(); launched.push(ai); inflight++; lastLaunch = Date.now(); runOne(ai); } };
  const runOne = (ai) => (hs && ai === hs.ai ? hs.adopt(onDeltaFor(ai)) : isApi(ai) ? askAI(ai, q + turnSuffix() + (deepFor(ai) && !tiny ? EFFORT_HINT.xhigh : '') + (raceNow ? (level().sharpRace && !tiny ? SONIC_HINT : '') : answerStyle()), { history, signal: cancel.signal, onDelta: onDeltaFor(ai), effort: tiny ? 'low' : deepFor(ai) ? 'xhigh' : null }) : askAI(ai, questionFor(ai, q))).then(
    (text) => {
      if (!collecting) return setStatus(ai.id, '', 'late (skipped)');
      const r = { ai, ok: !isJunk(text), text, error: isJunk(text) ? 'not a real answer' : '', ms: Date.now() - t0, via: swappedTo[ai.id] };
      if (!r.ok && lead === ai) { lead = null; msg.stream = ''; drawLive(); }
      if (r.ok) { goodAt.push(Date.now()); gotGood(); armSignal(); saved.lat[ai.id] = Math.round(saved.lat[ai.id] ? saved.lat[ai.id] * 0.6 + r.ms * 0.4 : r.ms); }
      dbg('[killer]', ai.id, r.ok ? 'answered' : 'bad', r.ms + 'ms');
      setStatus(ai.id, r.ok ? 'ok' : 'err', r.ok ? (r.via ? `answered via ${shortModel(r.via)}` : 'answered') : 'bad answer');
      results.push(r);
    },
    (e) => { if (!collecting) return; if (lead === ai) { lead = null; msg.stream = ''; drawLive(); } setStatus(ai.id, 'err', errText(e)); results.push({ ai, ok: false, error: errText(e) }); },
  ).finally(() => {
    doneAt[ai.id] = Date.now();
    inflight--;
    const failed = !results.some((r) => r.ai === ai && r.ok);
    if (collecting && sp.hedge && failed && !goodAt.length) launch(1);   // a busy or failed model is replaced right away
    if (!inflight && !queue.length) finished = true;
    gotGood(); armSignal();
  });
  launch(sp.hedge && !fileTurn ? (hs && hs.text ? 1 : sp.hedge.first) : queue.length);   // already writing: no second request needed
  if (sp.race) await sleep(0);   // Sonic 2.1: the request leaves before the screen is redrawn (a long chat took ~45 ms)
  while (!finished && myRun === runId) {
    stepTo(msg, 'ask'); msg.phase = `${mix ? '🧪 Mixing' : 'Asking'} ${launched.length} ${mix ? 'models' : 'AIs'} · ${results.length}/${launched.length} replied`;
    liveStatus(msg);
    const now = Date.now(), x = fileTurn ? 3000 : 1000;
    if (mix) {
      // Mix waits for every model, but not forever for a slow one
      const mixWait = (solo() && level().mixWait && !fileTurn ? level().mixWait : saved.speed === 'smart' ? 90 : fileTurn ? 45 : saved.speed === 'balanced' ? 30 : saved.speed === 'fast' ? 12 : 8) * 1000 * effScale();
      if (goodAt[0] && now - goodAt[0] > mixWait) break;
      const L = level(), need = L.enough || 3;
      if (solo() && L.core && goodAt.length >= need) {   // Astra 1.5: the strongest models are always waited for, the slow extras only briefly
        const core = JUDGE_ORDER.filter((id) => launched.some((a) => a.id === id)).slice(0, L.core);
        if (core.every((id) => doneAt[id]) && now - Math.max(goodAt[need - 1], ...core.map((id) => doneAt[id])) > L.grace * 1000 * effScale()) { msg.cutWait = launched.length - results.length; break; }
      }
    } else if (sp.race) {   // Sonic: stop when the leader finishes, or 1.5 s after another model finished while the leader is still typing
      const hedgeAfter = strongFree(launched[0]) ? 2600 : Math.min(1500, Math.max(sp.hedge.after, 1.6 * (((saved.ttfw || {})[(launched[0] || {}).id]) || 0)));   // 2.0: a model that usually starts in 0.8 s gets 1.3 s before a backup is asked
      if (sp.hedge && queue.length && !lead && !goodAt.length && now - lastLaunch > hedgeAfter) launch(sp.hedge.more);   // no word yet: ask 2 more
      if (goodAt[0] && (!lead || results.some((r) => r.ok && r.ai === lead) || now - goodAt[0] > 1500)) break;
    } else if ((goodAt[2] && now - goodAt[2] > sp.after3 * x) || (goodAt[1] && now - goodAt[1] > sp.after2 * x)
      || (goodAt[0] && now - goodAt[0] > sp.after1 * x)) break;
    await Promise.race([sleep(250), goodSignal]);
  }
  collecting = false;
  cancel.abort();
  delete msg.stream;
  if (myRun !== runId) { msg.status = tx('stopped'); if (liveMsg === msg) liveMsg = null; return renderChat(true); }
  for (const [id, ms] of Object.entries(firstWord)) { saved.ttfw = saved.ttfw || {}; saved.ttfw[id] = Math.round(saved.ttfw[id] ? saved.ttfw[id] * 0.6 + ms * 0.4 : ms); }
  for (const ai of team) if (!launched.includes(ai)) setStatus(ai.id, '', 'not needed');   // Sonic: never asked, so no request used
  for (const ai of launched) {
    if (results.some((r) => r.ai === ai)) continue;
    setStatus(ai.id, 'err', 'too slow (skipped)');
    saved.lat[ai.id] = Math.max(saved.lat[ai.id] || 0, Date.now() - t0 + 3000);   // remembered, so Lite asks faster AIs next time
  }

  let good = results.filter((r) => r.ok);
  if (!good.length) {
    const why = results.map((r) => r.error).find((e) => /allowance|resting|limit/i.test(e || ''));
    msg.status = solo() ? (why ? tx('busyLimit', { name: killerName() }) : tx('couldNot', { name: killerName() }))
      : why ? 'The free AIs are resting (free limit reached). Try again in a few minutes, or add a free key.'
      : 'No AI gave an answer. Check your internet connection and try again.';
    liveMsg = null;
    return renderChat();
  }
  // 2.23 Ask back: when most models say the request is too unclear, Killer asks you first (nothing is mixed or checked)
  const asks = askOn() ? good.filter((r) => parseAsk(r.text)) : [];
  if (asks.length && asks.length * 2 >= good.length) {
    const a = asks.map((r) => ({ r, a: parseAsk(r.text) })).sort((x, y) => (y.a.opts.length >= 2) - (x.a.opts.length >= 2) || (x.r.ms || 0) - (y.r.ms || 0))[0].a;
    a.q = asKiller(a.q);
    delete msg.stream; delete msg.drafting;
    msg.ask = a;
    msg.final = a.q + (a.opts.length ? '\n' + a.opts.map((o) => '- ' + o).join('\n') : '');
    msg._doneAt = Date.now();
    msg.by = killerName();
    msg.secs = ((Date.now() - t0) / 1000).toFixed(1); msg.reqs = useTotal() - reqStart + (msg.headStart ? 1 : 0); stepsDone(msg);
    liveMsg = null;
    saved.transcript = [...(saved.transcript || []), { q: msg.q, a: msg.final }].slice(-6);
    save();
    renderChat();
    return;
  }
  if (asks.length) good = good.filter((r) => !asks.includes(r));   // a few asked, most answered: the answers are used
  // every good answer is kept, so you can read them all and pick another one
  msg.all = good.map((r) => ({ id: r.ai.id, name: r.ai.name + (r.via ? ` (via ${shortModel(r.via)})` : ''), text: cap(r.text, MAX_PER_ANSWER), secs: (r.ms / 1000).toFixed(1) }));
  if (mix && good.length > 1) {
    const agreeAll = !!(solo() && level().agreeSkip && !fileTurn && !planP && answersAgree(q, good));   // Flash/Pro 2.0 (never for code or maths: answersAgree says no; a planned answer is always mixed)
    msg.leadAgree = !!(solo() && level().skipAgree && leadAgree(q, good));   // Astra 1.5: no comparing when every answer says the same
    const pts = solo() && level().compare && !msg.leadAgree && !agreeAll ? await compareAnswers(q, good, msg, myRun) : null;
    if (myRun !== runId) { msg.status = tx('stopped'); if (liveMsg === msg) liveMsg = null; return renderChat(true); }
    if (pts) msg.conflicts = pts.length;
    if (pts && pts.length && level().settle) await settlePoints(q, good, pts, msg, myRun);   // Astra: each disputed point is worked out (1 request)
    if (planP && !agreeAll) await Promise.race([planP, sleep(['astra', 'nomistake', 'max', 't'].includes(level().id) ? 8000 : 2500)]);
    if (myRun !== runId) { msg.status = tx('stopped'); if (liveMsg === msg) liveMsg = null; return renderChat(true); }
    let res;
    if (agreeAll) {   // the strongest model that answered (the one that would have mixed)
      const top = mixerOrder(good).find((a) => good.some((r) => r.ai === a && r.text));
      const r = good.find((x) => x.ai === top) || good[0];
      res = { text: r.text, by: r.ai }; msg.noMix = true;
    } else {
      // 2.43 Supra: a second strong model writes its own full answer at the same time; the checker gets both
      const altP = solo() && level().dualMix && !fileTurn ? altMix(q, good, msg, myRun, pts) : null;
      const alt3P = solo() && level().drafts >= 3 && !fileTurn ? altMix(q, good, msg, myRun, pts, 2) : null;   // 2.50 Supra: a third expert draft
      const alt4P = solo() && level().drafts >= 4 && !fileTurn ? altMix(q, good, msg, myRun, pts, 3) : null;   // 3.1 T: a fourth expert draft
      const solveP = solo() && level().blindSolve && !fileTurn && solveWorth(msg.q || q) ? blindSolve(msg.q || q, good) : null;
      const solve2P = solveP && level().solveTwo ? blindSolve(msg.q || q, good, 1) : null;   // 2.51 Astra 2.0: two separate solvers   // the question itself, without the web results   // 2.47 Astra 1.9
      res = await combineAll(q, good, msg, myRun, pts);
      if (solveP && res) {
        const sv = await Promise.race([solveP, sleep((level().altWait || 15) * 1000 * effScale())]);
        if (sv && myRun === runId) { turnSolve = cap(sv.text, 6000); msg.solved = true; }
        const sv2 = solve2P ? await Promise.race([solve2P, sleep(3000 * effScale())]) : null;
        if (sv2 && sv2.by !== (sv && sv.by) && myRun === runId) { turnSolve = (turnSolve ? turnSolve + '\n\n=== ANOTHER SEPARATE SOLUTION (a different model, also from scratch) ===\n' : '') + cap(sv2.text, 5000); msg.solved = true; }
      }
      if (altP && res) {
        const alt = await Promise.race([altP, sleep((level().altWait || 15) * 1000 * effScale())]);
        if (alt && alt.by !== res.by && !sameText(alt.text, res.text)) { turnAlt = cap(alt.text, 9000); msg.dual = true; }
        const a3 = alt3P ? await Promise.race([alt3P, sleep((level().alt3Wait || 2) * 1000 * effScale())]) : null;   // already written by now, or it is too slow to wait for
        if (a3 && a3.by !== res.by && !sameText(a3.text, res.text) && !(alt && sameText(a3.text, alt.text))) { turnAlt = (turnAlt ? turnAlt + '\n\n=== A THIRD DRAFT (written separately by a third strong model) ===\n' : '') + cap(a3.text, 7000); msg.dual = true; msg.drafts = turnAlt.includes('A THIRD DRAFT') ? 3 : 2; }
        const a4 = alt4P ? await Promise.race([alt4P, sleep((level().alt4Wait || 2) * 1000 * effScale())]) : null;
        if (a4 && a4.by !== res.by && !sameText(a4.text, res.text) && !(alt && sameText(a4.text, alt.text)) && !(a3 && sameText(a4.text, a3.text))) { turnAlt = (turnAlt ? turnAlt + '\n\n=== A FOURTH DRAFT (written separately by a fourth strong model) ===\n' : '') + cap(a4.text, 6000); msg.dual = true; msg.drafts = (msg.drafts || 1) + 1; }
      }
    }
    if (myRun !== runId) { msg.status = tx('stopped'); if (liveMsg === msg) liveMsg = null; return renderChat(true); }
    if (res && solo()) { msg._res = res; msg._checkUntil = Date.now() + (CHECK_BUDGET[level().id] || 120) * (fileTurn ? 1.5 : 1) * (turnDiff >= 3 ? 1.5 : 1) * 1000 * effScale(); }   // 2.52: the checks after the draft have one time limit in all
    const early = res && solo() && level().verify && level().earlyVerify && level().review && !fileTurn ? verifyStart(q, res, good, msg) : undefined;   // 2.45 Astra 1.8
    if (res && solo() && level().review && !(msg.agreed = level().review === 'quick' && !fileTurn && answersAgree(q, good))) {
      if (level().liveDraft) { msg.stream = asKiller(res.text); msg.drafting = false; }   // the draft stays on screen while it is checked
      const draft0 = res.text;
      const chk = await reviewAnswer(q, res.text, res.by, good, msg, myRun, pts);
      if (myRun !== runId) { msg.status = tx('stopped'); if (liveMsg === msg) liveMsg = null; return renderChat(true); }
      if (chk) { res.text = chk.text; msg.checked = level().review === 'quick' ? 'quick' : 'full'; }
      const forced2 = level().review2Always && (solveWorth(msg.q || q) || factWorth(msg.q || q, res.text, msg));   // 2.51 Astra 2.0: a second check on every real question
      if (chk && level().review2 && myRun === runId && (!(msg.noFix = sameText(draft0, chk.text)) || forced2)) {   // Max: a different model checks the checked answer again (not needed when the 1st check changed nothing)
        if (level().liveDraft) msg.stream = asKiller(res.text);
        const chk2 = await reviewAnswer(q, res.text, chk.by, good, msg, myRun, pts, res.by, true);
        if (myRun !== runId) { msg.status = tx('stopped'); if (liveMsg === msg) liveMsg = null; return renderChat(true); }
        if (chk2) { res.text = chk2.text; msg.checked = 'twice'; }
      }
    }
    delete msg.stream; delete msg.drafting;
    if (res && solo() && level().verify && myRun === runId) await verifyFinal(q, res, good, msg, myRun, early);   // NoMistake: every fact re-checked
    if (res && solo() && (ultraCode() || level().verify) && myRun === runId) { res.text = await ultraFix(q, res.text, res.by, good, msg, myRun, pts); if (/```/.test(res.text)) msg.lint = codeIssues(res.text).length; }
    if (myRun !== runId) { msg.status = tx('stopped'); if (liveMsg === msg) liveMsg = null; return renderChat(true); }
    if (res) {
      res.text = asKiller(res.text);
      const names = good.map((r) => r.ai.name);
      msg.final = res.text; msg._doneAt = Date.now();
      const mixName = curMix().name;
      msg.by = mixName;
      msg.mixName = mixName;
      msg.mix = names;
      msg.how = `${names.join(' + ')} = ${mixName} · mixed by ${res.by.name}`;
      msg.secs = ((Date.now() - t0) / 1000).toFixed(1); msg.reqs = useTotal() - reqStart + (msg.headStart ? 1 : 0); stepsDone(msg);
      msg.status = `${mixName}: ${names.join(' + ')} · ${msg.secs}s`;
      if (solo()) hideNames(msg);
      liveMsg = null;
      for (const r of good) if (r.ai !== res.by) setStatus(r.ai.id, 'ok', 'in the mix');
      saved.last = { q: msg.q, a: res.text, by: res.by.id };
      remember(msg.q, res.text, msg);
      saved.transcript = [...(saved.transcript || []), { q: msg.q, a: res.text }].slice(-6);
      save();
      renderChat();
      studioAfter(msg);   // not awaited: Killer is free again while Studio works
      return;
    }
    stepTo(msg, 'mix'); msg.phase = 'Mixing failed, choosing the best answer instead…';
    liveStatus(msg);
  }
  let pick;
  if (sp.race) pick = { best: good.find((r) => r.ai === lead) || good.slice().sort((a, b) => a.ms - b.ms)[0], how: 'fastest answer' };
  else if (good.length === 1) pick = { best: good[0], how: mix ? 'only one answer came in, nothing to mix' : 'the only answer' };
  else pick = await chooseBest(q, good, msg, myRun);
  if (!pick || myRun !== runId) { msg.status = tx('stopped'); if (liveMsg === msg) liveMsg = null; return renderChat(true); }

  const { best, how } = pick;
  if (solo() && !mix && !tiny && level().review && myRun === runId) {   // Sonic on Extra/Max: the answer is checked too
    if (level().liveDraft) { msg.stream = asKiller(best.text); msg.drafting = false; }
    const draft0 = best.text;
    const chk = await reviewAnswer(q, best.text, best.ai, good, msg, myRun, null);
    if (chk && myRun === runId) { best.text = chk.text; msg.checked = 'full'; }
    if (chk && level().review2 && myRun === runId && !(msg.noFix = sameText(draft0, chk.text))) {
      if (level().liveDraft) msg.stream = asKiller(best.text);
      const chk2 = await reviewAnswer(q, best.text, chk.by, good, msg, myRun, null, best.ai, true);
      if (chk2 && myRun === runId) { best.text = chk2.text; msg.checked = 'twice'; }
    }
    delete msg.stream; delete msg.drafting;
    if (myRun !== runId) { msg.status = tx('stopped'); if (liveMsg === msg) liveMsg = null; return renderChat(true); }
  }
  if (solo() && level().verify && !tiny && myRun === runId) { const r = { text: best.text, by: best.ai }; await verifyFinal(q, r, good, msg, myRun); best.text = r.text; }
  if (solo() && (ultraCode() || level().verify) && myRun === runId) { best.text = await ultraFix(q, best.text, best.ai, good, msg, myRun, null); if (/```/.test(best.text)) msg.lint = codeIssues(best.text).length; }
  if (myRun !== runId) { msg.status = tx('stopped'); if (liveMsg === msg) liveMsg = null; return renderChat(true); }
  best.text = asKiller(best.text);
  msg.final = best.text; msg._doneAt = Date.now();
  msg.by = best.ai.name + (best.via ? ` (via ${shortModel(best.via)})` : '');
  msg.how = how;
  msg.secs = ((Date.now() - t0) / 1000).toFixed(1); msg.reqs = useTotal() - reqStart + (msg.headStart ? 1 : 0); stepsDone(msg);
  msg.status = `Best answer: ${best.ai.name} (${how}) · ${msg.secs}s`;
  if (solo()) hideNames(msg);
  liveMsg = null;
  saved.wins[best.ai.id] = (saved.wins[best.ai.id] || 0) + 1;
  saved.last = { q: msg.q, a: best.text, by: best.ai.id };
  remember(msg.q, best.text, msg);
  saved.transcript = [...(saved.transcript || []), { q: msg.q, a: best.text }].slice(-6);
  setStatus(best.ai.id, 'ok', '★ best');
  save();
  renderChat();
  studioAfter(msg);
}

// ---------- rendering ----------
const SPEED_NOTE = {
  sonic: 'The fastest models race; the first good answer wins.',
  lite: 'Short answers from the 3 fastest AIs. Fastest.',
  fast: 'Starts choosing once 2–3 good answers are in. About 10 s.',
  balanced: 'Waits a little longer for slower AIs.',
  smart: 'Waits for nearly everyone; 3 judges vote. Slowest, most careful.',
};
const SPEED_NAME = { sonic: '💨 Sonic', lite: '🪶 Lite', fast: '⚡ Fast', balanced: 'Balanced', smart: '🧠 Smart' };
const IDEAS = [
  ['Explain it simply', 'How does the internet actually work?'],
  ['Roblox help', 'Write a Roblox Luau script that makes a part spin slowly.'],
  ['Plan something', 'Plan a cheap 3-day trip to Tokyo.'],
  ['Compare', 'What is the difference between RAM and storage?'],
];
const SEND_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
const STOP_ICON = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2.5"/></svg>';

// Small, safe Markdown: everything is escaped first; only http(s) links are made clickable.
function inline(t) {
  const codes = [];
  t = t.replace(/`([^`\n]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  t = esc(t)
    .replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>')
    .replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>')
    .replace(/__([^_\n]+)__/g, '<b>$1</b>')
    .replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, '$1<i>$2</i>')
    .replace(/(^|[^_\w])_([^_\n]+)_(?!\w)/g, '$1<i>$2</i>')
    .replace(/~~([^~\n]+)~~/g, '<s>$1</s>');
  return t.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[+i])}</code>`);
}

// ---------- files: code in an answer becomes files you can save or preview (nothing runs by itself) ----------
const EXT = { lua: 'lua', luau: 'lua', python: 'py', py: 'py', javascript: 'js', js: 'js', mjs: 'js', typescript: 'ts', ts: 'ts', tsx: 'tsx', jsx: 'jsx',
  html: 'html', htm: 'html', css: 'css', json: 'json', markdown: 'md', md: 'md', svg: 'svg', xml: 'xml', yaml: 'yml', yml: 'yml', toml: 'toml',
  csv: 'csv', sql: 'sql', bash: 'sh', sh: 'sh', shell: 'sh', zsh: 'sh', powershell: 'ps1', ps1: 'ps1', bat: 'bat', batch: 'bat', cmd: 'bat',
  java: 'java', c: 'c', cpp: 'cpp', 'c++': 'cpp', csharp: 'cs', cs: 'cs', go: 'go', rust: 'rs', rs: 'rs', ruby: 'rb', php: 'php',
  kotlin: 'kt', swift: 'swift', ini: 'ini', text: 'txt', txt: 'txt', plaintext: 'txt' };
const BASE = { lua: 'script', py: 'main', js: 'script', ts: 'index', html: 'index', css: 'style', json: 'data', md: 'README', sh: 'run',
  ps1: 'run', bat: 'run', java: 'Main', cs: 'Program', go: 'main', rs: 'main', c: 'main', cpp: 'main', svg: 'image', csv: 'data' };
const FILE_RE = /([\w][\w.\-]*\.(?:lua|luau|py|js|mjs|ts|tsx|jsx|html?|css|json|md|txt|svg|xml|csv|ya?ml|toml|ini|sql|sh|bat|ps1|java|c|cpp|h|cs|go|rs|rb|php|kt|swift))(?![\w.])/i;
const extOf = (name) => (name.match(/\.([^.]+)$/) || [, ''])[1].toLowerCase();
const canPreview = (f) => ['html', 'htm', 'svg', 'md'].includes(extOf(f.name));

function guessLang(code) {
  const t = code.trim();
  if (/^<!doctype html|^<html/i.test(t)) return 'html';
  if (/^<svg[\s>]/i.test(t)) return 'svg';
  if (/^[{[]/.test(t)) { try { JSON.parse(t); return 'json'; } catch {} }
  return '';
}

// File name: from the fence line (```lua spin.lua), else from the line just before the block (**index.html**), else from the language.
function fileName(info, before, lang, code, used) {
  let name = (info.match(FILE_RE) || [])[1];
  let named = !!name;
  if (!name && before && before.length < 120) { name = (before.match(FILE_RE) || [])[1]; named = !!name; }
  if (!name) {
    const ext = EXT[(lang || guessLang(code)).toLowerCase()] || 'txt';
    name = (BASE[ext] || 'file') + '.' + ext;
  }
  name = name.split(/[\\/]/).pop();
  let n = name, k = 2;
  while (used.has(n.toLowerCase())) n = name.replace(/(\.[^.]+)?$/, `-${k++}$1`);
  used.add(n.toLowerCase());
  return { name: n, named };
}

function saveBlob(name, blob) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
}
const saveFile = (f) => saveBlob(f.name, new Blob([f.code.endsWith('\n') ? f.code : f.code + '\n'], { type: 'text/plain;charset=utf-8' }));

// A plain .zip (stored, no compression) so several files download at once.
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(b) { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function makeZip(files) {
  const enc = new TextEncoder(), parts = [], dir = [];
  let off = 0;
  const d = new Date(), time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  for (const f of files) {
    const name = enc.encode(f.name), data = enc.encode(f.code.endsWith('\n') ? f.code : f.code + '\n'), crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
    h.setUint16(10, time, true); h.setUint16(12, date, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true);
    h.setUint32(22, data.length, true); h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
    parts.push(h, name, data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
    c.setUint16(12, time, true); c.setUint16(14, date, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true);
    c.setUint32(24, data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, off, true);
    dir.push(c, name);
    off += 30 + name.length + data.length;
  }
  const size = dir.reduce((s, x) => s + (x.byteLength || x.length), 0);
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true);
  e.setUint32(12, size, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...dir, e], { type: 'application/zip' });
}

// Put into every previewed page first. A sandboxed page can't use localStorage/sessionStorage/cookies (using them
// crashes the page's script, so the preview stays empty): give it stand-ins that keep data while the preview is open.
// It also reports the page's errors so Killer can show them under the preview.
const PREVIEW_SHIM = `<script>(function(){
function S(){var d=Object.create(null);return{get length(){return Object.keys(d).length},key:function(i){var k=Object.keys(d);return i<k.length?k[i]:null},getItem:function(k){k=String(k);return k in d?d[k]:null},setItem:function(k,v){d[String(k)]=String(v)},removeItem:function(k){delete d[String(k)]},clear:function(){d=Object.create(null)}}}
['localStorage','sessionStorage'].forEach(function(n){try{window[n].length}catch(e){try{Object.defineProperty(window,n,{value:S(),configurable:true})}catch(_){}}});
try{document.cookie}catch(e){var c='';try{Object.defineProperty(document,'cookie',{get:function(){return c},set:function(v){c=String(v).split(';')[0]},configurable:true})}catch(_){}}
var sent=0;function tell(m){if(sent++<3)try{parent.postMessage({type:'killer-preview-error',msg:String(m).slice(0,300)},'*')}catch(_){}}
window.addEventListener('error',function(e){tell((e.message||'Error')+(e.lineno?' (line '+e.lineno+')':''))});
window.addEventListener('unhandledrejection',function(e){tell(e.reason&&e.reason.message||e.reason)});
})();<\/script>`;
function withShim(h) {
  const at = (re) => { const m = h.match(re); return m ? m.index + m[0].length : -1; };
  let i = at(/<head\b[^>]*>/i);
  if (i < 0) i = at(/<html\b[^>]*>/i);
  if (i < 0) i = at(/<!doctype[^>]*>/i);
  if (i < 0) i = 0;
  return h.slice(0, i) + PREVIEW_SHIM + h.slice(i);
}

// The page to show for a file. An HTML file gets the CSS/JS files from the same answer put inside it.
function previewHtml(f, files) {
  return withShim(pageFor(f, files));
}
function pageFor(f, files) {
  const ext = extOf(f.name);
  if (ext === 'svg') return `<!doctype html><meta charset="utf-8"><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#fff">${f.code}</body>`;
  let h = f.code;
  const late = [];   // "defer" scripts: once put inside the page they must run at the end, after the page exists
  const endBody = (x) => { if (x) h = /<\/body>/i.test(h) ? h.replace(/<\/body>(?![\s\S]*<\/body>)/i, () => x + '</body>') : h + x; };
  const others = files.filter((x) => x !== f);
  for (const o of others) {
    const n = o.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (extOf(o.name) === 'css') h = h.replace(new RegExp(`<link[^>]*href=["']?(\\./)?${n}["']?[^>]*>`, 'gi'), () => { o.used = true; return `<style>\n${o.code}\n</style>`; });
    if (extOf(o.name) === 'js') h = h.replace(new RegExp(`<script([^>]*)src=["']?(\\./)?${n}["']?([^>]*)>\\s*</script>`, 'gi'), (_, a, b, c) => {
      o.used = true;
      const attrs = (a + c).replace(/\s+(defer|async)\b(=["']?[^"'\s>]*["']?)?/gi, '');
      const tag = `<script${attrs}>\n${o.code.replace(/<\/script/gi, '<\\/script')}\n</script>`;
      if (/\bdefer\b/i.test(a + c) && !/type=["']?module/i.test(a + c)) { late.push(tag); return ''; }
      return tag;
    });
  }
  endBody(late.join(''));
  // Only one page in the answer: CSS/JS that the page doesn't mention are added anyway.
  if (files.filter((x) => /^html?$/.test(extOf(x.name))).length === 1) {
    const css = others.filter((o) => extOf(o.name) === 'css' && !o.used).map((o) => `<style>\n${o.code}\n</style>`).join('');
    const js = others.filter((o) => extOf(o.name) === 'js' && !o.used).map((o) => `<script>\n${o.code.replace(/<\/script/gi, '<\\/script')}\n</script>`).join('');
    if (css) h = /<\/head>/i.test(h) ? h.replace(/<\/head>/i, () => css + '</head>') : css + h;
    endBody(js);
  }
  for (const o of others) delete o.used;
  return h;
}

// ---------- the preview panel ----------
const pv = { files: null, f: null, tab: 'code', pending: null };
function openPreview(files, k, tab) {
  const f = files[k];
  pv.files = files; pv.f = f;
  pv.tab = tab || (canPreview(f) ? 'preview' : 'code');
  $('pvName').textContent = f.name;
  $('pvMeta').textContent = tx('linesN', { n: f.code.split('\n').length });
  $('pvTabs').hidden = !canPreview(f);
  document.body.classList.add('pvopen');
  showPreviewTab();
}
function showPreviewTab() {
  const f = pv.f, ext = extOf(f.name);
  for (const b of $('pvTabs').querySelectorAll('button')) b.classList.toggle('on', b.dataset.tab === pv.tab);
  const frame = $('pvFrame');
  frame.hidden = $('pvMd').hidden = $('pvCode').hidden = true;
  $('pvNote').textContent = '';
  if (pv.tab === 'preview' && ext === 'md') { $('pvMd').innerHTML = md(f.code); $('pvMd').hidden = false; return; }
  if (pv.tab === 'preview') {
    // Runs only here, in a sandboxed page with no access to the extension, and only because you clicked Preview.
    pv.pending = previewHtml(f, pv.files);
    frame.hidden = false;
    frame.src = 'preview.html?' + Date.now();
    return;
  }
  frame.src = 'about:blank';
  $('pvCode').innerHTML = f.code.replace(/\n$/, '').split('\n').map((l) => `<span>${esc(l) || ' '}</span>`).join('\n');
  $('pvCode').hidden = false;
  if (!canPreview(f)) $('pvNote').textContent = ext === 'lua' ? tx('luaNote') : tx('noPreviewNote');
}
function closePreview() {
  document.body.classList.remove('pvopen', 'pvwide');
  $('pvFrame').src = 'about:blank';
  pv.f = null;
}
window.addEventListener('message', (e) => {
  if (e.source !== $('pvFrame').contentWindow || !e.data) return;
  if (e.data.type === 'killer-preview-error' && pv.f && pv.tab === 'preview') {
    if (!$('pvNote').textContent) $('pvNote').textContent = tx('pageError', { msg: String(e.data.msg || '').slice(0, 300) });
    return;
  }
  if (e.data.type !== 'killer-preview-ready' || pv.pending == null) return;
  e.source.postMessage({ type: 'killer-preview', html: pv.pending }, '*');
  pv.pending = null;
});

// Maths: the models often write LaTeX (\frac{1}{x}, \( … \), \[ … \]). Killer shows it as plain symbols instead
// (1/x, ×, √, ², ≤ …); an equation on its own line is centred.
const TEX_SYM = { cdot: '·', times: '×', div: '÷', pm: '±', mp: '∓', le: '≤', leq: '≤', ge: '≥', geq: '≥', neq: '≠', ne: '≠', approx: '≈', sim: '∼', equiv: '≡', propto: '∝',
  to: '→', rightarrow: '→', leftarrow: '←', Rightarrow: '⇒', Leftarrow: '⇐', Longrightarrow: '⟹', implies: '⟹', iff: '⟺', Leftrightarrow: '⇔', mapsto: '↦',
  infty: '∞', sum: 'Σ', prod: 'Π', int: '∫', oint: '∮', partial: '∂', nabla: '∇', in: '∈', notin: '∉', subset: '⊂', subseteq: '⊆', cup: '∪', cap: '∩', emptyset: '∅',
  forall: '∀', exists: '∃', neg: '¬', land: '∧', lor: '∨', angle: '∠', perp: '⊥', parallel: '∥', circ: '∘', degree: '°', ldots: '…', dots: '…', cdots: '⋯', mid: '|', lvert: '|', rvert: '|', vert: '|',
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', iota: 'ι', kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ',
  sigma: 'σ', tau: 'τ', upsilon: 'υ', phi: 'φ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω', Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π', Sigma: 'Σ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω',
  quad: '  ', qquad: '    ', ',': ' ', ';': ' ', ':': ' ', '!': '', '{': '{', '}': '}', '%': '%', '$': '$', '#': '#', '&': '&', '_': '_', ' ': ' ', '\\': '\n' };
const TEX_BB = { R: 'ℝ', N: 'ℕ', Z: 'ℤ', Q: 'ℚ', C: 'ℂ' };
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾', n: 'ⁿ', i: 'ⁱ', x: 'ˣ', k: 'ᵏ', T: 'ᵀ' };
const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉', '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎', a: 'ₐ', e: 'ₑ', i: 'ᵢ', n: 'ₙ', x: 'ₓ', k: 'ₖ', m: 'ₘ', o: 'ₒ', p: 'ₚ', s: 'ₛ', t: 'ₜ', r: 'ᵣ' };
function texToText(t) {
  let i = 0;
  const group = () => {   // one argument: {…} or a single character / command
    while (t[i] === ' ') i++;
    if (t[i] === '{') { let d = 1, j = i + 1; while (j < t.length && d) { if (t[j] === '{') d++; else if (t[j] === '}') d--; j++; } const g = t.slice(i + 1, j - 1); i = j; return conv(g); }
    if (t[i] === '\\') { const m = t.slice(i).match(/^\\([A-Za-z]+|.)/); i += m[0].length; return conv(m[0]); }
    return t[i++] || '';
  };
  const wrap = (x) => (/^[\w.]+$|^[^\s+\-*/=]$/.test(x) ? x : `(${x})`);
  const script = (x, map, mark) => ([...x].every((c) => map[c]) ? [...x].map((c) => map[c]).join('') : `${mark}${wrap(x)}`);
  const conv = (src) => { const save = [t, i]; t = src; i = 0; let out = '';
    while (i < t.length) {
      const c = t[i];
      if (c === '\\') {
        const m = t.slice(i).match(/^\\([A-Za-z]+|.)/); i += m[0].length; const n = m[1];
        if (n === 'frac' || n === 'dfrac' || n === 'tfrac') { const a = group(), b = group(); out += `${wrap(a)}/${wrap(b)}`; }
        else if (n === 'sqrt') { let k = ''; if (t[i] === '[') { const j = t.indexOf(']', i); k = t.slice(i + 1, j); i = j + 1; } const a = group(); out += (k === '3' ? '∛' : k === '4' ? '∜' : k ? script(k, SUP, '^') : '') + '√' + wrap(a); }
        else if (/^(text|mathrm|mathbf|mathit|operatorname|textbf|textit|mathsf|boxed|bm|vec|hat|bar|overline|underline)$/.test(n)) out += group();
        else if (n === 'mathbb') { const a = group(); out += TEX_BB[a] || a; }
        else if (/^(left|right|big|Big|bigg|Bigg|displaystyle|textstyle|limits|nolimits)$/.test(n)) { /* sizing only */ }
        else if (n === 'begin' || n === 'end') group();
        else if (TEX_SYM[n] != null) out += TEX_SYM[n];
        else if (/^(sin|cos|tan|log|ln|exp|lim|max|min|det|gcd|mod)$/.test(n)) out += n;
        else out += n;
      } else if (c === '^' || c === '_') { i++; const a = group(); out += a === '\\circ' || a === '∘' ? '°' : script(a, c === '^' ? SUP : SUB, c); }
      else if (c === '{' || c === '}') i++;
      else if (c === '&') i++;
      else { out += c; i++; }
    }
    const r = out; [t, i] = save; return r; };
  return conv(t).replace(/[ \t]{2,}/g, ' ').trim();
}
// LaTeX blocks become their own centred line (marked with \u0003, styled after rendering); inline LaTeX becomes plain text
function mathPass(src) {
  return String(src).split(/(```[\s\S]*?(?:```|$))/).map((part, k) => (k % 2 ? part : part
    .replace(/\\\[([\s\S]+?)\\\]|\$\$([\s\S]+?)\$\$/g, (_, a, b) => `\n\n\u0003${texToText((a || b).replace(/\s*\n\s*/g, ' ')).replace(/\n+/g, '\n\u0003')}\n\n`)
    .replace(/\\\(([\s\S]+?)\\\)/g, (_, a) => texToText(a))
    .replace(/(^|[^\\$\w])\$([^$\n]*\\[A-Za-z][^$\n]*)\$/g, (_, pre, a) => pre + texToText(a)))).join('');
}

function md(src, files) {
  if (/\\[([]|\$\$|\\(frac|sqrt|cdot|times|le|ge|text)\b/.test(src || '')) return md0(mathPass(src), files).replace(/<p>\u0003([\s\S]*?)<\/p>/g, (_, x) => `<div class="mathblock">${x.replace(/<br>\u0003/g, '<br>')}</div>`).replace(/\u0003/g, '');
  return md0(src, files);
}
function md0(src, files) {
  const lines = String(src || '').replace(/\r/g, '').split('\n');
  const out = [];
  let i = 0;
  const isTableSep = (l) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(l);
  const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
  while (i < lines.length) {
    const l = lines[i];
    const fence = l.match(/^\s*(```|~~~)\s*([\w+#.-]*)(.*)$/);
    if (fence) {
      const body = [];
      let j = i - 1;
      while (j >= 0 && !lines[j].trim()) j--;
      const before = j >= 0 ? lines[j].replace(/[*`_#>]/g, '').trim() : '';
      i++;
      while (i < lines.length && !lines[i].trim().startsWith(fence[1])) body.push(lines[i++]);
      i++;
      const code = body.join('\n');
      let btns = '', label = esc(fence[2] || 'code');
      if (files && code.trim()) {
        const lang = fence[2] || guessLang(code);
        const fn = fileName(fence[2] + ' ' + fence[3], before, lang, code, files.used || (files.used = new Set()));
        const dm = `${fence[3]} ${before}`.match(/([A-Za-z]\w*(?:[/\\]\w+)*)[/\\]([\w.-]+\.\w+)/);
        const k = files.push({ name: fn.name, named: fn.named, lang, code, run: STUDIO_RUN.test(before) && !fn.named, dir: dm && dm[2] === fn.name ? dm[1].trim() : '' }) - 1;
        label = `📄 ${esc(fn.name)}`;
        btns = `<button type="button" data-save="${k}" title="${esc(tx('saveFileT'))}">⬇ ${esc(tx('save'))}</button><button type="button" data-pv="${k}" title="${canPreview(files[k]) ? tx('preview') : tx('open')}">👁 ${canPreview(files[k]) ? tx('preview') : tx('open')}</button>` + pluginBtns(files[k], k);
      }
      out.push(`<div class="code"><div class="bar"><span class="fname">${label}</span><span class="cbtns"><button type="button" data-cc>${esc(tx('copy'))}</button>${btns}</span></div><pre>${esc(code)}</pre></div>`);
      continue;
    }
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = l.match(/^\s*(#{1,6})\s+(.*)$/))) { const n = Math.min(4, m[1].length); out.push(`<h${n}>${inline(m[2])}</h${n}>`); i++; continue; }
    if (/^\s*([-*_])\s*(\1\s*){2,}$/.test(l)) { out.push('<hr>'); i++; continue; }
    if (/\|/.test(l) && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const head = cells(l);
      i += 2;
      const rows = [];
      while (i < lines.length && /\|/.test(lines[i]) && lines[i].trim()) rows.push(cells(lines[i++]));
      out.push(`<table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
      continue;
    }
    if (/^\s*>/.test(l)) {
      const q = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) q.push(lines[i++].replace(/^\s*>\s?/, ''));
      out.push(`<blockquote>${md(q.join('\n'))}</blockquote>`);
      continue;
    }
    const li = (s) => s.match(/^\s*([-*+•]|\d+[.)])\s+(.*)$/);
    if (li(l)) {
      const ordered = /\d/.test(li(l)[1]);
      const start = ordered ? parseInt(li(l)[1], 10) : 1;
      const items = [];
      const sameKind = (s) => { const x = li(s || ''); return x && /\d/.test(x[1]) === ordered; };
      while (i < lines.length) {
        const x = li(lines[i]);
        if (x && /\d/.test(x[1]) === ordered) items.push(x[2]);
        else if (/^\s{2,}\S/.test(lines[i]) && items.length) items[items.length - 1] += ' ' + lines[i].trim();
        else if (!lines[i].trim()) {   // blank lines between items keep one list (so it counts 1, 2, 3)
          let j = i;
          while (j < lines.length && !lines[j].trim()) j++;
          if (!sameKind(lines[j])) break;
          i = j;
          continue;
        } else break;
        i++;
      }
      out.push(ordered ? `<ol${start > 1 ? ` start="${start}"` : ''}>${items.map((x) => `<li>${inline(x)}</li>`).join('')}</ol>` : `<ul>${items.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`);
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^\s*(```|~~~|#{1,6}\s|>|([-*+•]|\d+[.)])\s)/.test(lines[i])
      && !(/\|/.test(lines[i]) && i + 1 < lines.length && isTableSep(lines[i + 1]))) para.push(lines[i++]);
    if (!para.length) para.push(lines[i++]);   // never get stuck on an odd line
    out.push(`<p>${para.map(inline).join('<br>')}</p>`);
  }
  return out.join('');
}

function modelSelect(a) {
  if (!isApi(a) || !saved.on[a.id] || (needsKey(a) && !saved.keys[a.id])) return '';
  const list = loadedModels[a.prov || a.id] || [];
  const chosen = saved.models[a.id] || '';
  const opts = [`<option value="">Auto${autoModels[a.id] ? ': ' + esc(autoModels[a.id]) : ''}</option>`]
    .concat(list.map((m) => `<option value="${esc(m)}" ${m === chosen ? 'selected' : ''}>${esc(m)}</option>`));
  if (chosen && !list.includes(chosen)) opts.push(`<option value="${esc(chosen)}" selected>${esc(chosen)}</option>`);
  return `<select class="model" data-model="${a.id}" title="Model">${opts.join('')}</select>`;
}

function aiRow(a) {
  const st = status[a.id];
  const w = saved.wins[a.id] ? `<span class="w" title="Times chosen as the best answer">★${saved.wins[a.id]}</span>` : '';
  const btn = needsKey(a) ? `<button type="button" data-key="${a.id}" title="${saved.keys[a.id] ? 'Change' : 'Add'} your free API key">${saved.keys[a.id] ? '🔑' : '+ key'}</button>` : '';
  return `<div class="airow"><label class="ai"><input type="checkbox" data-id="${a.id}" ${saved.on[a.id] ? 'checked' : ''}>
    <span class="n">${esc(a.name)}${w}</span><span class="s ${st ? st.cls : ''}" data-s="${a.id}" title="${esc(st ? st.text : '')}">${esc(st ? st.text : '')}</span>${btn}</label>${modelSelect(a)}</div>`;
}

function group(key, title, list, note, openByDefault) {
  const on = list.filter((a) => saved.on[a.id]).length;
  const open = saved.grpOpen && key in saved.grpOpen ? saved.grpOpen[key] : (openByDefault || on > 0);
  return `<details class="box" data-grp="${key}" ${open ? 'open' : ''}><summary>${title} <span class="count">${on}/${list.length}</span></summary>
    ${note ? `<div class="grpnote">${note}</div>` : ''}${list.map(aiRow).join('')}<div style="height:4px"></div></details>`;
}

// ---------- plugins ----------
// A plugin can add instructions to every question, and a button on matching code files that sends the file
// somewhere (only when you click it: nothing runs or is sent by itself).
const STUDIO_PROMPT = 'Context: I make games in Roblox Studio. Write Roblox Luau. For every script, put a bold line just before its code block with where it goes and its name, like **ServerScriptService/Main.server.lua** (Script), **StarterPlayer/StarterPlayerScripts/Controls.client.lua** (LocalScript) or **ReplicatedStorage/Utils.lua** (ModuleScript). Give complete scripts, never partial ones. For code that should run once in Studio to build or change the place (make parts, models, terrain, folders, GUIs, set properties), put the bold line **Run in Studio** just before its code block instead: it runs once in edit mode, like the command bar.';
const STUDIO_RUN = /\b(run (it |this )?(once )?in studio|command bar|run once)\b/i;
const BUILTIN_PLUGINS = [
  { id: 'roblox', icon: '🎮', name: 'Roblox Studio', desc: 'Luau answers made for Roblox, with a ▶ Studio button on .lua files that puts the script into your open place (through the StudioRelay bridge).', prompt: STUDIO_PROMPT, types: ['lua', 'luau'], studio: true },
  { id: 'teacher', icon: '🎓', name: 'Teacher', desc: 'Explains step by step in simple words, with a small example.', prompt: 'Explain like a patient teacher: step by step, simple words, and one small example. Short sentences.' },
  { id: 'coder', icon: '🧑‍💻', name: 'Clean code', desc: 'Code with comments, error handling and a short "how to run" note.', prompt: 'When you write code: add short comments, handle errors, and end with a 1–3 line "How to run" note.' },
];
const plugState = () => (saved.plugins = saved.plugins || { on: {}, custom: [] });
const allPlugins = () => BUILTIN_PLUGINS.concat(plugState().custom);
const activePlugins = () => allPlugins().filter((p) => plugState().on[p.id]);
function pluginText() {
  const list = activePlugins().filter((p) => p.prompt && p.prompt.trim());
  return list.length ? '\n\n(' + list.map((p) => p.prompt.trim()).join(' ') + ')' : '';
}
const extOfName = (n) => (String(n).match(/\.([^.]+)$/) || [, ''])[1].toLowerCase();
function pluginBtns(f, k) {
  return activePlugins().filter((p) => (p.studio || p.url) && (p.types || []).includes(extOfName(f.name)))
    .map((p) => `<button type="button" data-plug="${k}:${esc(p.id)}" title="${p.studio && f.run ? esc(tx('runOnceT')) : esc(tx('sendFileT', { name: p.name }))}">▶ ${p.studio ? esc(f.run ? tx('runInStudio') : tx('studioWord')) : esc(p.name)}</button>`).join('');
}
function renderPlugins() {
  const st = plugState();
  const row = (p) => `<div class="plug${st.on[p.id] ? ' on' : ''}"><label><input type="checkbox" data-plugon="${esc(p.id)}" ${st.on[p.id] ? 'checked' : ''}>
      <span class="pi">${esc(p.icon || '🧩')}</span><span class="pn">${esc(p.name)}</span></label>
      ${p.builtin === false || st.custom.includes(p) ? `<button type="button" data-plugedit="${esc(p.id)}" title="${esc(tx('edit'))}">✎</button><button type="button" data-plugdel="${esc(p.id)}" title="${esc(tx('deleteT'))}">🗑</button>` : ''}
      <div class="pd">${esc(p.desc || p.prompt || '')}</div>
      ${p.studio && st.on[p.id] ? `<div class="pstat" id="studioStat">${esc(tx('checkingBridge'))}</div>
        <label class="pauto" title="${esc(tx('studioAutoT'))}"><span>⚡ <b>${esc(tx('lenAuto'))}</b>: ${esc(tx('studioAutoLabel'))}</span><input type="checkbox" class="switch" data-studioauto ${st.studioAuto ? 'checked' : ''}></label>` : ''}</div>`;
  $('plugList').innerHTML = allPlugins().map(row).join('');
  $('plugCount').textContent = activePlugins().length + '/' + allPlugins().length;
  const act = activePlugins();
  $('plugHint').hidden = !act.length;
  $('plugHint').textContent = act.map((p) => p.icon || '🧩').join('') + (st.on.roblox && st.studioAuto ? '⚡' : '') + ' ' + (act.length === 1 ? act[0].name : tx('pluginsN', { n: act.length })) + (st.on.roblox && st.studioAuto ? ' (auto)' : '');
  if (st.on.roblox) studioStatus();
}
const bg = (msg) => new Promise((res) => {
  try { chrome.runtime.sendMessage(msg, (r) => res(chrome.runtime.lastError ? { ok: false, error: chrome.runtime.lastError.message } : r || { ok: false, error: 'no answer' })); }
  catch (e) { res({ ok: false, error: errText(e) }); }
});
async function studioStatus() {
  const r = await bg({ type: 'status' });
  const el = $('studioStat');
  if (!el) return r;
  if (!r.ok) el.textContent = '⚪ ' + tx('bridgeOff');
  else if (!r.data.paired) el.textContent = '🟡 ' + tx('notPaired');
  else if (!r.data.studio) el.textContent = '🟡 ' + tx('studioOff');
  else el.textContent = '🟢 ' + (r.data.place ? tx('connectedTo', { place: r.data.place }) : tx('connected'));
  return r;
}

// ▶ Studio: you check where the script goes, then it is written into the open place.
function studioTarget(f) {
  const base = f.name.replace(/\.(lua|luau)$/i, '');
  const name = base.replace(/\.(server|client|module)$/i, '') || 'Script';
  const dir = (f.dir || '').replace(/[\\/]+/g, '.').replace(/^game\./i, '').replace(/^\.+|\.+$/g, '');
  let cls = /\.server$/i.test(base) ? 'Script' : /\.client$/i.test(base) ? 'LocalScript' : /\.module$/i.test(base) ? 'ModuleScript' : '';
  if (!cls) cls = /ReplicatedStorage|ServerStorage|Modules?\b/i.test(dir) ? 'ModuleScript' : /StarterPlayerScripts|StarterCharacterScripts|StarterGui|StarterPack/i.test(dir) ? 'LocalScript' : /^\s*local\s+\w+\s*=\s*\{\s*\}[\s\S]*\breturn\s+\w+\s*$/.test(f.code) ? 'ModuleScript' : 'Script';
  const parent = dir || (cls === 'LocalScript' ? 'StarterPlayer.StarterPlayerScripts' : cls === 'ModuleScript' ? 'ReplicatedStorage' : 'ServerScriptService');
  return { path: parent + '.' + name, cls };
}
const isStudioFile = (f) => ['lua', 'luau'].includes(extOfName(f.name)) || /^(lua|luau)$/i.test(f.lang || '');
function studioNotReady(r) {
  if (!r.ok) return tx('bridgeOff');
  if (!r.data.paired) return tx('notPaired');
  if (!r.data.studio) return tx('studioOff');
  return '';
}
// one file -> Studio: scripts are written, "Run in Studio" code runs once
async function studioDo(f, target) {
  const t = target || studioTarget(f);
  const cmd = f.run ? { tool: 'run', code: f.code } : { tool: 'write', path: t.path, class: t.cls, source: f.code };
  const r = await bg({ type: 'call', cmd });
  const res = r.ok ? r.data : { ok: false, text: r.error };
  return { label: f.run ? `Ran ${f.name}` : `${t.path} (${t.cls})`, ok: !!(res && res.ok), text: String((res && res.text) || '').slice(0, 800) };
}
function studioLog(m, item) {
  m.studio = m.studio || { items: [] };
  m.studio.items.push(item);
  save(); renderChat(true);
}
function studioLogHtml(m, i) {
  const st = m.studio;
  if (!st) return '';
  const fails = st.items.filter((x) => !x.ok).length;
  const rows = st.items.map((x) => `<div class="sl ${x.ok ? 'good' : 'bad'}"><span>${x.ok ? '✓' : '✗'}</span><b>${esc(x.label)}</b>${x.text ? `<small>${esc(x.text.split('\n').slice(0, 6).join('\n'))}</small>` : ''}</div>`).join('');
  return `<div class="studiolog"><div class="slh">🎮 Roblox Studio${st.auto ? ' · ⚡ auto' : ''}${st.busy ? ' · ' + tx('working') : st.items.length ? ` · ${tx('doneN', { n: st.items.length - fails })}${fails ? `, ${tx('failedN', { n: fails })}` : ''}` : ''}
      <span class="slacts">${!st.busy && fails && !st.err ? `<button type="button" data-studiofix="${i}" title="${esc(tx('askFixT'))}">${esc(tx('askFix'))}</button>` : ''}${!st.busy ? `<button type="button" data-studioredo="${i}" title="${esc(tx('sendAgainT'))}">${esc(tx('sendAgain'))}</button>` : ''}</span></div>
      ${st.err ? `<div class="sl bad"><span>✗</span><b>${esc(st.err)}</b></div>` : ''}${rows}${st.fixing ? `<div class="sl"><span>🔧</span><b>${esc(tx('fixingTry', { n: st.fixing }))}</b></div>` : ''}</div>`;
}
// Auto: after an answer, everything for Studio in it is sent (in the order of the answer).
async function sendAllToStudio(m, auto) {
  if (!m._files) renderChat(true);
  const files = (m._files || []).filter(isStudioFile);
  if (!files.length) return false;
  m.studio = { items: [], busy: true, auto };
  save(); renderChat(true);
  const why = studioNotReady(await bg({ type: 'status' }));
  if (why) m.studio.err = why;
  else for (const f of files) { m.studio.items.push(await studioDo(f)); renderChat(true); }
  m.studio.busy = false;
  save(); renderChat(true);
  return true;
}
const STUDIO_FIX_MAX = 2;
function studioFixText(m) {
  const bad = (m.studio.items || []).filter((x) => !x.ok);
  return `I put your code into Roblox Studio and this failed:\n\n${bad.map((x) => `- ${x.label}: ${x.text}`).join('\n')}${m.studio.err ? `\n- ${m.studio.err}` : ''}\n\nFix it. Give the corrected complete code again, with the same bold lines (where each script goes, or **Run in Studio**).`;
}
function askStudioFix(m) {
  if (busy) return;
  m.studio.fixing = undefined;
  send(studioFixText(m), { show: tx('fixShow'), fixDepth: (m.fixDepth || 0) + 1 });
}
async function studioAfter(m) {
  const st = plugState();
  if (!st.on.roblox || !st.studioAuto || !m.final) return;
  if (!(await sendAllToStudio(m, true))) return;
  // something broke: ask the AIs for a fix by itself (twice at most), unless you already asked something else
  const failed = m.studio.items.some((x) => !x.ok && !/not running|not paired|not connected/i.test(x.text));
  if (failed && !m.studio.err && (m.fixDepth || 0) < STUDIO_FIX_MAX && !busy && messages[messages.length - 1] === m) {
    m.studio.fixing = (m.fixDepth || 0) + 1;
    renderChat(true);
    setTimeout(() => { if (!busy && messages[messages.length - 1] === m) askStudioFix(m); else { m.studio.fixing = undefined; renderChat(true); } }, 1200);
  }
}

// ▶ Studio / ▶ Run in Studio by hand: you check first.
let studioFile = null, studioMsg = null;
async function openStudioDlg(f, m) {
  studioFile = f; studioMsg = m || null;
  const t = studioTarget(f);
  $('sdNote').innerHTML = esc(tx('sdNote', { name: '\u0001' })).replace('\u0001', `<b id="sdName">${esc(f.name)}</b>`);
  $('sdTitle').textContent = f.run ? tx('sdRunTitle') : tx('sdSendTitle');
  $('sdNote').hidden = !!f.run;
  $('sdRunNote').hidden = !f.run;
  $('sdWhereRow').hidden = $('sdTypeRow').hidden = !!f.run;
  $('sdPath').value = t.path;
  $('sdClass').value = t.cls;
  $('sdSend').textContent = f.run ? tx('run') : tx('sendBtn');
  $('sdMsg').textContent = tx('checkingBridge');
  $('sdMsg').className = 'sdmsg';
  $('sdSend').disabled = false;
  $('studioDlg').hidden = false;
  const r = await bg({ type: 'status' });
  const why = studioNotReady(r);
  $('sdMsg').textContent = why ? '🟡 ' + why : `🟢 ${tx('ready')}${r.data.place ? ': ' + r.data.place : ''}. ${f.run ? tx('clickRun') : tx('checkSend')}`;
}
async function sendStudio() {
  const path = $('sdPath').value.trim().replace(/^game\./i, '');
  if (!studioFile || (!studioFile.run && !path)) return;
  $('sdSend').disabled = true;
  $('sdMsg').textContent = studioFile.run ? tx('runningStudio') : tx('sendingStudio');
  const item = await studioDo(studioFile, { path, cls: $('sdClass').value });
  $('sdMsg').textContent = item.ok ? `✓ ${item.text || tx('done')} ${tx('undoNote')}` : `✗ ${item.text || tx('failed')}`;
  $('sdMsg').className = 'sdmsg ' + (item.ok ? 'good' : 'bad');
  $('sdSend').disabled = false;
  if (studioMsg) studioLog(studioMsg, item);
}

// Your own plugins: instructions, and optionally a button that sends matching files to an app on this PC.
let editingPlug = null;
function openPlugEditor(p) {
  editingPlug = p || null;
  $('peTitle').textContent = p ? tx('editPlugin') : tx('addPluginTitle');
  $('peIcon').value = p ? p.icon || '' : '🧩';
  $('peName').value = p ? p.name : '';
  $('pePrompt').value = p ? p.prompt || '' : '';
  $('peUrl').value = p ? p.url || '' : '';
  $('peTypes').value = p ? (p.types || []).join(', ') : '';
  $('peMsg').textContent = '';
  $('plugDlg').hidden = false;
  $('peName').focus();
}
async function savePlug() {
  const name = $('peName').value.trim().slice(0, 40);
  const prompt = $('pePrompt').value.trim().slice(0, 2000);
  const url = $('peUrl').value.trim();
  const types = $('peTypes').value.toLowerCase().split(/[\s,;.]+/).filter(Boolean).slice(0, 20);
  if (!name) { $('peMsg').textContent = tx('peNeedName'); return; }
  if (!prompt && !url) { $('peMsg').textContent = tx('peNeedWhat'); return; }
  if (url) {
    let u;
    try { u = new URL(url); } catch { $('peMsg').textContent = tx('peBadUrl'); return; }
    if (!/^https?:$/.test(u.protocol) || !['localhost', '127.0.0.1'].includes(u.hostname)) { $('peMsg').textContent = tx('peLocalOnly'); return; }
    if (!types.length) { $('peMsg').textContent = tx('peNeedTypes'); return; }
    const ok = await chrome.permissions.request({ origins: [`${u.protocol}//${u.hostname}/*`] }).catch(() => false);
    if (!ok) { $('peMsg').textContent = tx('pePerm'); return; }
  }
  const st = plugState();
  const p = editingPlug || { id: 'p' + Date.now() };
  Object.assign(p, { icon: ($('peIcon').value.trim() || '🧩').slice(0, 4), name, prompt, url, types, desc: prompt || `Sends ${types.join(', ')} files to ${url}` });
  if (!editingPlug) { st.custom.push(p); st.on[p.id] = true; }
  save(); renderPlugins(); renderChat(true);
  $('plugDlg').hidden = true;
}
async function sendToApp(p, f) {
  try {
    const r = await fetch(p.url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ from: 'Killer', plugin: p.name, name: f.name, language: f.lang || extOfName(f.name), code: f.code }) });
    flash(r.ok ? tx('plugSent', { file: f.name, name: p.name }) : tx('plugHttp', { name: p.name, code: r.status }));
  } catch { flash(tx('plugUnreach', { name: p.name, url: p.url })); }
}

function renderTeam() {
  const free = AIS.filter((a) => isApi(a) && !needsKey(a));
  const keyed = AIS.filter(needsKey);
  $('team').innerHTML =
    group('free', 'Free AIs', free, 'No key, no sign-in. Pick a model under each one.', true) +
    (keyed.length ? group('keyed', 'With a free key', keyed, 'Optional. Click + key and paste a free key.', false) : '');
  const sel = $('judge');
  if (!sel.options.length) sel.innerHTML = `<option value="auto">Auto (best available)</option>` + AIS.map((a) => `<option value="${a.id}">${esc(a.name)}</option>`).join('');
  sel.value = saved.judge;
  renderSpeed();
  $('teamCount').textContent = AIS.filter((a) => saved.on[a.id]).length;
  renderEq();
}

function renderSpeed() {
  for (const b of $('speedSeg').querySelectorAll('button')) b.classList.toggle('on', b.dataset.speed === saved.speed);
  $('speedNote').textContent = SPEED_NOTE[saved.speed] || '';
  $('speedHint').textContent = SPEED_NAME[saved.speed] || saved.speed;
  $('filesHint').textContent = codeMode() ? tx('filesAlwaysCode') : saved.fileMode ? tx('filesAlways') : tx('filesAuto');
  $('filesHint').title = saved.fileMode ? tx('filesAlwaysT') : tx('filesAutoT');
}

// ---------- the equation bar: model + model + … = ★ Best one / 🧪 Mix all ----------
const shortModel = (m) => String(m || '').replace(/[:/-]free$/i, '').split('/').pop();
const modelOf = (a) => (isApi(a) ? saved.models[a.id] || autoModels[a.id] || '' : '');
// Your mixes: each one is a named model = the models in the equation (and their versions).
function curMix() {
  if (!Array.isArray(saved.mixes) || !saved.mixes.length) saved.mixes = [{ id: 'mix1', name: 'Killer Mix', on: [], models: {} }];
  let m = saved.mixes.find((x) => x.id === saved.mixId);
  if (!m) { m = saved.mixes[0]; saved.mixId = m.id; }
  return m;
}
function syncMix() {   // the current mix always matches the equation
  const m = curMix();
  m.on = AIS.filter((a) => saved.on[a.id]).map((a) => a.id);
  m.models = Object.fromEntries(m.on.filter((id) => saved.models[id]).map((id) => [id, saved.models[id]]));
}
function loadMix(id) {
  const m = (saved.mixes || []).find((x) => x.id === id);
  if (!m) return;
  saved.mixId = m.id;
  for (const a of AIS) saved.on[a.id] = m.on.includes(a.id);
  for (const k of m.on) { if (m.models[k]) saved.models[k] = m.models[k]; else delete saved.models[k]; }
  saved.mix = true;
  save(); renderTeam();
  if (!messages.length) renderChat();
}
function askMixName(title, def) {
  const n = prompt(title, def);
  return n === null ? null : n.trim().slice(0, 40) || def;
}
function renderMixMenu() {
  const cur = curMix();
  $('mixMenu').innerHTML = '<h6>Your mix models</h6>'
    + saved.mixes.map((m) => `<button type="button" data-loadmix="${m.id}" class="${m.id === cur.id ? 'cur' : ''}"><span>🧪 ${esc(m.name)}</span><small>${m.on.length} model${m.on.length === 1 ? '' : 's'}</small></button>`).join('')
    + '<div class="sep"></div>'
    + `<button type="button" data-mixact="rename"><span>✎ Rename “${esc(cur.name)}”</span></button>`
    + `<button type="button" data-mixact="new"><span>＋ Save as a new mix model</span></button>`
    + (saved.mixes.length > 1 ? `<button type="button" data-mixact="delete"><span>🗑 Delete “${esc(cur.name)}”</span></button>` : '');
}
function renderEq() {
  syncMix();
  const on = AIS.filter((a) => saved.on[a.id]);
  const terms = on.map((a) => {
    const m = modelOf(a);
    return `<span class="term" title="${esc(a.name)}${m ? ' · ' + esc(m) : ''}"><b>${esc(a.name)}</b>${m ? `<small>${esc(shortModel(m))}</small>` : ''}<button type="button" data-unterm="${a.id}" title="Remove ${esc(a.name)}">×</button></span>`;
  });
  const op = (c) => `<i class="op">${c}</i>`;
  const add = `<button type="button" class="term add" data-addterm title="Add a model">＋ model</button>`;
  const left = terms.length ? terms.join(op('+')) + op('+') + add : add;
  const lite = !saved.mix && SPEEDS[saved.speed].maxAsk && on.length > SPEEDS[saved.speed].maxAsk
    ? `<span class="eqnote" title="Lite asks only the fastest ${SPEEDS[saved.speed].maxAsk}. Mix all uses every model.">fastest ${SPEEDS[saved.speed].maxAsk} answer</span>` : '';
  $('eqRow').innerHTML = `${left}${op('=')}<span class="res"><button type="button" data-res="best" class="${saved.mix ? '' : 'on'}" title="Show only the single best answer">★ Best one</button><button type="button" data-res="mix" class="${saved.mix ? 'on' : ''}" title="Combine all the answers into one better answer, as your mix model">🧪 ${saved.mix ? esc(curMix().name) : 'Mix all'}</button></span><button type="button" class="term add mixmore" data-mixmenu title="Your mix models: switch, rename, save a new one">▾</button>${lite}`;
}
function renderAddMenu() {
  const off = AIS.filter((a) => !saved.on[a.id]);
  const sec = (title, list) => (list.length ? `<h6>${title}</h6>` + list.map((a) => {
    const m = isApi(a) && (!needsKey(a) || saved.keys[a.id]) ? shortModel(saved.models[a.id] || autoModels[a.id] || a.model || '') : '';
    return `<button type="button" data-addai="${a.id}"><span>${esc(a.name)}</span><small>${needsKey(a) && !saved.keys[a.id] ? '+ key' : esc(m)}</small></button>`;
  }).join('') : '');
  const html = sec('Free · no key', off.filter((a) => isApi(a) && !needsKey(a))) + sec('With a free key', off.filter(needsKey));
  $('addMenu').innerHTML = html || '<div class="none">Every model is already in the mix.</div>';
}

// Fills the model menus: fetches each service's model list once.
const loadedModels = {}, autoModels = {};
async function loadModels() {
  await Promise.all(AIS.filter((a) => isApi(a) && (!needsKey(a) || saved.keys[a.id])).map(async (a) => {
    loadedModels[a.prov || a.id] = await listModels(a);
    autoModels[a.id] = await pickModel(a, true);
  }));
  renderTeam();
}

function askKey(ai) {
  const k = prompt(`Paste your free ${ai.name} API key.\n\nGet one (free) at: ${provOf(ai).keyUrl}\n\nIt is saved only in this browser. Leave empty to remove it.`, saved.keys[ai.id] || '');
  if (k === null) return false;
  if (k.trim()) saved.keys[ai.id] = k.trim(); else delete saved.keys[ai.id];
  delete saved.models[ai.id];   // pick the model again for the new key
  delete modelLists[ai.prov || ai.id];
  save();
  loadModels();
  return !!k.trim();
}

// The live card while Killer works: phase, timer, and one chip per AI asked.
function progressHtml(m) {
  const secs = m.t0 ? Math.round((Date.now() - m.t0) / 1000) : 0;
  const chips = (m.asked || []).map((id) => {
    const a = byId(id), st = status[id] || { cls: 'run', text: '' };
    const cls = /best|mixed/.test(st.text) ? 'best' : st.cls || 'run';
    return `<span class="chip ${cls}" title="${esc(st.text)}"><i></i>${esc(a ? a.name : id)}</span>`;
  }).join('');
  if (solo()) {
    const ph = String(m.phase || m.status || '');
    let cat;
    if (m.stream && /checking/i.test(ph)) cat = 'check';
    else if (m.stream && m.drafting) cat = 'draft';
    else if (m.stream) cat = 'answer';
    else cat = /replied|^🧪 Mixing \d+ models…$|^Asking/i.test(ph) ? 'think' : /checking/i.test(ph) ? 'check' : /compar/i.test(ph) ? 'compare' : /fix|mix|combin|choos|judg|vot|best/i.test(ph) ? 'mix' : 'think';
    if (cat === 'answer') return `<div class="ans streaming">${md(m.stream, [])}</div>`;
    const detail = cat === 'check' && m.conflicts ? tx(m.conflicts > 1 ? 'disMany' : 'disOne', { n: m.conflicts }) : '';
    const row = thinkRow(m, cat, detail) + stepsHtml(m);
    if (cat === 'check' && m.stream) return row + `<div class="ans draft">${md(m.stream, [])}</div>`;
    if (cat === 'draft') return row + `<div class="ans streaming">${md(m.stream, [])}</div>`;
    return row;
  }
  return `<div class="ph"><div class="spin"></div><span>${esc(m.phase || m.status || 'Working…')}</span><span class="t">${tx('secsN', { s: secs })}</span></div>
    ${chips ? `<div class="chips">${chips}</div>` : ''}<div class="skel"></div><div class="skel s2"></div><div class="skel s3"></div>`;
}

// 2.46: under the thinking animation, a step track: what Killer is doing now and what it does next
function stepsFor(m) {
  if (m.steps) return m.steps;   // 2.49: a turn with its own steps (3D models)
  const L = adaptLevel(LEVELS[m.level] || level(), m.diff);
  if (L.race) return ['ask', 'answer'];
  const s = ['ask'];
  if (L.compare) s.push('compare');
  if (L.settle) s.push('settle');
  s.push(L.drafts >= 4 ? 'quad' : L.drafts >= 3 ? 'tri' : L.dualMix ? 'dual' : 'mix');
  if (L.review) s.push('check');
  if (L.review2) s.push('check2');
  if (L.verify) s.push('facts');
  s.push('answer');
  return s;
}
// 2.52: after the draft is written, all the checks together get at most this many seconds (x1.5 for code and files)
const CHECK_BUDGET = { r: 60, m: 75, t: 240, flash: 30, pro: 60, supra: 75, astra: 150, nomistake: 210, all: 60, art: 60, code: 75, d3: 75, max: 150 };
// 2.52: "Use this answer now": the draft on screen becomes the answer, the remaining checks are skipped
function finishNow(m) {
  const r = m && m._res;
  if (!busy || liveMsg !== m || !r || !r.text || m.final) return;
  runId++;   // everything still running for this turn stops
  const text = asKiller(r.text);
  m.final = text; m._doneAt = Date.now(); m.early = true;
  m.by = m.mixName = killerName();
  m.secs = ((Date.now() - m.t0) / 1000).toFixed(1); m.reqs = useTotal() - (m._reqStart ?? useTotal());
  stepsDone(m);
  delete m.stream; delete m.drafting;
  liveMsg = null; setBusy(false);
  saved.last = { q: m.q, a: text, by: r.by && r.by.id };
  saved.transcript = [...(saved.transcript || []), { q: m.q, a: text }].slice(-6);
  save(); renderChat(true);
  if (typeof studioAfter === 'function') studioAfter(m);
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-finishnow]'); if (b) { const m = messages[+b.dataset.finishnow]; finishNow(m); } });
// 2.48: how long each step takes, and an estimate of the time left (learned from your own past answers on each level)
const STEP_DEFAULT = { v: { ask: 2 }, r: { ask: 10, mix: 12, check: 8, facts: 5 }, m: { ask: 10, compare: 3, settle: 6, mix: 12, check: 9, check2: 6, facts: 3 }, t: { ask: 40, compare: 6, settle: 14, mix: 40, check: 25, check2: 22, facts: 20 }, sonic: { ask: 2 }, flash: { ask: 3, mix: 4, check: 3 }, pro: { ask: 10, mix: 12, check: 8, facts: 5 }, supra: { ask: 10, compare: 3, settle: 6, mix: 12, check: 9, check2: 6, facts: 3 }, astra: { ask: 35, compare: 5, settle: 12, mix: 35, check: 22, check2: 20, facts: 8 }, nomistake: { ask: 35, compare: 6, settle: 15, mix: 35, check: 25, check2: 20, facts: 20 }, any: { m3dplan: 12, m3dbuild: 45, m3dcheck: 1, m3dfix: 50 } };
Object.assign(STEP_DEFAULT, { all: STEP_DEFAULT.pro, art: STEP_DEFAULT.pro, code: STEP_DEFAULT.supra, d3: STEP_DEFAULT.supra, max: STEP_DEFAULT.astra });   // 3.0
function stepTo(m, s) {
  if (m.step === s) return;
  const now = Date.now();
  if (m.step) { m.stepMs = m.stepMs || {}; m.stepMs[m.step] = (m.stepMs[m.step] || 0) + now - (m._stepAt || now); }
  else if (m.t0 && solo()) { m.stepMs = m.stepMs || {}; m.stepMs[s] = (m.stepMs[s] || 0) + Math.max(0, now - m.t0); }   // the time before the first step counts to it
  m.step = s; m._stepAt = now;
}
function stepsDone(m) {
  if (!m.step || m._stepsDone) return;
  stepTo(m, 'answer'); m._stepsDone = true;
  if (!solo() || m.memo || m.quick || !m.level || !m.stepMs) return;
  const A = (saved.stepAvg = saved.stepAvg || {}), a = (A[m.level] = A[m.level] || { n: 0, s: {} }), k = a.n ? 0.3 : 1;
  for (const id of stepsFor(m)) if (id !== 'answer') { const key = id === 'dual' || id === 'tri' || id === 'quad' ? 'mix' : id, v = (m.stepMs[key] || 0) / 1000; a.s[key] = Math.round(((1 - k) * (a.s[key] || 0) + k * v) * 10) / 10; }
  a.n = Math.min(a.n + 1, 99);
}
const stepAvg = (lv, id) => { const a = (saved.stepAvg || {})[lv]; if (a && a.n) return a.s[id] || 0; return ((STEP_DEFAULT[lv] || {})[id] || STEP_DEFAULT.any[id] || 0) * (['check2', 'facts', 'settle'].includes(id) ? 0.6 : 1); };
const fmtSecs = (sec) => sec < 60 ? tx('st_sec', { n: sec < 20 ? Math.max(1, Math.round(sec)) : Math.round(sec / 5) * 5 }) : tx('st_min', { n: (Math.round(sec / 30) / 2).toLocaleString(uiLang()) });
function timeLeft(m, list, i) {
  if (!solo() || !m.level) return '';
  const key = (id) => (id === 'dual' || id === 'tri' || id === 'quad' ? 'mix' : id), cur = key(list[i]);
  const spent = m.step ? (Date.now() - (m._stepAt || Date.now())) / 1000 : m.t0 ? (Date.now() - m.t0) / 1000 : 0;
  let left = Math.max(list[i] === 'answer' ? 0 : 2, stepAvg(m.level, cur) - spent);
  for (const id of list.slice(i + 1)) if (id !== 'answer') left += stepAvg(m.level, key(id));
  return left < 3 ? tx('st_almost') : tx('st_left', { t: fmtSecs(left) });
}
function stepTimesHtml(m) {
  if (!solo() || !m.stepMs || !m._stepsDone) return '';
  const order = ['ask', 'compare', 'settle', 'mix', 'check', 'check2', 'facts', 'm3dplan', 'm3dbuild', 'm3dcheck', 'm3dfix'];
  const parts = order.filter((id) => m.stepMs[id] >= 500).map((id) => `${tx('st_t_' + id)} ${fmtSecs(m.stepMs[id] / 1000)}`);
  return parts.length > 1 ? `<span class="sttimes">⏱ ${esc(parts.join(' · '))}</span>` : '';
}
function stepsHtml(m) {
  const L = adaptLevel(LEVELS[m.level] || level(), m.diff), list = stepsFor(m);
  let cur = m.step || 'ask';
  if (cur === 'mix' && list.includes('dual')) cur = 'dual';
  if (cur === 'mix' && list.includes('tri')) cur = 'tri';
  if (cur === 'mix' && list.includes('quad')) cur = 'quad';
  let i = list.indexOf(cur); if (i < 0) i = 0;
  const seen = (m._seen = m._seen || []); if (!seen.includes(list[i])) seen.push(list[i]);
  const label = (id) => id === 'ask' ? tx(L.race ? 'st_race' : L.plan ? 'st_askPlan' : 'st_ask') : tx('st_' + id);
  const maybe = (id) => (id === 'm3dfix' && m.level === 'pro') || (id === 'settle' && !m.conflicts) || (id === 'check' && L.review === 'quick') || id === 'check2' || (id === 'facts' && L.verify === 'light');
  const ph = String(m.phase || m.status || '');
  let now = label(list[i]);
  const r = ph.match(/(\d+)\/(\d+) replied/); if (list[i] === 'ask' && r) now += ` · ${tx('st_replied', { a: r[1], b: r[2] })}`;
  if (list[i] === 'settle' && m.conflicts) now += ` · ${m.conflicts}`;
  const nx = list.slice(i + 1).find((id) => !(id === 'settle' && m.leadAgree));
  const dots = list.map((id, k) => `<i class="${k < i ? (seen.includes(id) ? 'done' : 'skip') : k === i ? 'cur' : ''}" title="${esc(label(id))}"></i>`).join('');
  const next = nx ? `<span class="tsnext"><b>${esc(tx('st_next'))}</b> ${esc(label(nx))}${maybe(nx) ? ` <em>(${esc(tx('st_ifNeeded'))})</em>` : ''}</span>` : '';
  const left = timeLeft(m, list, i);
  const fin = m._res && m._res.text && !m.final && !m.steps;
  const sig = `${m.level}|${i}|${now}|${nx}|${!!left}|${fin}`;
  return `<div class="tsteps" data-sig="${esc(sig)}"><span class="tsdots" aria-hidden="true">${dots}</span><span class="tsnow"><b>${esc(tx('st_now'))}</b> ${esc(now)}</span>${next}<span class="tsn">${i + 1}/${list.length}</span>${m.diff && !L.race ? `<span class="tsdiff d${m.diff}">${esc(tx('qd' + m.diff))}</span>` : ''}${left ? `<span class="tsleft">⏳ ${esc(left)}</span>` : ''}${fin ? `<button type="button" class="tsfin" data-finishnow="${messages.indexOf(m)}" title="${esc(tx('finishNowT'))}">✓ ${esc(tx('finishNow'))}</button>` : ''}</div>`;
}

// The thinking animation: the level's own icon moves, and the word changes every few seconds.
const THINK_WORDS = {
  think: ['Thinking', 'Pondering', 'Working it out', 'Connecting the dots', 'Reasoning', 'Considering every angle'],
  race: ['Thinking fast', 'Racing', 'Zooming in'],
  compare: ['Comparing answers', 'Spotting disagreements', 'Weighing the answers'],
  mix: ['Putting it together', 'Mixing the best parts', 'Combining ideas', 'Polishing'],
  draft: ['Writing the draft', 'Writing'],
  check: ['Double-checking', 'Checking the facts', 'Looking for mistakes', 'Verifying'],
};
function thinkRow(m, cat, detail) {
  const L = LEVELS[m.level] || level();
  if (m._cat !== cat) { m._cat = cat; m._catAt = Date.now(); }
  const list = cat === 'think' && L.race ? THINK_WORDS.race : THINK_WORDS[cat];
  const word = list[Math.floor((Date.now() - m._catAt) / 2800) % list.length];
  const secs = m.t0 ? Math.round((Date.now() - m.t0) / 1000) : 0;
  const orbs = '<i class="torb o1"></i><i class="torb o2"></i><i class="torb o3"></i>';
  const wave = '<span class="twave" aria-hidden="true">' + [0, 1, 2, 3, 4, 5, 6].map((k) => `<i style="--k:${k}"></i>`).join('') + '</span>';
  return `<div class="thinkrow" data-lv="${L.look || L.id}" data-cat="${cat}"><span class="tcore g-${L.look || L.id}" aria-hidden="true"><i class="thalo"></i><i class="tring"></i><i class="tring r2"></i><i class="tfx"></i>${orbs}<span class="tglyph">${L.icon}</span></span><span class="tword shim" data-w="${esc(word)}…">${esc(word)}…</span>${wave}${detail ? `<small class="tdetail">${esc(detail)}</small>` : ''}<span class="t">${tx('secsN', { s: secs })}</span></div>`;
}

// The thinking word changes like a code being cracked: random signs settle into the new word, left to right.
const SCR_CHARS = '#%*+=?@$/|~^01<>{}[]';
const motionOn = () => prefs().motion && !matchMedia('(prefers-reduced-motion: reduce)').matches;
function scrambleTo(el, word) {
  el.dataset.w = word;
  const id = (el._scr = (el._scr || 0) + 1);
  if (!motionOn()) { el.textContent = word; return; }
  const from = [...el.textContent], to = [...word], len = Math.max(from.length, to.length), t0 = performance.now(), dur = 560;
  const step = (now) => {
    if (el._scr !== id) return;
    const p = Math.min(1, (now - t0) / dur);
    let out = '';
    for (let i = 0; i < len; i++) {
      const settle = 0.35 + 0.65 * (i / Math.max(1, len - 1));
      if (p >= settle) out += esc(to[i] || '');
      else if (p >= settle - 0.4) out += to[i] === ' ' ? ' ' : `<b>${esc(SCR_CHARS[(Math.random() * SCR_CHARS.length) | 0])}</b>`;
      else out += esc(from[i] || '');
    }
    el.innerHTML = out;
    if (p < 1) requestAnimationFrame(step); else el.textContent = word;
  };
  requestAnimationFrame(step);
}

let liveMsg = null;
let liveDrawQueued = false;
function liveDraw(m) { if (liveDrawQueued) return; liveDrawQueued = true; requestAnimationFrame(() => { liveDrawQueued = false; if (liveMsg === m) liveStatus(m); }); }
let liveRedraw = 0;
function liveStatus(m) {
  const el = document.querySelector(`[data-live="${messages.indexOf(m)}"]`);
  if (!el) { if (!liveRedraw) liveRedraw = setTimeout(() => { liveRedraw = 0; renderChat(true); }, 0); return; }   // 2.1: drawn a moment later, so a request is never held up by a redraw
  const html = progressHtml(m);
  // keep the thinking row (so its animations never restart): only its word, detail and timer change
  const old = el.querySelector(':scope > .thinkrow');
  if (old && html.startsWith('<div class="thinkrow"')) {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    const row = tmp.firstElementChild;
    if (row.dataset.lv === old.dataset.lv) {
      const w = old.querySelector('.tword'), nw = row.querySelector('.tword').dataset.w;
      if (w.dataset.w !== nw) { scrambleTo(w, nw); w.classList.remove('swap'); void w.offsetWidth; w.classList.add('swap'); }
      if (old.dataset.cat !== row.dataset.cat) { old.dataset.cat = row.dataset.cat; const c = old.querySelector('.tcore'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
      old.querySelector('.t').textContent = row.querySelector('.t').textContent;
      const od = old.querySelector('.tdetail'), nd = row.querySelector('.tdetail');
      if ((od && od.textContent) !== (nd && nd.textContent)) { if (od) od.remove(); if (nd) old.querySelector('.t').before(nd); }
      row.remove();
      const os = el.querySelector(':scope > .tsteps'), ns = tmp.querySelector(':scope > .tsteps');
      if (os && ns && os.dataset.sig === ns.dataset.sig) { const ol = os.querySelector('.tsleft'), nw = ns.querySelector('.tsleft'); if (ol && nw && ol.textContent !== nw.textContent) ol.textContent = nw.textContent; tmp.replaceChild(os, ns); }
      while (old.nextSibling) old.nextSibling.remove();
      el.append(...tmp.childNodes);
      return;
    }
  }
  el.innerHTML = html;
}
// the timer and the changing words keep moving even while Killer waits on one long step
setInterval(() => { if (liveMsg && solo() && !document.hidden) liveStatus(liveMsg); }, 400);

function askHtml(m, i) {
  const open = i === messages.length - 1;   // only the newest question can still be answered
  const btns = m.ask.opts.map((o, k) => `<button type="button" data-askopt="${i}:${k}"${open ? '' : ' disabled'}>${esc(o)}</button>`).join('');
  return `<div class="askcard"><div class="askq">${esc(m.ask.q)}</div><div class="askopts">${btns}<button type="button" class="askother" data-askother="${i}"${open ? '' : ' disabled'}>✎ ${esc(tx('askOther'))}</button></div>${open ? `<small>${esc(tx('askNote'))}</small>` : ''}</div>`;
}
function killerHtml(m, i) {
  if (m.final) {
    const lv = LEVELS[m.level];
    const by = solo() ? `<span class="by killer${lv ? ' lv-' + lv.id : ''}" title="${lv ? esc(lv.desc) : 'Killer'}"><img src="icons/killer.svg" alt="">${lv ? `${esc(lv.name)} <i>${lv.icon}</i>` : 'Killer'}</span>` : m.by ? (m.mix ? `<span class="by mix" title="All answers combined into one">🧪 ${esc(m.mixName || 'Mix')}</span>` : `<span class="by" title="Chosen as the best answer">★ ${esc(m.by)}</span>`) : '';
    const how = solo() ? (m.firstMs && ['sonic', 'supra', 'flash', 'pro', 'all', 'code', 'd3', 'art'].includes(m.level) ? `${tx('firstWord', { s: (m.firstMs / 1000).toFixed(1) })}${m.headStart ? ' ' + tx('headStartTag') : ''} · ` : '') + (m.secs ? tx('secsN', { s: m.secs }) : '') + (m.reqs ? ` · ${tx(m.reqs > 1 ? 'reqMany' : 'reqOne', { n: m.reqs, p: Math.max(1, Math.round((m.reqs / USE_LIMIT) * 100)) })}` : '') + (m.memo ? ' · ' + tx('fromMemory') : '') + (m.quick ? ' · ' + tx('quickReply') : '') + (m.effort && !m.memo && !m.quick ? ` · ${tx('effortWord', { eff: effName(m.effort) })}` : '') + (m.code ? ' · ' + (m.ultra ? tx('ultraWord') : tx('code')) : '') + (m.lint != null ? ' · ' + (m.lint ? tx('lintWarn', { n: m.lint }) : tx('lintOk')) : '') + (m.leadAgree ? ' · ' + tx('astraAgree') : '') + (m.ask ? ' · ' + tx('askedBack') : '') + (m.early ? ' · ' + tx('finishedEarly') : '') + (typeof webHow === 'function' ? webHow(m) : '') + (m.verified ? ' · ' + (!m.verified.flags ? tx('nmClean') : m.verified.fixed ? tx('nmFixed', { n: m.verified.flags }) : tx('nmFlagged', { n: m.verified.flags })) : '') + (m.media ? ' · ' + (m.media.kind === 'vid' ? tx('mVideoWord') : tx('mPicWord')) + (m.media.style === 'real' ? ' · ' + tx('crReal') : '') : '') + (m.agreed ? ' · ' + tx('modelsAgreed') : '') + (m.checked ? (m.conflicts ? ` · ${tx(m.conflicts > 1 ? 'disSettledMany' : 'disSettledOne', { n: m.conflicts })}` : '') + (m.checked === 'quick' ? ' · ' + tx('checkedQuick') : m.checked === 'twice' ? ' · ' + tx('checkedTwice') : ' · ' + tx('doubleChecked')) + (m.noFix ? ', ' + tx('nothingToFix') : '') : '') : m.how ? `${esc(m.how)}${m.secs ? ` · ${m.secs}s` : ''}` : esc((m.status || '').replace(/^Best answer:\s*/, ''));
    const showAll = !solo() && m.all && m.all.length > 1;
    const retry = m.q ? `<button type="button" data-retry="${i}" title="${esc(tx('askAgainT'))}">↻ ${esc(tx('retry'))}</button>` : '';
    const files = [];
    const body = m.m3d && typeof m3dHtml === 'function' ? m3dHtml(m, i) : m.mpage && typeof mpageHtml === 'function' ? mpageHtml(m, i) : m.media && typeof mediaHtml === 'function' ? mediaHtml(m, i) : m.ask ? askHtml(m, i) : m.sources && typeof webCite === 'function' ? webCite(md(m.final, files), m) : md(m.final, files);
    m._files = files;
    const big = files.length > 1 || files.some((f) => f.named || f.code.split('\n').length >= 8);
    const strip = big ? `<div class="files">${files.map((f, k) => `<button type="button" class="file" data-pv="${k}" title="${canPreview(f) ? tx('preview') : tx('open')} ${esc(f.name)}"><span class="fi">${canPreview(f) ? '👁' : '📄'}</span><span class="fn">${esc(f.name)}</span><small>${tx('linesN', { n: f.code.split('\n').length })}</small></button>`).join('')}${files.length > 1 ? `<button type="button" class="file all" data-zip title="${esc(tx('downloadAllT'))}">${esc(tx('downloadAll'))}</button>` : ''}</div>` : '';
    const age = m._doneAt ? Date.now() - m._doneAt : 1e9;
    return `<div class="answrap${age < 1600 ? ' fresh' : ''}" data-m="${i}" style="--age:-${Math.min(age, 1600)}ms"><div class="ans">${body}</div>${typeof webSrcHtml === 'function' ? webSrcHtml(m) : ''}${strip}${studioLogHtml(m, i)}
      <div class="meta">${by}<span class="how">${how}${stepTimesHtml(m)}</span><span class="acts">${showAll ? `<button type="button" data-allbtn="${i}" title="Read every AI's own answer">☰ All ${m.all.length} answers</button>` : ''}<button type="button" data-copy="${i}" title="${esc(tx('copyAnswerT'))}">${esc(tx('copy'))}</button>${retry}</span></div>
      ${showAll ? `<div class="allans" data-all="${i}" hidden></div>` : ''}</div>`;
  }
  if (m === liveMsg) return `<div class="prog" data-live="${i}">${progressHtml(m)}</div>`;
  const retry = m.q ? ` <button type="button" class="pill" data-retry="${i}" style="margin-left:8px">↻ ${esc(tx('retry'))}</button>` : '';
  return `<div class="stopped">${esc(hideCorp(m.status) || tx('stopped'))}${retry}</div>`;
}

function welcomeHtml() {
  const n = AIS.filter((a) => saved.on[a.id]).length;
  if (solo()) return `<div class="welcome hero"><div class="orb"><img class="logo" src="icons/killer.svg" alt=""></div>
    <h1><span class="grad">Killer</span> <span class="hver">${level().ver || KILLER_VER}</span></h1>
    <p>${esc(tx('tagline'))}</p>
    <div class="lvcards">${Object.values(LEVELS).map((x) => `<button type="button" class="lvcard lv-${x.id}${x.id === level().id ? ' cur' : ''}" data-setlevel="${x.id}" title="${esc(x.desc)}"><span class="lvi lvtile">${x.icon}</span><b>${esc(x.short)}</b><small>${esc(tx('tag_' + x.id))}</small>${x.ver && x.ver !== KILLER_VER ? `<i class="cardver">${esc(x.ver)}</i>` : ''}</button>`).join('')}</div>
    <div class="heroeff" role="group" aria-label="${esc(tx('effort'))}"><span>${esc(tx('effort'))}</span>${EFFORT_ORDER.map((e) => `<button type="button" class="eff-${e}${e === curEffort() ? ' on' : ''}" data-effort="${e}" title="${esc(EFFORTS[e].desc)}">${effName(e)}</button>`).join('')}</div>
    <div class="lvdesc">${esc(level().desc)} <span class="effdesc">${esc(EFFORTS[curEffort()].desc)}</span>${codeMode() ? ` <b class="effword codeword${ultraCode() ? ' ultraword' : ''}">${esc(ultraCode() ? tx('ultraModeWord') : tx('codeModeWord'))}</b>` : ''}</div>
    <div class="ideas">${ideas().map(([t, q]) => `<button type="button" class="idea" data-idea="${esc(q)}"><b>${esc(t)}</b><span>${esc(q)}</span></button>`).join('')}</div></div>`;
  return `<div class="welcome"><img class="logo" src="icons/killer.svg" alt="">
    <h1>Ask anything.</h1>
    <p>Several free AIs answer at the same time. Pick <b>★ Best one</b> to see only the best reply, or <b>🧪 Mix all</b> to combine every model into one better answer.</p>
    <div class="ready"><span class="pill"><i class="dot"></i><b>${n}</b> AIs ready</span><span class="pill">no key · no sign-in</span><span class="pill">${esc(SPEED_NAME[saved.speed] || '')}</span></div>
    <div class="ideas">${ideas().map(([t, q]) => `<button type="button" class="idea" data-idea="${esc(q)}"><b>${esc(t)}</b><span>${esc(q)}</span></button>`).join('')}</div></div>`;
}

function renderChat(keepScroll) {
  const chat = $('chat');
  const atBottom = chat.scrollHeight - chat.scrollTop - chat.clientHeight < 120;
  const firstQ = messages.find((m) => m.role === 'user');
  const curChat = saved.chats && saved.chats.find((c) => c.id === saved.chatId);
  $('title').textContent = curChat && curChat.renamed ? curChat.title : firstQ ? firstQ.text.replace(/\s+/g, ' ').slice(0, 70) : tx('newChat');
  $('exportChat').hidden = !firstQ;
  if (!messages.length) { chat.innerHTML = `<div class="col">${welcomeHtml()}</div>`; return; }
  const from = Math.max(0, messages.length - 40);   // only the latest messages are drawn (keeps the page light)
  chat.innerHTML = '<div class="col">' + messages.slice(from).map((m, k) => {
    const i = from + k;
    if (m.role === 'user') {
      const files = (m.files || []).map((n) => `<span class="att">📄 ${esc(n)}</span>`).join('');
      return `<div class="msg user"><div class="ucol"><div class="bubble">${esc(m.text)}${files ? `<div class="atts">${files}</div>` : ''}</div>
        <div class="uacts"><button type="button" data-edit="${i}" title="${esc(tx('editT'))}">✎ ${esc(tx('edit'))}</button><button type="button" data-ucopy="${i}" title="${esc(tx('copy'))}">${esc(tx('copy'))}</button></div></div></div>`;
    }
    if (m.role === 'note') return `<div class="msg note"><span>${esc(m.text)}</span></div>`;
    return `<div class="msg"><div class="k"><img class="av" src="icons/killer.svg" alt="Killer"><div class="body">${killerHtml(m, i)}</div></div></div>`;
  }).join('') + '</div>';
  if (!keepScroll || atBottom) chat.scrollTop = chat.scrollHeight;
  updateDown();
}

function updateDown() {
  const chat = $('chat');
  $('down').classList.toggle('show', chat.scrollHeight - chat.scrollTop - chat.clientHeight > 300);
}

function updateSend() {
  const b = $('send');
  b.innerHTML = busy ? STOP_ICON : SEND_ICON;
  b.classList.toggle('stop', busy);
  document.body.classList.toggle('working', busy);
  b.title = busy ? `${tx('stopBtn')} (Esc)` : `${tx('sendBtn')} (${prefs().enter === 'ctrl' ? 'Ctrl+Enter' : 'Enter'})`;
  b.disabled = !busy && !$('q').value.trim() && !attached.length;
}
function setBusy(b) {
  busy = b; updateSend();
  if (b && motionOn()) { const sb = $('send'); sb.classList.remove('fire'); void sb.offsetWidth; sb.classList.add('fire'); }
}

function setSide(open) {
  const mobile = matchMedia('(max-width:760px)').matches;
  if (mobile) document.body.classList.toggle('mopen', open);
  else { saved.side = open; document.body.classList.toggle('closed', !open); save(); }
}

function ask(q) {
  if (busy) return;
  $('q').value = q;
  $('q').dispatchEvent(new Event('input'));
  $('f').requestSubmit();
}

// ---------- chat history ----------
function ago(t) {
  const s = (Date.now() - t) / 1000, rtf = new Intl.RelativeTimeFormat(uiLang(), { style: 'short', numeric: 'auto' });
  if (s < 60) return rtf.format(0, 'second');
  if (s < 3600) return rtf.format(-Math.floor(s / 60), 'minute');
  if (s < 86400) return rtf.format(-Math.floor(s / 3600), 'hour');
  if (s < 604800) return rtf.format(-Math.floor(s / 86400), 'day');
  return new Date(t).toLocaleDateString(uiLang());
}
function renderChats() {
  const f = ($('chatSearch').value || '').trim().toLowerCase();
  if (!saved.chats) return;   // not loaded yet: load() draws the list
  const list = saved.chats.filter((c) => !f || (c.title || '').toLowerCase().includes(f)
    || (c.messages || []).some((m) => String(m.text || m.final || '').toLowerCase().includes(f)));
  $('chatCount').textContent = saved.chats.length;
  $('chatList').innerHTML = list.slice(0, 60).map((c) => `<div class="chat${c.id === saved.chatId ? ' cur' : ''}" data-chat="${c.id}" title="${esc(c.title || 'Chat')}">
      <span class="ct">${esc(c.title || 'Chat')}</span><small>${ago(c.t)}</small>
      <button type="button" data-rename="${c.id}" title="${esc(tx('renameT'))}">✎</button><button type="button" data-del="${c.id}" title="${esc(tx('deleteT'))}">🗑</button></div>`).join('')
    || `<div class="none">${esc(f ? tx('noMatch') : tx('noChats'))}</div>`;
}
// Context for the AIs is rebuilt from a chat's own messages.
function rebuildContext() {
  const pairs = messages.filter((m) => m.role === 'killer' && m.final && m.q).map((m) => ({ q: m.q, a: m.final }));
  saved.transcript = pairs.slice(-6);
  saved.last = pairs.length ? { ...pairs[pairs.length - 1], by: null } : null;
}
function openChat(id) {
  const c = saved.chats.find((x) => x.id === id);
  if (!c || c.id === saved.chatId) return;
  if (busy) { runId++; liveMsg = null; setBusy(false); }
  saved.chatId = c.id;
  messages = (c.messages || []).filter((m) => m.role !== 'killer' || m.final);
  rebuildContext();
  cancelEdit();
  save(); renderChat();
  if (matchMedia('(max-width:760px)').matches) setSide(false);
}

// ---------- every AI's own answer ----------
function allHtml(m, i) {
  return m.all.map((a, k) => `<div class="one${a.text === m.final ? ' picked' : ''}"><div class="oh"><b>${esc(a.name)}</b><small>${a.secs}s</small>
      ${a.text === m.final ? '<span class="tag">shown</span>' : `<button type="button" data-use="${i}:${k}" title="Show this answer instead">Use this one</button>`}
      <button type="button" data-copyone="${i}:${k}">Copy</button></div><div class="ans">${md(a.text)}</div></div>`).join('');
}
function useAnswer(i, k) {
  const m = messages[i], a = m && m.all && m.all[k];
  if (!a) return;
  m.final = a.text; m.by = a.name; m.how = 'you picked it'; m.mix = false; m.mixName = undefined;
  if (messages.lastIndexOf(messages.filter((x) => x.role === 'killer' && x.final).pop()) === i) rebuildContext();
  save(); renderChat(true);
}

// ---------- attached files (text and code) ----------
let attached = [];   // { name, text }
const MAX_ATTACH = 6, MAX_ATTACH_BYTES = 300000;
function renderAtts() {
  $('atts').innerHTML = attached.map((a, k) => `<span class="att">📄 ${esc(a.name)} <small>${Math.max(1, Math.round(a.text.length / 1024))} KB</small><button type="button" data-unatt="${k}" title="Remove">×</button></span>`).join('');
  $('atts').hidden = !attached.length;
  updateSend();
}
async function addFiles(list) {
  for (const file of list) {
    if (attached.length >= MAX_ATTACH) { flash(tx('tooManyFiles', { n: MAX_ATTACH })); break; }
    if (file.size > MAX_ATTACH_BYTES) { flash(tx('tooBig', { name: file.name, kb: MAX_ATTACH_BYTES / 1000 })); continue; }
    const text = await file.text().catch(() => '');
    if (!text || /\u0000/.test(text.slice(0, 4000))) { flash(tx('notText', { name: file.name })); continue; }
    attached.push({ name: file.name, text });
  }
  renderAtts();
}
function flash(t) {
  $('flash').textContent = t;
  $('flash').hidden = false;
  clearTimeout(flash.t);
  flash.t = setTimeout(() => { $('flash').hidden = true; }, 3500);
}
function withAttachments(q) {
  if (!attached.length) return q;
  const ext = (n) => (n.match(/\.([\w]+)$/) || [, ''])[1];
  return `${q}\n\nAttached files:\n\n` + attached.map((a) => `**${a.name}**\n\`\`\`${ext(a.name)}\n${a.text}\n\`\`\``).join('\n\n');
}

// ---------- edit a question and send it again ----------
let editing = -1;
function startEdit(i) {
  if (busy) return;
  const m = messages[i];
  if (!m || m.role !== 'user') return;
  const k = messages.slice(i + 1).find((x) => x.role === 'killer');
  editing = i;
  attached = [];
  // its attachments come back too (they are kept inside the question that was sent)
  const full = k && k.q ? k.q : m.text;
  const parts = full.split(/\n\nAttached files:\n\n/);
  if (parts[1]) for (const mm of parts[1].matchAll(/\*\*(.+?)\*\*\n```\w*\n([\s\S]*?)\n```/g)) attached.push({ name: mm[1], text: mm[2] });
  $('q').value = m.text;
  $('q').dispatchEvent(new Event('input'));
  $('editBar').hidden = false;
  renderAtts();
  $('q').focus();
}
function cancelEdit() {
  if (editing < 0) return;
  editing = -1;
  $('editBar').hidden = true;
}

// ---------- export ----------
function exportChat() {
  const title = $('title').textContent || 'Killer chat';
  const out = [`# ${title}`, '', `_Exported from Killer, ${new Date().toLocaleString()}_`, ''];
  for (const m of messages) {
    if (m.role === 'user') out.push(`## You`, '', m.text + ((m.files || []).length ? `\n\n_Attached: ${m.files.join(', ')}_` : ''), '');
    else if (m.role === 'killer' && m.final) out.push(`## Killer${m.by && !solo() ? ` (${m.mix ? '🧪 ' : '★ '}${m.by})` : ''}`, '', m.final, '');
  }
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'killer-chat';
  saveBlob(`${slug}.md`, new Blob([out.join('\n')], { type: 'text/markdown;charset=utf-8' }));
}

// ---------- events ----------
$('eq').addEventListener('click', (e) => {
  const un = e.target.closest('[data-unterm]')?.dataset.unterm;
  if (un) { saved.on[un] = false; save(); renderTeam(); if (!messages.length) renderChat(); return; }
  const res = e.target.closest('[data-res]')?.dataset.res;
  if (res) { saved.mix = res === 'mix'; save(); renderEq(); return; }
  if (e.target.closest('[data-mixmenu]')) {
    $('addMenu').hidden = true;
    const menu = $('mixMenu');
    if (menu.hidden) { renderMixMenu(); menu.hidden = false; } else menu.hidden = true;
    return;
  }
  const lm = e.target.closest('[data-loadmix]')?.dataset.loadmix;
  if (lm) { loadMix(lm); $('mixMenu').hidden = true; return; }
  const act = e.target.closest('[data-mixact]')?.dataset.mixact;
  if (act) {
    const cur = curMix();
    if (act === 'rename') {
      const n = askMixName('Name your mix model (for example: Fable 5.5)', cur.name);
      if (n) cur.name = n;
    } else if (act === 'new') {
      const n = askMixName('Name the new mix model. It starts with the models in the equation now.', `Killer Mix ${saved.mixes.length + 1}`);
      if (n) { const m = { id: 'mix' + Date.now(), name: n, on: [], models: {} }; saved.mixes.push(m); saved.mixId = m.id; saved.mix = true; }
    } else if (act === 'delete' && saved.mixes.length > 1 && confirm(`Delete the mix model “${cur.name}”?`)) {
      saved.mixes = saved.mixes.filter((m) => m !== cur);
      save();
      loadMix(saved.mixes[0].id);
    }
    save(); renderEq(); renderMixMenu();
    return;
  }
  if (e.target.closest('[data-addterm]')) {
    $('mixMenu').hidden = true;
    const menu = $('addMenu');
    if (menu.hidden) { renderAddMenu(); menu.hidden = false; } else menu.hidden = true;
    return;
  }
  const id = e.target.closest('[data-addai]')?.dataset.addai;
  if (id) {
    const ai = byId(id);
    if (needsKey(ai) && !saved.keys[id] && !askKey(ai)) return;
    saved.on[id] = true;
    save(); renderTeam(); renderAddMenu();
    if (!messages.length) renderChat();
  }
});
document.addEventListener('click', (e) => { if (!e.composedPath().some((el) => el.id === 'eq')) $('addMenu').hidden = $('mixMenu').hidden = true; });
$('team').addEventListener('change', (e) => {
  const m = e.target.dataset.model;
  if (m) { if (e.target.value) saved.models[m] = e.target.value; else delete saved.models[m]; save(); renderEq(); return; }
  const id = e.target.dataset.id;
  if (!id) return;
  const ai = byId(id);
  // Turning on an AI that needs a key: ask for it right away.
  if (e.target.checked && needsKey(ai) && !saved.keys[id] && !askKey(ai)) { e.target.checked = false; return; }
  saved.on[id] = e.target.checked;
  save();
  renderTeam();
  if (!messages.length) renderChat();
});
$('team').addEventListener('click', (e) => {
  const key = e.target.closest('[data-key]')?.dataset.key;
  if (key) { e.preventDefault(); if (askKey(byId(key))) { saved.on[key] = true; save(); renderTeam(); } }
});
$('team').addEventListener('toggle', (e) => {
  const g = e.target.dataset && e.target.dataset.grp;
  if (g) { saved.grpOpen = { ...(saved.grpOpen || {}), [g]: e.target.open }; save(); }
}, true);
$('speedSeg').addEventListener('click', (e) => {
  const s = e.target.closest('[data-speed]')?.dataset.speed;
  if (s) { saved.speed = s; save(); renderSpeed(); if (!messages.length) renderChat(); }
});
$('speedHint').onclick = () => {
  const order = ['lite', 'fast', 'balanced', 'smart'];
  saved.speed = order[(order.indexOf(saved.speed) + 1) % order.length];
  save(); renderSpeed(); if (!messages.length) renderChat();
};
$('chat').addEventListener('click', async (e) => {
  const idea = e.target.closest('[data-idea]')?.dataset.idea;
  if (idea) return ask(idea);
  const r = e.target.closest('[data-retry]')?.dataset.retry;
  if (r !== undefined) { const m = messages[+r]; if (!busy) send(m.q, { show: m.show, files: m.files, fixDepth: m.fixDepth, fresh: true }); return; }
  const ab = e.target.closest('[data-allbtn]')?.dataset.allbtn;
  if (ab !== undefined) {
    const box = document.querySelector(`[data-all="${ab}"]`);
    if (box.hidden && !box.innerHTML) box.innerHTML = allHtml(messages[+ab], +ab);
    box.hidden = !box.hidden;
    e.target.closest('[data-allbtn]').classList.toggle('on', !box.hidden);
    return;
  }
  const use = e.target.closest('[data-use]')?.dataset.use;
  if (use) { const [i, k] = use.split(':').map(Number); return useAnswer(i, k); }
  const ed = e.target.closest('[data-edit]')?.dataset.edit;
  if (ed !== undefined) return startEdit(+ed);
  const one = e.target.closest('[data-copyone]') || e.target.closest('[data-ucopy]');
  if (one) {
    let t;
    if (one.dataset.copyone) { const [i, k] = one.dataset.copyone.split(':').map(Number); t = messages[i].all[k].text; }
    else t = messages[+one.dataset.ucopy].text;
    await navigator.clipboard.writeText(t);
    const old = one.textContent; one.textContent = tx('copied'); setTimeout(() => { one.textContent = old; }, 1200);
    return;
  }
  const wrap = e.target.closest('[data-m]');
  const fm = wrap && messages[+wrap.dataset.m];
  const sv = e.target.closest('[data-save]'), pvb = e.target.closest('[data-pv]'), zp = e.target.closest('[data-zip]');
  const sfix = e.target.closest('[data-studiofix]')?.dataset.studiofix;
  if (sfix !== undefined) return askStudioFix(messages[+sfix]);
  const sredo = e.target.closest('[data-studioredo]')?.dataset.studioredo;
  if (sredo !== undefined) return sendAllToStudio(messages[+sredo], false);
  const pl = e.target.closest('[data-plug]')?.dataset.plug;
  if (fm && fm._files && pl) {
    const [k, pid] = [pl.slice(0, pl.indexOf(':')), pl.slice(pl.indexOf(':') + 1)];
    const p = allPlugins().find((x) => x.id === pid), file = fm._files[+k];
    if (p && file) return p.studio ? openStudioDlg(file, fm) : sendToApp(p, file);
    return;
  }
  if (fm && fm._files && (sv || pvb || zp)) {
    if (sv) return saveFile(fm._files[+sv.dataset.save]);
    if (pvb) return openPreview(fm._files, +pvb.dataset.pv);
    const slug = (fm.q || 'killer').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'killer';
    return saveBlob(`${slug}-files.zip`, makeZip(fm._files));
  }
  const cc = e.target.closest('[data-cc]');
  const c = e.target.closest('[data-copy]');
  if (!cc && !c) return;
  const btn = cc || c;
  await navigator.clipboard.writeText(cc ? cc.closest('.code').querySelector('pre').textContent : messages[+c.dataset.copy].final);
  const old = btn.textContent;
  btn.textContent = tx('copied');
  setTimeout(() => { btn.textContent = old; }, 1200);
});
$('chat').addEventListener('scroll', updateDown);
$('pvTabs').addEventListener('click', (e) => { const t = e.target.closest('[data-tab]')?.dataset.tab; if (t && pv.f) { pv.tab = t; showPreviewTab(); } });
$('pvClose').onclick = closePreview;
$('pvWide').onclick = () => document.body.classList.toggle('pvwide');
$('pvSave').onclick = () => pv.f && saveFile(pv.f);
$('pvCopy').onclick = async () => { if (!pv.f) return; await navigator.clipboard.writeText(pv.f.code); $('pvCopy').textContent = tx('copied'); setTimeout(() => { $('pvCopy').textContent = tx('copy'); }, 1200); };
$('filesHint').onclick = () => { saved.fileMode = !saved.fileMode; save(); renderSpeed(); };
$('down').onclick = () => { $('chat').scrollTop = $('chat').scrollHeight; };
$('judge').addEventListener('change', (e) => { saved.judge = e.target.value; save(); });
$('hideSide').onclick = () => setSide(false);
$('showSide').onclick = () => setSide(matchMedia('(max-width:760px)').matches ? !document.body.classList.contains('mopen') : document.body.classList.contains('closed'));
async function newChat() {
  runId++;
  liveMsg = null;
  for (const a of AIS) setStatus(a.id, '', '');
  dropHead();
  messages = [];
  saved.chatId = null;   // the old chat stays in the history; a new one starts with your next question
  saved.last = null;
  saved.transcript = [];
  cancelEdit();
  save();
  setBusy(false);
  renderChat();
  $('q').focus();
}
$('chatList').addEventListener('click', (e) => {
  const ren = e.target.closest('[data-rename]')?.dataset.rename;
  const del = e.target.closest('[data-del]')?.dataset.del;
  if (ren) {
    const c = saved.chats.find((x) => x.id === ren);
    const n = prompt(tx('renamePrompt'), c.title || '');
    if (n !== null && n.trim()) { c.title = n.trim().slice(0, 80); c.renamed = true; save(); renderChat(true); }
    return;
  }
  if (del) {
    const c = saved.chats.find((x) => x.id === del);
    if (!confirm(tx('confirmDelChat', { title: c.title || tx('chatWord') }))) return;
    saved.chats = saved.chats.filter((x) => x !== c);
    if (del === saved.chatId) { if (busy) { runId++; liveMsg = null; setBusy(false); } messages = []; saved.chatId = null; rebuildContext(); cancelEdit(); renderChat(); }
    save();
    return;
  }
  const id = e.target.closest('[data-chat]')?.dataset.chat;
  if (id) openChat(id);
});
$('chatSearch').addEventListener('input', renderChats);
$('plugList').addEventListener('change', (e) => {
  if (e.target.dataset.studioauto !== undefined) {
    plugState().studioAuto = e.target.checked;
    if (e.target.checked) flash(tx('autoOnFlash'));
    save(); renderPlugins();
    return;
  }
  const id = e.target.dataset.plugon;
  if (!id) return;
  plugState().on[id] = e.target.checked;
  save(); renderPlugins(); renderChat(true);
});
$('plugList').addEventListener('click', (e) => {
  const ed = e.target.closest('[data-plugedit]')?.dataset.plugedit;
  if (ed) return openPlugEditor(plugState().custom.find((p) => p.id === ed));
  const del = e.target.closest('[data-plugdel]')?.dataset.plugdel;
  if (del) {
    const st = plugState(), p = st.custom.find((x) => x.id === del);
    if (p && confirm(tx('confirmDelPlug', { name: p.name }))) { st.custom = st.custom.filter((x) => x !== p); delete st.on[del]; save(); renderPlugins(); renderChat(true); }
  }
});
$('addPlug').onclick = () => openPlugEditor(null);
$('peSave').onclick = savePlug;
$('peCancel').onclick = () => { $('plugDlg').hidden = true; };
$('sdSend').onclick = sendStudio;
$('sdClose').onclick = () => { $('studioDlg').hidden = true; };
$('plugHint').onclick = () => { setSide(true); $('plugBox').open = true; $('plugBox').scrollIntoView({ block: 'nearest' }); };
for (const id of ['studioDlg', 'plugDlg']) $(id).addEventListener('click', (e) => { if (e.target.id === id) $(id).hidden = true; });
$('exportChat').onclick = exportChat;

// ---------- 2.18 settings window ----------
let shownLang = '';
function applyPrefs() {
  const p = prefs();
  const linux = p.look === 'linux';   // the Linux theme is a dark terminal: light or dark does not apply to it
  const light = !linux && (p.theme === 'light' || (p.theme === 'system' && matchMedia('(prefers-color-scheme: light)').matches));
  document.body.classList.toggle('linux', linux);
  document.body.classList.toggle('light', light); saved.theme = light ? 'light' : 'dark'; $('light').checked = light; $('light').disabled = linux;
  $('linux').checked = linux;
  const mr = document.querySelector('#setDlg .moderow'); if (mr) mr.classList.toggle('off', linux);
  document.body.dataset.size = p.size;
  document.body.classList.toggle('nomotion', !p.motion);
  document.body.classList.toggle('nodetails', !p.details);
  applyLang();
}
matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => { if (prefs().theme === 'system') applyPrefs(); });
function applyLang() {
  const L = uiLang(), changed = L !== shownLang; shownLang = L;
  for (const x of Object.values(LEVELS)) { x.desc = tx('lvdesc_' + x.id); LV_SHORT[x.id] = tx('lvshort_' + x.id); }
  for (const e of EFFORT_ORDER) EFFORTS[e].desc = tx('effdesc_' + e);
  for (const k of Object.keys(THINK_WORDS)) THINK_WORDS[k] = tx('tw_' + k).split('|');
  for (const p of BUILTIN_PLUGINS) {
    if (p.id === 'roblox') p.desc = tx('plugRobloxDesc');
    if (p.id === 'teacher') { p.name = tx('plugTeacherName'); p.desc = tx('plugTeacherDesc'); }
    if (p.id === 'coder') { p.name = tx('plugCoderName'); p.desc = tx('plugCoderDesc'); }
  }
  document.documentElement.lang = L;
  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = tx(el.dataset.i18n);
  for (const el of document.querySelectorAll('[data-i18n-ph]')) if (el.id !== 'q') el.placeholder = tx(el.dataset.i18nPh);
  renderCode();
  for (const el of document.querySelectorAll('[data-i18n-title]')) el.title = tx(el.dataset.i18nTitle);
  renderHint();
  if (!changed) return;
  renderLevel(); renderChats(); renderChat(true); renderPlugins(); renderSpeed(); updateSend();
  if (typeof renderUsage === 'function') renderUsage();
}
function renderHint() {
  const ctrl = prefs().enter === 'ctrl';
  $('hintKeys').innerHTML = `${ctrl ? '<kbd>Ctrl</kbd>+<kbd>Enter</kbd>' : '<kbd>Enter</kbd>'} ${esc(tx('send'))} · ${ctrl ? '<kbd>Enter</kbd>' : '<kbd>Shift</kbd>+<kbd>Enter</kbd>'} ${esc(tx('newLine'))} · <kbd>Esc</kbd> ${esc(tx('stop'))} · 📎 ${esc(tx('dropFiles'))}`;
}
function renderSettings() {
  const p = prefs();
  $('pUi').innerHTML = `<option value="auto">${esc(tx('auto'))}</option>` + UI_LANGS.map(([c, n]) => `<option value="${c}">${esc(n)}</option>`).join('');
  $('pUi').value = p.ui;
  $('pAns').innerHTML = `<option value="auto">${esc(tx('sameAsQ'))}</option>` + ANS_LANGS.map(([c, n, en]) => `<option value="${c}">${esc(n === en ? n : `${n} · ${en}`)}</option>`).join('');
  $('pAns').value = p.ansLang;
  for (const g of $('setDlg').querySelectorAll('[data-pref]')) for (const b of g.querySelectorAll('[data-v]')) b.classList.toggle('on', b.dataset.v === String(p[g.dataset.pref]));
  $('pMotion').checked = p.motion; $('pDetails').checked = p.details; $('pAsk').checked = p.askBack !== false; $('pHead').checked = p.headStart; $('pMemory').checked = p.memory;
  if (document.activeElement !== $('pCustom')) $('pCustom').value = p.custom;
  $('pMemCount').textContent = (saved.memo || []).length;
}
function showSetTab(tab) {
  for (const b of $('setTabs').querySelectorAll('[data-stab]')) b.classList.toggle('on', b.dataset.stab === tab);
  for (const sec of $('setDlg').querySelectorAll('[data-pane]')) sec.hidden = sec.dataset.pane !== tab;
}
function openSettings(tab = 'general') { renderSettings(); showSetTab(tab); $('setDlg').hidden = false; }
function closeSettings() { saveCustom(); $('setDlg').hidden = true; }
function saveCustom() { const v = $('pCustom').value.slice(0, 1000); if (v !== prefs().custom) setPref('custom', v); }
function setMsg(text) { $('setMsg').textContent = text; clearTimeout(setMsg.t); setMsg.t = setTimeout(() => { $('setMsg').textContent = ''; }, 3000); }
function exportAllChats() {
  const out = ['# Killer chats', '', `_Exported ${new Date().toLocaleString()}_`, ''];
  for (const c of saved.chats || []) {
    out.push(`# ${c.title || 'Chat'}`, '', `_${new Date(c.t).toLocaleString()}_`, '');
    for (const m of c.messages || []) {
      if (m.role === 'user') out.push('## You', '', m.text, '');
      else if (m.role === 'killer' && m.final) out.push('## Killer', '', m.final, '');
    }
    out.push('---', '');
  }
  saveBlob('killer-chats.md', new Blob([out.join('\n')], { type: 'text/markdown;charset=utf-8' }));
}
async function settingsAction(a) {
  if (a === 'exportAll') return exportAllChats();
  if (a === 'clearMemory') { saved.memo = []; save(); renderSettings(); return setMsg(tx('memoryCleared')); }
  if (a === 'deleteAll') {
    if (!confirm(tx('confirmDelete'))) return;
    saved.chats = []; saved.memo = [];
    closeSettings(); await newChat(); renderChats();
    return;
  }
  if (a === 'reset') { if (!confirm(tx('confirmReset'))) return; saved.prefs = {}; save(); applyPrefs(); renderSettings(); }
}
$('openSettings').onclick = () => openSettings();
$('settingsTop').onclick = () => openSettings();
$('setClose').onclick = closeSettings;
$('setDlg').addEventListener('click', (e) => {
  if (e.target === $('setDlg')) return closeSettings();
  const st = e.target.closest('[data-stab]'); if (st) return showSetTab(st.dataset.stab);
  const v = e.target.closest('[data-pref] [data-v]'); if (v) { setPref(v.closest('[data-pref]').dataset.pref, v.dataset.v); return renderSettings(); }
  const act = e.target.closest('[data-act]'); if (act) settingsAction(act.dataset.act);
});
$('pUi').onchange = (e) => { setPref('ui', e.target.value); renderSettings(); };
$('pAns').onchange = (e) => setPref('ansLang', e.target.value);
$('pMotion').onchange = (e) => setPref('motion', e.target.checked);
$('pDetails').onchange = (e) => setPref('details', e.target.checked);
$('pAsk').onchange = (e) => setPref('askBack', e.target.checked);
$('pHead').onchange = (e) => { setPref('headStart', e.target.checked); if (!e.target.checked) dropHead(); };
$('pMemory').onchange = (e) => setPref('memory', e.target.checked);
$('pCustom').addEventListener('change', saveCustom);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('setDlg').hidden) { e.preventDefault(); e.stopImmediatePropagation(); closeSettings(); }
  else if ((e.ctrlKey || e.metaKey) && e.key === ',') { e.preventDefault(); if ($('setDlg').hidden) openSettings(); else closeSettings(); }
}, true);
function applySolo() {
  document.body.classList.toggle('solo', solo());
  if (solo()) { saved.mix = !level().race; saved.speed = level().speed; }
  renderLevel();
}
function renderLevel() {
  const L = level();
  document.body.dataset.level = solo() ? L.id : '';
  document.body.dataset.eff = solo() ? curEffort() : '';   // not data-effort: menus look for [data-effort] buttons
  const bv = document.querySelector('.brand .ver'); if (bv) bv.textContent = solo() ? (L.ver || KILLER_VER) : KILLER_VER;
  $('levelBtn').innerHTML = `<span class="lvname">Killer ${esc(L.head || L.short)} <em>${L.ver || KILLER_VER}</em></span><span class="lvi lv-${L.id}">${L.icon}</span><span class="car">▾</span>`;
  $('levelHint').innerHTML = `<span class="lvi lv-${L.id}">${L.icon}</span>${esc(L.short)}`;
  if (typeof renderEffort === 'function') renderEffort();   // 2.27 thinking time has its own button
  for (const b of $('effortSeg').querySelectorAll('button')) b.classList.toggle('on', b.dataset.effort === curEffort());
  $('effortNote').textContent = `${EFFORTS[curEffort()].desc} ${tx('effSaved', { level: L.short, eff: effName(L.effort) })}`;
  renderCode();
  for (const b of $('levelSeg').querySelectorAll('button')) {
    const x = LEVELS[b.dataset.level];
    if (x && !b.dataset.drawn) { b.innerHTML = `<span class="lvi lv-${x.id}">${x.icon}</span>${esc(x.short)}`; b.dataset.drawn = '1'; }
    b.classList.toggle('on', b.dataset.level === L.id);
  }
  $('levelNote').textContent = L.desc + (L.race ? '' : '\n\n🎯 ' + tx('diffNote')) + (['m', 't'].includes(L.id) && !saved.keys[_h('Z2VtaW5pLWFwaQ==')] ? '\n\n💡 ' + tx('keyBoost') : '');   // 2.62
  $('levelMenu').innerHTML = Object.values(LEVELS).map((x) => `<button type="button" class="lvopt${x.id === L.id ? ' cur' : ''}" data-level="${x.id}" title="${esc(x.desc)}">
      <span class="lvi lvtile lv-${x.id}">${x.icon}</span><span class="lvt"><b>${esc(x.name)}</b><small>${esc(LV_SHORT[x.id] || x.tag)}</small></span><span class="ck">${x.id === L.id ? '✓' : ''}</span></button>`).join('');
}
function setEffort(e) {
  if (!EFFORTS[e]) return;
  saved.effort = { ...(saved.effort || {}), [level().id]: e };
  save(); renderLevel();
  if (!messages.length) renderChat(true);
}
function renderCode() {
  const on = codeMode();
  document.body.classList.toggle('codemode', on);
  $('codeBtn').classList.toggle('on', on);
  $('codeBtn').setAttribute('aria-pressed', on);
  const u = ultraCode();
  $('codeBtn').classList.toggle('ultra', u); document.body.classList.toggle('ultracode', u);
  $('codeBtn').title = u ? tx('ultraOnT') : on ? tx('codeOnT') : tx('codeOffT');
  $('q').placeholder = u ? tx('ultraPh') : on ? tx('codePh') : tx('ask');
  const cur = u ? 'ultra' : on ? 'code' : 'off';
  $('codeMenu').innerHTML = [['off', tx('cmOff'), tx('cmOffD')], ['code', '</> ' + tx('code'), tx('cmCodeD')], ['ultra', '⚡ ' + tx('ultraWord'), tx('cmUltraD')]]
    .map(([v, n, d]) => `<button type="button" data-cm="${v}" class="${v === cur ? 'cur' : ''}"><span>${esc(n)}</span><small>${esc(d)}</small></button>`).join('');
  if (typeof renderCreate === 'function') renderCreate();
  if (typeof renderWeb === 'function') renderWeb();
}
// a wave of the new level's colour washes over the page
function levelFlash() {
  if (!motionOn()) return;
  const f = document.createElement('div');
  f.className = 'lvflash';
  document.body.append(f);
  setTimeout(() => f.remove(), 1000);
}
// 3.0: C turns on UltraCode, D3 makes 3D models, Art makes pictures (or videos, if you chose them); A and Max undo what those turned on
function levelMode(id) {
  const to = LEVELS[id].mode, from = baseLevel().mode;
  if (to === 'code') { saved.codeMode = true; saved.ultraCode = true; saved.create = 'off'; }
  else if (to === 'm3d') { saved.codeMode = false; saved.ultraCode = false; saved.create = 'm3d'; }
  else if (to === 'pic') { saved.codeMode = false; if (saved.create !== 'vid') saved.create = 'pic'; }
  else if (from !== 'auto') { saved.codeMode = false; saved.ultraCode = false; saved.create = 'off'; }
}
function setLevel(id) {
  if (!LEVELS[id]) return;
  levelMode(id);
  saved.level = id;
  saved.mix = !LEVELS[id].race; saved.speed = LEVELS[id].speed;
  $('levelMenu').hidden = true;
  save(); renderLevel(); renderTeam();
  if (!messages.length) renderChat(true);
  levelFlash();
  warmUp();
}
function openLevelMenu(anchor) {
  const m = $('levelMenu');
  if (!m.hidden) { m.hidden = true; return; }
  const r = anchor.getBoundingClientRect();
  m.style.maxHeight = '';
  m.hidden = false;
  // open below the button if it fits, else above it; never cover the button, and scroll if the window is too short
  const below = innerHeight - r.bottom - 14, above = r.top - 14;
  const down = m.scrollHeight <= below || below >= above;
  m.style.maxHeight = Math.max(160, down ? below : above) + 'px';
  const w = m.offsetWidth, h = m.offsetHeight;
  m.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px';
  m.style.top = (down ? r.bottom + 6 : Math.max(8, r.top - h - 6)) + 'px';
  const cur = m.querySelector('.lvopt.cur'); if (cur) cur.scrollIntoView({ block: 'nearest' });
}
$('levelBtn').onclick = (e) => { e.stopPropagation(); openLevelMenu(e.currentTarget); };
$('levelHint').onclick = (e) => { e.stopPropagation(); openLevelMenu(e.currentTarget); };
$('chat').addEventListener('click', (e) => {
  const b = e.target.closest('[data-levelmenu]'); if (b) { e.stopPropagation(); openLevelMenu(b); }
  const c = e.target.closest('[data-setlevel]'); if (c) setLevel(c.dataset.setlevel);
});
$('levelMenu').addEventListener('click', (e) => {
  const f = e.target.closest('[data-effort]'); if (f) { e.stopPropagation(); setEffort(f.dataset.effort); return; }
  const b = e.target.closest('[data-level]'); if (b) setLevel(b.dataset.level);
});
document.addEventListener('click', (e) => { const b = e.target.closest('.heroeff [data-effort]'); if (b) setEffort(b.dataset.effort); });
$('effortSeg').addEventListener('click', (e) => { const b = e.target.closest('[data-effort]'); if (b) setEffort(b.dataset.effort); });
$('usageChip').onclick = (e) => { e.stopPropagation(); toggleUsage(e.currentTarget); };
$('sideUsage').onclick = (e) => { e.stopPropagation(); toggleUsage(e.currentTarget); };
$('usagePop').addEventListener('click', (e) => e.stopPropagation());
document.addEventListener('click', () => { $('usagePop').hidden = true; });
setInterval(renderUsage, 30000);
setTimeout(renderUsage, 0);
function setCodeMode(v) { saved.codeMode = v !== 'off'; saved.ultraCode = v === 'ultra'; if (v !== 'off') saved.create = 'off'; save(); renderCode(); renderSpeed(); if (!messages.length) renderChat(true); flash(v === 'ultra' ? tx('ultraOnFlash') : v === 'code' ? tx('codeOnFlash') : tx('codeOffFlash')); }
$('codeBtn').onclick = () => { renderCode(); $('codeMenu').hidden = !$('codeMenu').hidden; };
$('codeMenu').addEventListener('click', (e) => { const b = e.target.closest('[data-cm]'); if (!b) return; $('codeMenu').hidden = true; setCodeMode(b.dataset.cm); });
document.addEventListener('click', (e) => { if (!e.composedPath().some((el) => el.id === 'codeWrap')) $('codeMenu').hidden = true; });
$('chat').addEventListener('click', (e) => {
  const o = e.target.closest('[data-askopt]');
  if (o && !o.disabled && !busy) { const [mi, k] = o.dataset.askopt.split(':').map(Number); const m = messages[mi]; if (m && m.ask) { q.value = m.ask.opts[k]; f.requestSubmit(); } return; }
  const ot = e.target.closest('[data-askother]');
  if (ot && !ot.disabled) { q.placeholder = tx('askOtherPh'); q.focus(); }
});
$('chat').addEventListener('click', (e) => { if (e.target.closest('[data-codeoff]')) { saved.codeMode = false; save(); renderCode(); renderChat(true); } });
$('levelSeg').addEventListener('click', (e) => { const b = e.target.closest('[data-level]'); if (b) setLevel(b.dataset.level); });
document.addEventListener('click', (e) => { if (!$('levelMenu').hidden && !e.composedPath().includes($('levelMenu'))) $('levelMenu').hidden = true; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('levelMenu').hidden) { $('levelMenu').hidden = true; e.stopPropagation(); } }, true);
$('light').addEventListener('change', (e) => setPref('theme', e.target.checked ? 'light' : 'dark'));
$('linux').addEventListener('change', (e) => setPref('look', e.target.checked ? 'linux' : 'default'));
$('attach').onclick = () => $('fileIn').click();
$('fileIn').addEventListener('change', (e) => { addFiles([...e.target.files]); e.target.value = ''; });
$('atts').addEventListener('click', (e) => { const k = e.target.closest('[data-unatt]')?.dataset.unatt; if (k !== undefined) { attached.splice(+k, 1); renderAtts(); } });
$('cancelEdit').onclick = () => { cancelEdit(); $('q').value = ''; attached = []; renderAtts(); $('q').dispatchEvent(new Event('input')); };
// drop or paste files onto the page
const main = document.querySelector('main');
main.addEventListener('dragover', (e) => { if ([...e.dataTransfer.types].includes('Files')) { e.preventDefault(); main.classList.add('drop'); } });
main.addEventListener('dragleave', (e) => { if (e.target === main || !main.contains(e.relatedTarget)) main.classList.remove('drop'); });
main.addEventListener('drop', (e) => { main.classList.remove('drop'); if (e.dataTransfer.files.length) { e.preventDefault(); addFiles([...e.dataTransfer.files]); } });
$('q').addEventListener('paste', (e) => { const fs = [...(e.clipboardData && e.clipboardData.files || [])]; if (fs.length) { e.preventDefault(); addFiles(fs); } });
$('newChat').onclick = newChat;
$('newChatTop').onclick = newChat;
$('f').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (busy) { runId++; liveMsg = null; setBusy(false); renderChat(true); return; }   // the button is "Stop" while a turn runs
  const q = $('q').value.trim() || (attached.length ? 'Look at the attached file' + (attached.length > 1 ? 's' : '') + '.' : '');
  if (!q) return;
  const full = withAttachments(q), files = attached.map((a) => a.name);
  if (editing >= 0) {   // replace that question and everything after it
    messages = messages.slice(0, editing);
    rebuildContext();
    cancelEdit();
  }
  $('q').value = '';
  $('q').style.height = '';
  attached = [];
  renderAtts();
  await send(full, { show: q, files });
});
async function send(full, opts) {
  setBusy(true);
  const mine = runId + 1;
  try { await turn(full, opts); }
  catch (err) { liveMsg = null; messages.push({ role: 'note', text: 'Error: ' + hideCorp(errText(err)) }); renderChat(); }
  if (runId === mine) setBusy(false);
}
$('q').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.isComposing && (prefs().enter === 'ctrl' ? e.ctrlKey || e.metaKey : !e.shiftKey)) { e.preventDefault(); if (!busy) $('f').requestSubmit(); }
});
$('q').addEventListener('focus', warmUp);
document.addEventListener('visibilitychange', () => { if (!document.hidden) warmUp(); });   // Sonic 2.1: back on the tab = connection ready
$('q').addEventListener('input', (e) => { warmUp(); headStartSoon(); e.target.style.height = 'auto'; e.target.style.height = Math.min(220, e.target.scrollHeight) + 'px'; updateSend(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.body.classList.contains('pvopen')) { e.preventDefault(); closePreview(); }
  else if (e.key === 'Escape' && (!$('studioDlg').hidden || !$('plugDlg').hidden)) { e.preventDefault(); $('studioDlg').hidden = $('plugDlg').hidden = true; }
  else if (e.key === 'Escape' && editing >= 0) { e.preventDefault(); $('cancelEdit').click(); }
  else if (e.key === 'Escape' && busy) { e.preventDefault(); $('f').requestSubmit(); }
  else if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'o') { e.preventDefault(); newChat(); }
  else if (e.key === '/' && document.activeElement !== $('q') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $('q').focus(); }
});

load().then(() => {
  if (saved.side === false && !matchMedia('(max-width:760px)').matches) document.body.classList.add('closed');
  applyPrefs();
  applySolo();
  renderTeam(); renderChats(); renderPlugins(); renderChat(); updateSend(); loadModels(); $('q').focus();
});

setTimeout(warmUp, 300);   // Sonic: ready before the first question
