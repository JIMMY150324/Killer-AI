# StudioRelay: Killer

**Killer** is one free AI model for questions, code, files and Roblox Studio. No key, no sign-in, no payment.
It runs as a browser extension, and with the StudioRelay bridge it can put its scripts straight into Roblox Studio.

## Setup (once)

1. **Extension** (Chrome, Edge, Brave, Opera): open `chrome://extensions` (or `edge://extensions`), turn on
   **Developer mode**, click **Load unpacked** and pick the `extension` folder.
2. Click the Killer icon in the browser toolbar, then **Open Killer**. That's all you need for questions, code and files.

For Roblox Studio (optional):

3. **Studio plugin**: double-click `Install Studio Plugin.bat`, then restart Roblox Studio.
4. **Bridge**: double-click `Start Bridge.bat`. Keep its window open while you work.
5. In Studio: **Plugins** tab → **StudioRelay** → **Connect**. If Studio asks to allow HTTP requests to `localhost`, click **Allow**.
6. Click the Killer icon in the toolbar and type the **6-digit pair code** (shown in the bridge window and in the Studio plugin). You only pair once.

As an app (optional): press **⧉ App** in Killer's top bar for a window of its own, or double-click `Install Killer App.bat`
for a desktop and Start menu shortcut.

On your phone (Android or iPhone): open the Killer web app (see **Killer on your phone** below), then
**Add to Home Screen**. It opens full screen like an app.

To update after a new version: open `chrome://extensions`, click reload on StudioRelay, then reopen Killer.

## The four levels: V, R, M, T (lowest to highest)

Pick a level from the model name at the top left, the level chip in the chat box, the cards on the welcome screen,
or **Settings → Killer model**. Each level has its own colour and icon, and each answer is signed with its level.
Every level answers anything: code, pictures, videos and 3D models are switched on in the **Code** and **Create** menus
(or just ask for them).

| Level | Best for | How it works | Time |
|---|---|---|---|
| 💨 **Killer V 1.0** | instant answers | Asks only the quickest model (1 request, about 1% of the free hourly limit) and starts while you pause typing. Gives the answer first, exactly right, and works maths out step by step. | often under 1 s |
| 💎 **Killer R 1.0** | everyday use | The 5 best models answer while a quick model plans the answer. Two strong models each write a full draft, maths is solved a second time, a fact-checker re-checks the key facts, and a sharp check fixes it against the plan. About 5–7%. | about 15–40 s |
| 🚀 **Killer M 1.0** | strong answers, fast | Every free model answers, disagreements are worked out, three of the strongest each write a full expert draft, maths is solved three ways, a hard check (twice if anything was fixed) and two fact-checkers. No extra-deep thinking. About 10–13%. | about 15–45 s |
| ✦ **Killer T 1.3** | the hardest questions | The 5 strongest models think extra deep, four deep expert drafts, maths solved three ways, always checked twice, then three independent fact-checkers redo every fact, number and line of code. Says so when unsure. About 15–18%. | usually 2–4 min |

Old saved levels move over by themselves: Sonic becomes V; Flash, Pro, A and Art become R; Supra, C and D3 become M;
Astra, NoMistake and Max become T. The notes below describe the engines the levels are built on (V uses the Sonic
engine, R the Pro engine, M the Supra engine, and T the Astra engine with NoMistake's full fact-check and a fourth draft).

Times depend on how busy the free servers are.

**What's new in Sonic 2.0:**
1. **Fewer wasted requests:** the head start (Sonic starting on your question while you pause typing) is kept when you
   only add a question mark, full stop or spaces, or change capitals, so the answer is instant and costs 1 request
   instead of 2. It never starts on a half-typed question (ending with a comma or words like "and", "the", "how"),
   tries at most 3 times per question, and learns how you type: if its head starts are often thrown away, it waits a
   little longer before starting one. A question that ends with "?" starts sooner.
2. **Smarter backup:** a second model is only asked when the first is clearly slower than it usually is.
3. **Quicker start in long chats:** long earlier answers are trimmed when they are sent along (code answers keep more).
4. **Better Roblox answers:** for Roblox questions Sonic is reminded of the current Roblox rules (task.wait, where
   scripts go, CFrame and constraints instead of old body movers, timers without needless RemoteEvents, and more).

**What's new in Sonic 1.3:**
1. **1 request (1%):** Sonic asks only the quickest model. Only if it hasn't started writing after 0.9 s (it normally
   starts in 0.5–0.7 s) does it ask 1 more. So a normal Sonic answer uses 1 of the 200 free requests an hour.
2. **Doesn't give up when a model is busy:** a model that is busy or out of free requests is replaced at once by the next one, through every free model, until one answers.
3. **No length cap, nicer replies:** Sonic opens with the direct answer in bold, then adds only what helps: a short
   explanation, a few bullet points, numbered steps, a small table for comparisons, or code. Most replies stay under
   about 120 words, with no filler. The style is sent along with the question, so it costs no extra request or wait.
4. **Learns which models are quickest:** Sonic remembers how fast each model starts writing and asks the quickest ones first next time.
5. **Head start:** when you pause while typing, the quickest model already starts on your question. If you then press
   Enter without changing it, the answer is already arriving, so the first word shows almost instantly. If you change the
   question, that request is dropped (so a pause and a change costs one extra free request; at most one every 1.5 s).
   Not used for files or Code mode.
6. **First-word time:** each Sonic answer shows how long you waited for the first word, e.g. "first word 0.0s (head start)".
   Without a head start the quickest free model usually needs about 0.5–0.7 s.

The free services still have their own limits. If every free model is busy at once, Sonic says so; try again in a minute.

**Fewer requests, same answers (2.16.1)** — every level skips work that wouldn't make the answer better:
1. **Small talk gets a quick reply:** "hi", "thanks", "ok" and the like are answered with 1 request on every level
   (tagged "quick reply"), because mixing or checking a greeting adds nothing. Real questions are never treated this way.
2. **Answer memory:** ask the same question again in a new chat, at the same level and effort, within 6 hours, and the
   saved answer is shown at once ("from memory, 0 requests"). Jokes, stories, ideas, news, time, weather and questions
   that refer to earlier messages are always asked again. **↻ Retry** always asks again.
3. **Pro skips its check when the models clearly agree** ("✓ models agreed"): only when there is no code or maths and
   every answer gives the same names and numbers, especially in its opening sentence. Otherwise it checks as before.
4. **Max skips the second check when the first found nothing to fix** ("nothing to fix").

**What's new in Flash 1.3 and Pro 1.3:**
1. **Read it while it's written:** the mixed answer appears word by word instead of all at once. In Pro, the draft stays
   on screen (dimmed, marked DRAFT) while it is checked. Each answer shows when its first word appeared.
2. **Nicer replies:** the mixer is told how the answer should look. Flash: a bold answer first, then a few short points
   (about 150 words). Pro: a bold answer first, then well-organised details, steps, tables or code (about 250 words
   unless more is needed).
3. **Fewer requests:** Flash asks 3 models instead of 4 (4 requests, 2% of the hourly free limit); Pro asks 4 instead
   of 5 (6 requests, 3%).

**What's new in Astra 1.3:**
1. **Finds disagreements:** after every model has answered, a fast model compares the answers and lists up to 6 points
   where they disagree or where one is probably wrong (facts, numbers, steps, code).
2. **Settles each point:** the mixer is told about those points and must work out the correct version of each one.
3. **Checks those points hardest:** the double-check looks at the same points with extra care.
4. **Draft you can read early:** the mixed draft appears word by word as it is written, and stays on screen (dimmed,
   marked DRAFT) while it is double-checked. Then it is replaced by the checked answer.

The answer tag shows what happened, for example "⚖ 2 disagreements settled · ✓ double-checked". If the answers all agree,
or the comparison doesn't come back in time, Astra simply mixes and checks as before.

**Effort (every level):** choose **Low**, **Medium**, **High**, **Extra** or **Max** on the start screen, in the level menu (click the
level chip in the chat box or the model name at the top left), or in **Settings → Effort**. Each level remembers its own choice.
- **Low:** the models don't do long thinking. Fastest. Default for Sonic and Flash.
- **Medium:** the models think as much as they normally do. Default for Pro.
- **High:** the models think longer and check their work (a thinking model can take 30–60 s on the free servers).
  Default for Astra.
- **Extra:** the deepest thinking setting the free models offer, plus Killer adds its own steps: on mixing levels it
  compares the answers for disagreements, and a second model double-checks every answer (Sonic too). You can read the
  draft while it is checked.
- **Max:** everything in Extra, plus every free model answers and the answer is checked **twice**, by two different
  models ("✓✓ checked twice"). Slowest, best answers. The chat box gets a slowly turning glow so you know it is on.

  The free models' own thinking stops getting deeper at about High; Extra and Max are better mainly because of the
  extra comparing and checking that Killer does. When you pick more effort than a level's default, Killer also waits longer for
  the models.

The chip in the chat box shows the level and its effort, and each answer shows the effort it used.

**Free usage meter (2.15):** in the sidebar (under New chat) and next to the send button, a small bar and a % show how much of the free allowance is
used (green → yellow → orange → red; 100% means the limit is reached). The free service's published limit is
**200 requests an hour per internet connection**, shared by all free models. Killer counts every request it sends in
the last 60 minutes against that limit, e.g. 46 of 200 = 23%. Click the meter for details: how many are used and
left, when the oldest frees up, and when the service should be back if the limit is reached. Each answer also shows
how many requests it used and their share of the hour ("· 6 requests (3%)").

The service doesn't report what is left, so requests from other apps or devices on the same internet connection also
count but Killer can't see them. If the service refuses before 200, the meter shows 100% and says so.
Once the limit is reached, Killer stops sending requests that would only be refused (all free models share the
limit) and answers with its backup model; it checks now and then whether the limit is back.

**Every level better without a key (2.67):**
- **V** now answers with the strongest no-key model (without long thinking) instead of simply the fastest one, which is several times weaker. A fast model is asked as a backup only if the strong one has not started writing within about 2.5 seconds, so V stays near-instant.
- **R** lets the strongest no-key model think hard (it scores far higher at deep thinking than at low thinking). **M** lets it think hard and write the final answer at its deepest thinking. **T** uses its deepest thinking everywhere.
- Easy questions on R, M and T still get normal thinking, so they stay quick.

**Both free-key models work together (2.66):**
- With both free keys added, T (and M on hard questions) splits the work between the two strong models: on T each writes two drafts and solves the maths once, the strongest checks the answer first and the other checks it again.
- Two different strong models catch more mistakes than one, and the first key's free daily limit lasts longer (about 5 of its requests per hard T answer instead of 8).
- With only one key, nothing changes.

**A second strong free-key model (2.65):**
- In the sidebar under **With a free key**, the second entry is a strong free model (about 41 on the public intelligence index, against about 32 for the best no-key model). Click **+ key**, sign up on the page it opens (free, with an established account there) and paste the key.
- Killer only ever uses that service's **free** models, so it can never cost money. The free limit is about 10 requests a minute and 50 a day; when it runs out, Killer goes on with the other models.
- With its key, it writes the final answer on R, M and T (thinking harder on M and T), unless the first free-key model is also added, which is stronger and goes first.
- Strong free-key models are now always asked on R, M and T, even when they are slower than the others. V stays instant.

**Killer T 1.3 (2.64):**
- With the free key, T now asks the strongest model for its deepest thinking (about 54 on the public intelligence index, against 51 at high). If the service refuses that setting, Killer steps down to high once and remembers it, so nothing breaks.
- T writes all its drafts, solves and first check with the strongest model, so on hard questions it uses about 8 of the key's free requests per answer.
- Without a key, T works as in 2.63: no free no-key model is strong enough to reach 50.

**Killer sees how hard each question is (2.63):**
- Before answering, Killer guesses from the words alone (no extra request) whether a question is **easy**, **normal**, **hard** or **very hard**, and shows it as a coloured chip on the step track.
- **Easy** (greetings, short look-ups like "capital of France?", a short poem): a light, quick version of the level — fewer models, one draft, one check. On M and T that is about 8 requests instead of about 24.
- **Hard** (maths, logic, code, long "why/explain/compare" questions): more drafts, all written by the strongest model, the maths solved again by the strongest model, deeper thinking, and two checks (the strongest model checks its own draft first, then another one).
- **Very hard** (proofs, competition maths, big code tasks): as hard, plus maths solved twice more, an extra check every time and more fact-checkers. On R a very hard question gets about the same work as M.
- V stays instant. M's writer now always thinks hard; T writes all four drafts with the strongest model even on normal questions.

**M and T much stronger with one free key (2.62):**
- In the sidebar under **With a free key**, the first entry now uses the strongest model its free key gives (about 51 on the public intelligence index when it thinks hard, against about 32 for the best no-key model). Click **+ key**, get the free key from the link it shows, and paste it. The key stays in this browser only.
- With the key, it is first in Killer's strength order: it writes the final answer on R, M and T, thinking hard on M and T. On T it also checks its own draft first, then another model checks it again. That uses about 2 of the key's free requests per answer on R and M, 3 on T.
- If the key's free daily limit runs out, Killer goes on with the no-key models as before.
- M and T show a short tip until a key is added. Without a key everything works as in 2.61.

**A much stronger free model (2.61):**
- Killer now also asks a new free model that scores about twice as high on the public intelligence index as the free models it used before (the best of them scored 14).
- It is first in Killer's strength order, so on R, M and T it writes the main answer, and on M and T it is one of the models that are always waited for. The other models still answer, write the extra drafts, check and fact-check.
- The strength order of the older models was also updated to today's scores (the newer "Super" model now comes before the "Ultra" one).
- One test request: it answered a trick maths question correctly in 3.6 s.

**Four levels, V, R, M and T (2.60):**
- The five levels C, D3, A, Max and Art are replaced by four levels from lowest to highest: **V** (instant), **R** (everyday), **M** (strong and fast) and **T** (strongest). See the table at the top.
- **T is the new top level:** everything Max (Astra) did, plus NoMistake's full fact-check (every fact, number and line of code redone by three independent checkers), a **fourth** deep expert draft and the 5 strongest models thinking extra deep (Max: 4). The step track shows "Writing four expert drafts".
- Code, pictures, videos and 3D models no longer have their own levels: switch them on in the **Code** and **Create** menus, or just ask. Every level can do them.
- Old saved levels move over by themselves.

**Killer.ai Android app (2.58):**
A real Android app (APK), installed like any other app, with its own icon, splash screen and full screen. It doesn't
need the website or a computer.
- **Install on your phone:** open https://github.com/JIMMY150324/Killer-AI/releases/latest, tap **Killer.ai.apk**, open
  the download and tap **Install**. The first time, Android asks you to allow installing apps from your browser: allow it.
- **Like a normal app:** the Back button closes what is open (a window, a menu, the preview, the sidebar) and then goes
  to the home screen. Save, Download and Export open Android's share sheet (save to Files or Drive, or send it). The
  status bar matches the dark or light theme. Killer's files are inside the app, so it starts instantly.
- **How it is built:** the `Killer.ai Android app` workflow wraps the same files as the extension and web app with
  Capacitor (`android-app/`), signs the APK and, on `main`, publishes it as a release. Nothing to install on a computer.
- **Updates that install over the old app (once):** an APK can only replace an installed one if both are signed with the
  same key. Add two repository secrets (Settings → Secrets and variables → Actions): `ANDROID_KEYSTORE_B64` (the
  keystore, base64) and `ANDROID_KEYSTORE_PASSWORD`. Without them each version has a new key, and updating means
  uninstalling the old app first (which deletes its chats).
- **iPhone:** Apple only allows apps from the App Store (a Mac and a paid Apple developer account). On iPhone, use the
  web app with **Add to Home Screen**.

**Easy to put on your phone (2.57):**
- **📱 on your computer:** press 📱 in Killer's top bar (or **📱 Killer.ai on your phone** in the toolbar popup). A QR code
  appears: point your phone's camera at it and tap the link. No typing.
- **Install bar on your phone:** Killer.ai shows "Install Killer.ai on this phone". On Android tap **Install** (one tap,
  Chrome asks once). On iPhone tap **How** for the two taps: **Share ⬆**, then **Add to Home Screen**. ✕ hides the bar
  for two weeks; 📱 in the top bar brings the steps back. Once installed, the bar and 📱 are gone.
- The web address is set in one place, `KILLER_WEB_URL` at the top of `extension/killer-install.js`. Change it there if
  Killer.ai moves to its own domain. QR codes are made in the browser by the MIT-licensed `lib/qrcode.js`
  (Kazuhiko Arase), loaded only when the 📱 window opens.

**Cleaner and ready for review (2.56):**
- **Website AIs removed:** the old code that opened other AI websites in a hidden window (with your
  logins) is gone. It was switched off since Killer became one model, and it used tab and window access the extension
  doesn't ask for, which store reviewers question. Killer only uses the free AI services, as before; old saved
  website-AI settings are cleaned up on start.
- **Web app publishing fixed:** when GitHub Pages isn't on, the `Killer web app` workflow now says exactly what to do
  (Settings → Pages → Source: GitHub Actions, then run it again) instead of failing with "Not Found".

**Killer.ai: public in Chrome (2.55):**
Killer is now called **Killer.ai** (extension name, toolbar title, phone app name and tab title).
- **Chrome Web Store:** `node tools/build-store.mjs` makes `dist/killer-ai-<version>.zip`, ready to upload (the
  **Killer.ai store package** workflow makes it too: Actions → latest run → Artifacts). The store only accepts readable
  code, so the package has every encoded string written out as plain text; the source is unchanged.
  `node tools/store-shots.mjs` makes the 1280×800 screenshots. Everything to paste into the store's dashboard
  (description, permission reasons, privacy answers) is in `store/LISTING.md`. Publishing needs a Chrome Web Store
  developer account (one-time US$5) and you upload it yourself; review takes a few days.
- **Privacy policy:** `privacy.html`, published with the web app, so the store can link to it.
- **killer.ai as the web address:** buy the domain, point its DNS at GitHub Pages, then **Settings → Pages → Custom
  domain**: `killer.ai`. The web app and privacy policy are then at `https://killer.ai/`.

**Killer on your phone (2.54):**
Phones can't run browser extensions, so the same Killer page also runs as a web app you can install.
- **Open it:** the `Killer web app` workflow publishes the `extension` folder on GitHub Pages. Once, in the repository:
  **Settings → Pages → Source: GitHub Actions**. After the next push to `main`, Killer is at
  `https://<your-name>.github.io/Killer-AI/`. Open that address in Chrome (Android) or Safari (iPhone).
- **Install it:** Chrome menu **⋮ → Add to Home screen / Install app**, or Safari **Share → Add to Home Screen**. It gets
  the Killer icon and opens full screen, without the browser bar. Killer's own files are kept on the phone, so it opens
  instantly, even offline (answers still need the internet).
- **Made for touch:** the sidebar slides in from ☰ and closes when you tap outside it, the top bar shows icons only, the
  chat box stays above the keyboard and clear of the notch and home bar, typing doesn't zoom the page on iPhone,
  Settings and other windows fill the screen, and long code and tables scroll sideways instead of widening the page.
- **Your data:** chats and settings are saved in the phone's browser (not synced with the extension on your computer).
- **Not on phones:** Roblox Studio (▶ Studio needs the bridge on your computer; copy the script instead) and plugins that
  send files to an app on `localhost`. Everything else (all six levels, pictures, videos, 3D, web search, files) works.
- Also fixed: the chat list could be drawn before your chats were loaded, which stopped the effort menu from being set up.

**Every level upgraded (2.53):**
- **Sonic 2.2:** still one request and the first word in under 1 s. The model is now told to give the answer first, get it exactly right, and work maths and logic out step by step.
- **Flash 2.1:** 4 models instead of 3. For maths, logic and puzzles another model solves the problem again from scratch, and the quick check is sharper. About 2–4%, 5–12 s.
- **Pro 2.1:** 5 models instead of 4, two strong models each write a full draft at the same time, maths is solved a second time, a fact-checker re-checks the key facts and numbers (during the check, so it adds little time), and the check is sharper. About 5–7%, 15–40 s.
- **Sonic Supra 2.2:** a second separate maths solver, so maths is solved three ways like Astra. Still no extra-deep thinking.
- **NoMistake 1.2:** gets Astra 2.0's tools: three deep expert drafts, maths solved three ways, a sharper check that always runs twice, and three fact-checkers instead of two. About 13–17%, 3–8 min.
- Only Astra and NoMistake let the separate maths solver think extra deep; on the faster levels it answers at normal speed.
- Astra 2.0 was upgraded in 2.51 and is unchanged.

**Fixed: the answer was ready but Killer kept working (2.52):**
- Code and file answers give every check a long wait, so when a checking model got stuck the turn could keep going for many minutes after the code was already written.
- **Time limit for the checks:** once the answer is written, all the checks together get at most Flash 30 s, Pro 60 s, Supra 75 s, Astra 150 s, NoMistake 210 s (1.5× for code and files). When time runs out, Killer finishes with the best answer it has.
- **✓ Use this answer now:** while the draft is being checked, a button under the step track ends the turn at once and keeps the draft as the answer. The answer then says "finished early".

**Astra 2.0: the strongest Killer, using more requests (2.51):**
- **Three deep expert drafts:** three of the strongest models each write a full answer with deep thinking (1.9 had two). The checker compares all three.
- **Maths, logic and puzzles solved three ways:** besides the drafts, two more models each solve the problem again from scratch without seeing the others. If any result differs, the checker works it out step by step instead of following the majority.
- **Deeper thinking:** the 4 strongest models think extra deep (1.9: 3).
- **Always checked twice:** every real question gets a second hard check, even when the first check changed nothing. Small talk, poems and stories only get a second check when the first one fixed something.
- **Three fact-checkers** (1.9: two).
- About 24–30 requests (12–15% of the hourly free limit), usually 1.5–3 min (at most about 4). Supra stays the fast choice at 15–45 s.

**Sonic Supra: about twice as fast as Astra again, with three drafts (2.50):**
- Supra had become as slow as Astra: it waited for the 3 strongest models while 2 of them thought extra deep, its writer thought extra deep, it waited 8 s for the plan and its fact-check ran after the hard check.
- Now Supra skips the extra-deep thinking, waits for only the 2 strongest models, gives the plan 2.5 s, and runs the fact-check at the same time as the hard check. Every step has a short limit.
- **Something Astra doesn't have:** three of the strongest models each write a full expert answer at the same time (Astra writes two). The checker compares all three and keeps the best.
- Still has: the plan, disagreements worked out, maths solved twice, the hard check (twice if anything was fixed) and two fact-checkers.
- About 15–45 s (Astra 1–3 min), about 20–25 requests (10–12%). Astra stays the deepest thinker for the hardest questions.

**3D models: planned, drafted, checked and improved (2.49):**
- **Plan first** (Pro and higher): a model writes down the real sizes and the 12–30 key parts a detailed model needs, which come in mirrored pairs and what makes it recognisable. Every draft follows it.
- **Several drafts:** Supra, Astra and NoMistake build 3 drafts at once (one of them by the strongest model), Pro builds 2, Flash and Sonic 1.
- **Automatic check:** Killer checks each draft itself for parts floating in the air, parts missing their mirror twin, exact copies, parts too small to see, too little detail and too few colours, then picks the best draft.
- **Art-director pass:** the strongest model gets the best draft with the list of problems and improves it: fixes the problems, corrects proportions against the real object and adds missing details. The improved version is kept only if it is at least as good. Supra, Astra and NoMistake always do this; Pro does it when the check found problems.
- The step track shows the 3D steps (planning, drafts, checking, improving) with the time left.
- Requests per 3D model: Flash and Sonic 1, Pro 3–4, Supra, Astra and NoMistake about 5.

**Time left, step times and more detailed 3D (2.48):**
- **Time left:** the step track under the thinking animation shows about how long is left (for example "⏳ about 40 s left"). It starts from typical times for each level and then learns from how long your own answers take.
- **Step times:** under a finished answer, a small line shows how long each step took, for example "⏱ Asking 18 s · Writing 22 s · Checking 15 s".
- **New 3D parts:** rounded boxes (car bodies, phones, furniture, toys), rounded cylinders (hubs, cans, knobs), hollow tubes (wheel rims, pipes, cups), tyres with rounded shoulders and tread blocks, and domes (half spheres).
- The 3D maker is now asked to use rounded parts for soft or moulded things and to build detailed wheels (tyre + rim + hub + spokes), with 20–90 parts. Round parts are smoother too.
- All of it works in the GLB, OBJ and picture downloads. In Studio, rounded parts become normal parts, a hollow tube becomes a ring of 16 blocks, and a dome becomes 5 slices.

**Astra 1.9: stronger answers (2.47):**
- **Two expert drafts:** two of the strongest models each write a full answer with deep thinking at the same time. The checker compares them and keeps the best of both.
- **Maths, logic and puzzles solved twice:** a third strong model solves the problem again from scratch without seeing the other answers. If its result differs from the draft's, the checker works the problem out step by step and keeps whichever is right. This catches the mistakes that every model copying the same idea would miss.
- **Two fact-checkers** (1.8 had one) re-check the key facts, numbers and code while the answer is being checked.
- Same time as 1.8 (usually 1–2 min, at most about 3), because the extra work runs alongside the other steps. About 20–23 requests (10–12%).
- Sonic Supra also solves maths, logic and puzzles twice now. Its label is now "Strong + fast": it runs Astra's steps with shorter time limits, while Astra waits longer and thinks deeper.

**See what Killer is doing, and what comes next (2.46):** under the thinking animation, a step track now shows:
- **Now:** the step Killer is on, with live detail (for example "Planning + asking the models · 5/8 answered" or "Settling disagreements · 2").
- **Next:** the step that comes after it. Steps that only run when needed say "(if needed)", such as the second check or the fact re-check.
- A row of dots for every step of your level: green for done, a moving bar for now, empty for still to come, dashed for skipped. Hover a dot to see its name. The counter (for example 3/8) shows how far along it is.
- The steps follow your level: Sonic shows a quick answer; Supra, Astra and NoMistake show every step. Words in all 12 languages.

**Astra 1.8: about twice as fast, same quality (2.45):**
- Astra keeps every step of 1.7: the plan, every free model (the 3 strongest think extra deep), each disagreement worked out, a deep-thinking expert answer, the hard check (twice if anything was fixed) and the fact re-check.
- **Faster:** the fact-checker now starts at the same time as the hard check instead of after it, and its findings are applied to the checked answer. Very slow models are no longer waited for so long (the 3 strongest are always waited for), and each step has a shorter time limit.
- Usually 1–2 min, at most about 3 min (1.7: up to 2–5 min). About the same number of requests (roughly 12–19).

**Frank mode (2.44):** turn on **Frank mode 🗣** in the sidebar settings for straight, complete answers on any normal topic: health, law, money, relationships, history, mature or dark subjects and dark fiction.
- No lectures, no "consult a professional" padding, and no refusing a normal question just because it sounds edgy. A warning appears only when there is a real risk you probably don't know about, in one short sentence.
- Anything that would help hurt people (weapons, attacks, abuse, breaking into systems that aren't yours) is still declined in one sentence, and the rest of the question is answered. The free models keep their own limits.
- While it is on, a green **🗣 Frank ×** chip sits by the question box; click it to turn Frank mode off. Works on every level, and is remembered.

**Sonic Supra: everything Astra does, and more (2.43):**
- Supra now has every step Astra has: a full plan, the 2 strongest models think extra deep, disagreements worked out, a deep-thinking mixer, a hard check (twice if anything was fixed) and a fact re-check.
- **On top of Astra:** two of the strongest models each write a full expert answer at the same time. The checker compares the two drafts point by point and keeps the best of both. Then **two** fact-checkers (Astra uses one) re-check the key facts, numbers and code. Small talk, poems and stories skip this.
- Still faster than Astra, because every step has a short time limit and very slow models are not waited for: about 30–90 s (Astra 1–3 min).
- About 20–24 requests (10–12% of the hourly free limit).

**Stronger Sonic Supra (2.42):** Supra now uses more requests for better answers, and stays fast because every step has a short time limit.
- Where the models' answers disagree, each point is worked out before the answer is written (skipped when they all agree).
- More models are waited for: 5 good answers instead of 4, and models known to take up to 30 s are still asked.
- The expert answer is checked hard, checked again by a third model if anything was fixed, and then a fact-checker re-checks the key facts, numbers and code (skipped for small talk, poems and stories).
- About 15–45 s and about 16–20 requests (8–10% of the hourly free limit).

**Sonic 2.1 Supra (2.41):** a new level next to Sonic, for strong answers fast, when using more requests is fine.
- Every free model answers at once while a quick plan lists what a complete answer needs. Slow models are skipped.
- The strongest mixer writes one expert answer in Astra's style, and you can read it as it is written. Then a second model checks it hard for hidden mistakes.
- About 10–30 s and about 14 requests (7% of the hourly free limit). Astra still goes further (deep thinking, settling every disagreement, fact re-checks), but takes 2–5 min.
- Pick it as **Sonic Supra** in the level picker, the menu at the top left or the cards on the welcome screen.

**3D models and better 2D pictures (2.40):**
- **3D models:** ask "make a 3D model of a red sports car" (or 做一个 3D 模型…, buat model 3D…), or pick **Create → 🧊 3D model**. The AI builds the model from 15–70 shapes (boxes, spheres, cylinders, cones, pyramids, rings, pills, ramps) with real colours, metal, gloss and glowing lights.
- It appears in a real 3D viewer in the chat with soft lighting, shadows on the floor and slow spinning. Drag to turn it, scroll or pinch to zoom, double-click to reset, ⛶ for full screen.
- **⬇ GLB** opens in 3D apps, game engines and 3D viewers; **⬇ OBJ** (with colours) opens almost everywhere; **📷 Picture** saves a big PNG.
- **▶ Studio** builds the model from parts in the open Roblox Studio place, in front of the camera, as one model you can undo.
- Say "make it blue" or "add wings" to change it, or 🎲 **New version** for another try. Every drawn picture has a **🧊 Make 3D** button.
- 1 request (2 on Pro and higher, where the more detailed of the two models is kept).
- **Better 2D pictures:** the drawing instructions now ask for real composition, one light source with shadows, a matching palette and real detail. Styles you name (pixel art, flat, line art, anime, cartoon, watercolour, isometric, logo) get their own rules. A very plain drawing gets one more try on another model, and the most detailed drawing is shown first.

**A much cooler HTML page (2.39):** the page Killer makes from your pictures and videos (🧩 HTML page) is redesigned.
- A full-screen opening: a small heading, a giant title whose words fly in and shimmer, your first picture glowing behind it, counters for pictures and videos, and a scroll hint.
- A living background for each theme, which also moves away from your mouse: stars with shooting stars (night), warm dust (sunny), sparkles (pastel), bubbles (ocean), fireflies (forest), a glowing web (neon, new) and rising embers (sunset, new).
- Each picture or video opens like a curtain as you scroll, with a big outlined number. Pictures tilt toward the mouse with a light glare and move at their own speed while you scroll.
- Video players with scene bars that fill up: pause, jump to a scene, full screen. They rest when you scroll away.
- A gallery wall of everything at the end, a full-screen viewer (arrows, Esc, swipe on phones), dots on the side to jump between parts, a progress bar, a closing line and Back to top.
- Still one file that works offline in any browser, with nothing loaded from the internet. It fits phones and stays calm when the computer asks for less motion. It still costs 1 request.

**Sonic 2.1.10 removed (2.38):** Killer is back to 5 levels: Sonic 2.1, Flash 2.0, Pro 2.0, Astra 1.7 and NoMistake 1.1. If Sonic 2.1.10 was your level, Killer switches you to Sonic 2.1. Answers it already upgraded in your chats stay as they are. (The Sonic 2.1.10 notes below are kept as history.)

**Astra 1.7 (2.37):** smarter answers.
- Deeper thinking: the 3 strongest models answer with the deepest thinking (Heavy instead of High), and the mixer that writes the final answer thinks just as deep. The other models answer as before. (When you pick another thinking time yourself, that one is used for every model.)
- A sharper final check: besides facts, maths, code and the plan, the checker now hunts for hidden mistakes: wrong assumptions, a skipped step, a missed edge case, a unit, sign or off-by-one slip, an outdated fact, or a claim stated too surely, and uses a clearly better method when there is one.
- A light fact-check at the end: one fact-checker redoes the key facts, numbers and code of the final answer, and anything it finds is fixed (the how-line says "🛡 facts re-checked"). It is skipped for small talk, poems and stories, and when every model already agreed on the answer (unless it has code).
- Usage: about 1–2 more requests than 1.5 (roughly 12–18 per answer), about the same time (up to 2–5 min).

**Killer as an app (2.36):** Killer can run in a window of its own, like a desktop app: no tabs, no address bar, its own place on the taskbar. It is the same Killer as in Chrome, with the same chats, settings and limits.
- Inside Killer press ⧉ App (top bar), or in the toolbar popup press "Open as app window". Opening it again brings the open window to the front, and it remembers its size and place.
- Desktop and Start menu shortcut: double-click "Install Killer App.bat" (load the extension in Chrome first). It finds your Chrome and the Chrome profile that has StudioRelay, then adds a "Killer" shortcut with Killer's icon. Right-click it on the taskbar > Pin to taskbar to keep it there.
- It uses the Chrome you already have: nothing is installed and nothing in Chrome is changed. To take the shortcuts away: run "Install Killer App.bat remove" from a command prompt, or just delete them.
- If you load the extension from a different folder later, run "Install Killer App.bat" again (Chrome gives each folder its own id).

**One HTML page of your pictures and videos (2.35):** Killer mixes everything you made in a chat into one web page.
- Press 🧩 HTML page under any picture or video, or write it in the chat: "mix my pictures and videos into one HTML page", "make a webpage with my pictures and video", "把我的图片和视频做成网页", "gabungkan gambar dan video saya dalam halaman html".
- One free model writes the words (1 request): a title, an intro, a heading and a caption for each picture and video, and picks a colour theme (night, sunny, pastel, ocean or forest). Killer builds the page: pictures and videos take turns down the page, each part fades in as you scroll, and it fits phones too.
- Videos play inside the page: as scenes with play/pause and dots, or as the real video once you have made it with ▶ (it is put inside the file).
- 👁 Preview shows it here; ⬇ Download HTML saves one file that opens in any browser on its own; 🎲 New design writes new words and a new theme (1 request).
- Fixed: Save file, Download zip and Export chat could fail, because two parts of Killer had a save helper with the same name.

**Make your own pet (2.34):** describe a pet and the AI draws it.
- In the pet's card (⋯), type what you want under "Make a new pet" (for example "a purple dragon with a tiny crown") and press ✨ Make. Or write it in the chat: "make a pet: a sleepy panda", "change my pet into a robot owl", "做一个宠物：小熊猫", "buat pet kucing oren".
- One free model draws it (1 request; a second model tries if the first drawing fails) and gives it a name. Your new pet then sits on the message box and does everything the others do: its eyes and mouth are added by Killer, so it blinks, follows your mouse, thinks, hops, sleeps and looks sad like the built-in pets.
- The made pet stays as a 5th choice in the card next to the blob, cat, robot and ghost. Making another one replaces it.
- Requests about pets (a pet store website, a pet simulator game, "what pet should I get?") go to the normal AI, not the pet maker.
- Safe: the drawing is rebuilt from a short list of allowed shapes, and it is only ever shown as a picture, so it can never run anything or load anything from the internet.

**Pet (2.33):** a small pet sits on the message box, in the colour of the current level.
- It reacts to what Killer does: its eyes follow your mouse and look at your words while you type, it thinks (dots, and a glowing antenna for the robot) while Killer works, hops when an answer is ready, cheers "Even better now!" when Sonic 2.1.10 upgrades an answer, looks sad when something fails (not when you press Stop) and falls asleep after 1.5 minutes with nothing happening.
- Click it to pet it (hearts, and a "Pets" count). The ⋯ button opens its card: give it a name, pick its kind (blob Blip, cat Miso, robot Bolt or ghost Boo) or hide it. Settings > Pet turns it back on.
- Speaks in all 12 languages, works in the light and Linux themes, and keeps still when animations are turned off.
- It uses no requests and sends nothing anywhere: its name, kind and count stay in this browser.

**Flash 2.0 and Pro 2.0 (2.32):** fewer requests, same quality. Nothing is cut when the answers differ.
- **No mixing when every answer agrees.** The models now write in the level's own format (Flash: short and bold-first; Pro: complete and easy to read). When all answers say the same thing (same opening, same numbers, same names, mostly the same words), the strongest model's answer is used as it is: 1 request less, and the answer is ready sooner ("models agreed"). Never for code or maths, which are always mixed and checked.
- **Pro: no plan for short, simple questions** (up to about 12 words, with nothing to explain, compare, write, fix or work out). Questions that need a plan still get one, and a planned answer is always mixed, so the plan is never wasted.
- When the answers differ, both levels work exactly as in 1.7: mixed, and checked.
- Choosing more thinking time (Heavy or Max) turns these savings off, so every step runs.
- Requests per answer: Flash 3 when the answers agree (was 4-5); Pro 4 for a simple question the models agree on (was 6-7), unchanged otherwise.

**Sonic 2.1.10 (2.31):** a 6th level, Sonic's special version: an instant answer first, then the best answer.
- You get Sonic 2.1's instant answer (first word in about 0.4-0.6 s, same head start), and Killer is free again at once.
- Meanwhile, in the background, the 3 strongest free models answer with deep thinking. The strongest mixer combines their answers with the instant one (written like an Astra answer), and a different model checks the result.
- The checked answer then replaces the instant one, usually within 30-90 s. The info line shows "upgrading with the strongest models…", then "upgraded by the strongest models (N s)". Memory and the chat history get the upgraded answer.
- Asking something new, Stop or a new chat before that stops the upgrade (no more requests are used) and keeps the instant answer ("instant answer kept").
- Small talk such as "hi" is not upgraded. About 6-7 requests (3% of the hourly limit) per answer, against 1 for Sonic 2.1, which stays as it is.
- The level buttons are now 3 x 2: Sonic, Sonic 2.1.10, Flash / Pro, Astra, NoMistake.

**NoMistake 1.1 (2.30):** fewer requests and faster, with every NoMistake check kept (same quality).
- It gets the Astra 1.5 speed-ups: busy models are skipped at once (no 8-30 s waits and retries), models that usually need more than about 70 s are left out for a few questions, and slow extras get at most 20 s once the 2 strongest models are done and 3 good answers are in (before: up to 90 s).
- When at least 3 answers open with the same numbers or names, the comparison step is skipped (never for code).
- Unchanged: the plan, the mix, the check (and the second check when the first one fixed something), the two independent fact-checkers that redo every fact, number and line of code, the fix of anything they find, and the code checks.
- Expected, worked out from real timings: about 4-5 fewer requests and 1-2 minutes less per answer. Not yet measured live.

**Astra 1.5 (2.29):** fewer requests and faster, with the same models, the same plan, mixing and checks (same quality).
- Found in a real 5-question test of Astra 1.4 (5/5 right, but about 4 min and 13-16 requests per question): most of the time went to waiting for models that were busy or very slow, not to the strong models.
- What changed:
  - **Busy models are skipped at once.** Astra used to wait 8-30 s and try again up to 3 times. A model that says "busy" now rests 1 minute; if it is busy again right after, it rests 10 minutes.
  - **Very slow models are left out** when they usually need more than about 70 s. They are tried again a few questions later. The 2 strongest models are never left out.
  - **No waiting for slow extras.** Astra always waits for the 2 strongest models. Once they are done and 3 good answers are in, it waits at most 15 s more for the others (before: up to 90 s).
  - **No comparing when every answer says the same.** When at least 3 answers open with the same numbers or the same names, the comparison and the work on disagreements are skipped ("✓ all answers agreed"). Never for code: code is always compared.
- The plan, the mix, the check against the plan, and the second check when the first one fixed something all stay the same.
- Expected, worked out from the timings of the real test: about 10-11 requests per question instead of 13-16, and the answer phase about 40-50 s shorter. Not yet measured live: the free hourly limit was reached during testing.

**Sonic 2.1 (2.28):** the first word comes sooner, with the same model and the same instructions (same quality).
- Measured on the real free service: the quickest model needs about 0.56-0.61 s to send its first word, and every other free model takes 1-28 s. So Sonic keeps using the quickest model, and 0.4 s is reached by starting earlier, not by changing models.
- What changed:
  - **Head start sooner.** When a question looks finished ("?", "." or "!"), Sonic starts it 0.15 s after you stop typing (was 0.35 s). Other questions start after 0.3-1 s (was 0.45-1.3 s), still adjusted to how you type. Head starts can happen once a second (was every 1.5 s).
  - **Request first, drawing second.** In a long chat, redrawing the screen held the request back by about 45 ms. The request now always goes out first (now 9-13 ms after Enter).
  - **Connection kept ready** when you come back to the tab.
- Real results, typing like a person and pressing Enter 0.2-0.45 s after the last key: first word **0.38-0.49 s** after Enter (Sonic 2.0: about 0.6 s). If you press Enter at the very moment you finish typing, there is no head start and it is about 0.6 s, which is the free model's own speed.
- Cost: 1 request per answer, as before. A head start that you change afterwards is thrown away and costs 1 request. Sonic notices if this happens often and then waits a little longer.

**Thinking time (2.27):** effort now has its own button in the message box, next to the level.
- Click it to open a menu with five choices. Each shows its name, a line on what it does, and a ✓ on the current one:
  - **Light** (was Low): fastest.
  - **Standard** (was Medium).
  - **Extended** (was High).
  - **Heavy** (was Extra).
  - **Max**.
- The bars on the button show the setting at a glance.
- The choice is still saved separately for each level.
- Arrow keys move through the menu, Enter picks a choice, and Esc closes it.
- The same names are used everywhere: the start screen, the sidebar and the info line under answers (e.g. "Extended thinking"), in all 12 languages.
- Nothing changed in how each setting works.

**Web search (2.26):** Killer can now look things up before it answers.
- The new **🌐 Web** button next to Create has three settings:
  - **Auto** (default): searches when a question needs fresh or exact facts (news, latest, who / when / where / how many...) or contains a link.
  - **Always**: searches every question.
  - **Off**: never searches.
- Sources (free, no key, no sign-in):
  - a free encyclopedia in the question's language (and in English). The best page is read in full.
  - tech news, for programming and tech questions.
  - a free page reader for links you paste (at most 2 links per message, and well under its free limit of 20 pages a minute).
- The results go to every model. Answers cite them as [1], [2], which link to the page, and the sources are listed under the answer.
- Cost: about 1-2 s more and no extra model requests.
- Honest limits: this is not a full web search engine. General news, live prices, sports scores or weather may be missing. When the results do not cover something, Killer is told to say so.
- Privacy: when Killer searches, the search words (or the link) are sent to those public sources. Nothing else is sent: no account, no cookies, no personal details.

**NoMistake 1.0 (2.25):** a new level for answers that must be right. No training: it uses the same free models, with more checks.
1. Every free model answers while a quick model plans what a perfect answer needs.
2. Disagreements between the answers are found and worked out.
3. The strongest mixer writes one answer, which is checked twice by two different models.
4. New: two independent fact-checkers redo every fact, number, calculation and line of code and list anything WRONG or
   MISSING. A third model checks each flag itself and fixes only real mistakes.
5. Code also goes through the automatic code checks from UltraCode.
It is told to say when it is unsure instead of guessing. The info line shows "facts re-checked, no mistakes found" or
"N point(s) fixed". About 20-24 requests (10-12% of the hourly limit) and 3-8 minutes per answer.

**Pictures and videos (2.24):** ask "draw a cat in space" or "make a video of a rocket launching", or use the 🎨 Create button.
- Create button: Make = Auto (pictures or videos only when you ask for one) / Picture / Video; Style = Drawn / Realistic;
  Shape = Auto / Square / Wide / Tall. Follow-ups such as "make it blue" change the last picture.
- Drawn (default): the free text models draw a vector picture themselves. No logo and no outside name. The quickest
  models draw with short thinking; the first good drawing appears (Pro waits up to 15 s for a second version).
  Real test: about 40 s for a Pro picture, 2 requests. Honest note: drawings are simple, cartoon-like shapes.
  Download as PNG (2x) or SVG.
- Realistic (only when chosen): photo-like pictures from the free picture service, which puts its own small logo in a
  corner (Killer does not remove it). The service allows one free picture every 45 seconds, so Killer makes one
  picture at a time and counts down when it has to wait. If the service sends its "limit reached" picture anyway,
  Killer does not show it. "Open full size" opens the picture in a new tab, where it can be saved.
- Videos are always drawn: Killer plans 4 scenes (5 on Astra), draws them, and puts them together in the browser with
  gentle zoom, pans, fades and a title, as a 10-14 s WebM video you can download. About 5-6 requests.
- Buttons under each one: More like this / Another version, Make a video (from a picture).

**Ask back and UltraCode (2.23):**
- Ask back: when a request could mean very different things (for example "make a game"), Killer asks one
  short question with answer buttons instead of guessing. Click an answer (or type your own) and it carries on.
  It only asks when most models agree the request is unclear, never twice in a row, and costs nothing extra.
  Turn it off in Settings -> Answers -> "Ask me when unclear".
- UltraCode: click the Code button and choose UltraCode. Every level then plans the code, mixes the best
  answers with the strongest mixer, checks it twice, and runs automatic code checks (unclosed brackets or
  Lua blocks, missing "end", bad JSON, placeholders). If a check still finds a problem, one more fix pass runs.
  The info line shows "code checks passed" or the number of warnings. About 4-5% of the hourly limit, 30-90 s.

**Themes (2.22):** Settings → General → Theme has two themes:
1. Default: the normal look (choose light or dark under "Light or dark").
2. Linux: a terminal look. Monospace font, black screen with faint scanlines, terminal colours for each level
   (Sonic cyan, Flash yellow, Pro blue, Astra magenta), square corners, your messages shown as
   `you@killer:~$ …`, a `$` prompt in the message box, a braille spinner while Killer thinks and a block cursor
   while it writes. Light or dark does not apply to it.
The sidebar also has a quick "Linux theme" switch.

**Flash 1.7 and Pro 1.7 (2.21):**
- Flash 1.7: the 3 quickest models answer and the fastest one mixes them word by word, as before. When their
  answers disagree, a quick check fixes the mixed answer (1 more request, a few seconds); when they agree it is
  as fast as before. About 4–5 requests (2–3%).
- Pro 1.7: while the 4 best models answer, a quick model plans what a complete answer needs (the same plan step
  as Astra, run at the same time so it adds no waiting). The answer is mixed from the plan and then checked against
  it. About 6–7 requests (3%).
- Both write maths as plain symbols and use the stricter checker from Astra 1.4.

**Astra 1.4 (2.20):** Astra now works like a careful expert, still using only free models:
1. While the models answer, one quick model writes a plan: what you really need, what a complete answer must
   include, and the likely mistakes and traps.
2. Where the answers disagree, a strong model works out each disputed point (maths, code, facts) and gives a verdict.
3. The answers are mixed into one expert-style answer that follows the verdicts and the plan.
4. A strict checker reviews it for correctness, completeness and clarity against the plan, and a second model checks
   again if the first one fixed anything.
Tested on real models with 4 hard questions (a number theory count, a Roblox Luau bug, an age puzzle, a physics
calculation): all 4 answers were correct and complete. A question took 2–8 minutes (usually 2–5) and 14–19 requests
(7–10% of the hourly free limit). Max effort on Flash and Pro adds the same plan
and verdict steps. Free models are not as strong as the best paid models, so Astra gets closer but cannot match
them on every question.

**Maths (2.20):** the models often write maths in LaTeX (`\frac{1}{x}`, `\( … \)`). Killer now shows it as plain
symbols (1/x, ×, √, ², ≤, π), with each equation on its own centred line, and the writer and checker are told to use
symbols in the first place.

**Animations (2.19):** while Killer thinks, a glowing capsule shows a spinning core in the level's colour
(Sonic leaves speed streaks, Flash crackles, Pro has a dashed orbit, Astra has a turning nebula), orbiting sparks,
a brainwave meter and a light running round the capsule's edge. The thinking word changes like a code being
cracked. Checking turns the ring green with a scan line, comparing turns it amber, mixing spins faster, and Extra or
Max effort makes everything faster and brighter. Light also runs round the message box while Killer works, the
send button fires a ring, a finished answer rises in part by part with a light passing over it, and changing level
sends a wave of the new colour over the page. Turn off "Motion" in Settings to stop all of it.

**No outside names (2.18.2):** Killer only ever shows its own name. The names of the free services and
models it uses are encoded inside the code, are left out of error messages and the console, and when a model
talks about who made it ("X built me", "my creators are X", "this model was developed by X") the answer says
"Killer team" instead. Since 2.18.3 this works in every answer language too (for example Chinese,
Japanese, Korean, Spanish, French, German, Russian, Vietnamese, Malay and Indonesian), including the local
spellings of company names, and Killer is told to say it was made by Killer team in any language. Since 2.18.4 the maker is always written exactly "Killer team" (in every
language) and the answer to "who made you?" is one short sentence. Normal answers about a company (for example a question about a graphics card
maker) are not changed. The extension's site access in the browser still lists the two web addresses Killer
talks to, because the free service refuses connections without that permission.

**Settings and languages (2.18):** click **⚙** at the top right, **⚙ All settings** in the sidebar, or press
**Ctrl + ,**. Everything is saved in this browser only.
- **General:** interface language (Automatic, English, 中文, Bahasa Melayu, Bahasa Indonesia, Español, Português,
  Français, Deutsch, 日本語, 한국어, Русский, Tiếng Việt), theme (Dark, Light or System), text size, send with
  Enter or Ctrl + Enter, and animations on or off.
- **Answers:** answer language (the same as your question, or always one of 24 languages), answer length (Auto,
  Short or Detailed), custom instructions added to every question, and whether details (time, requests, effort)
  show under answers.
- **Speed & usage:** turn Sonic's head start and the answer memory on or off.
- **Your data:** export all chats as one Markdown file, clear the answer memory, reset settings, or delete all chats.
Since 2.18.1 everything on screen follows the interface language: menus, buttons, level and effort
descriptions, thinking words, the details under answers, the usage panel, the Studio and plugin windows,
tooltips and messages. Level names (Sonic, Flash, Pro, Astra) stay the same in every language.

**New look (2.17):** a new icon (a slanted red K on a dark tile), a floating glass sidebar, a faint dot grid and the
level's light behind the chat, bigger start screen with left-aligned level cards, a rounder composer with a round
send button, ringed answer avatars, and a matching toolbar popup. Works in light theme and on narrow windows.

**Look (2.14):** the start screen shows the chosen level's version, lets you pick the effort right there, and the
page takes on the level's colour (background light, your messages, links, lists, quotes and tables).

**Thinking animation:** while Killer works, the level's own icon moves (Astra's star turns and pulses, Flash's bolt
flickers, Pro's gem sways, Sonic's dart darts), next to a shimmering word that changes every few seconds and follows
what Killer is doing ("Thinking… Pondering… Comparing answers… Putting it together… Double-checking…"), plus a timer.

**Code mode:** click **</> Code** next to the level chip. Every answer then becomes complete, working code: named
files (with Save, Preview and Download all), no "rest of the code here" gaps, error handling and short comments, and
1–3 lines on how to run it. If you attach code, you get the full updated files back. It works with every level and
effort; Pro or Astra with Medium or High effort give the best code. Click **</> Code** again to turn it off.

**Only Killer:** the page only ever shows Killer. If you ask who it is, it says it is Killer (with its level), made by
Killer team. When an answer describes itself with another name, Killer rewrites that sentence. Code and normal
facts are left alone.

**Free limits:** Killer uses free AI servers that are shared by many people, so sometimes they are busy or reach
their free limit. Killer then waits a moment, uses others, or tells you to try again in a few minutes.

## Using Killer

- **Chat history:** every chat is kept in the sidebar under **Chats**. Click one to go back to it, search with the box,
  ✎ rename, 🗑 delete. **＋ New chat** starts a new one and keeps the old.
- **Attach files:** click **📎**, or drop or paste text/code files onto the page (up to 6 files, 300 KB each).
- **Edit:** hover over your question and click **✎ Edit** to change it and send it again. **Esc** cancels.
- **Export:** **⬇ Export** (top right) downloads the chat as a Markdown file.
- **Light theme:** Settings → Light theme.
- **Keys:** **Enter** send, **Shift+Enter** new line, **Esc** stop, **Ctrl+Shift+O** new chat, **/** jump to the box.

**Files (nothing runs by itself):** when you ask for code or files (a website, a script, a game…), Killer gives
complete, named files. Each code block gets **⬇ Save** and **👁 Preview** buttons, and several files can be saved together
with **Download all (.zip)**. Preview shows web pages (HTML/SVG/Markdown) in a locked sandbox that can't reach the
extension or your data. Click **📄 Files** under the message box to always ask for files.

## Plugins

Open **Plugins** in the Killer sidebar and tick the ones you want.

- **🎮 Roblox Studio:** answers come as Roblox Luau, with the place each script goes. Every `.lua` file gets a
  **▶ Studio** button: check where it goes and its type (Script / LocalScript / ModuleScript), click **Send**, and the
  script is written into the place open in Studio (bridge running, extension paired, plugin connected).
  Nothing is sent until you click, and Ctrl+Z in Studio undoes it.
- **⚡ Auto:** turn on Auto in the Roblox Studio plugin card and Killer does it by itself after every answer: scripts are
  written into Studio, and code marked **Run in Studio** (building parts, terrain, folders) runs once in edit mode.
  A log under the answer shows each step. If something fails, Killer fixes the code and tries again (2 tries at most).
  **↻ Send again** and **🔧 Ask Killer to fix** do the same by hand.
- **🎓 Teacher** and **🧑‍💻 Clean code:** change how Killer answers.
- **＋ Add your own plugin:** a name, an icon, instructions added to every question, and optionally an app on this PC
  (an `http://localhost` address) plus file types. Matching files then get a **▶ button** that POSTs
  `{from, plugin, name, language, code}` as JSON to that address, only when you click it. Chrome asks for your OK the first time.

## Security

- The bridge only listens on `localhost`; nothing outside your PC can reach it.
- Only a paired extension can send commands; web pages are refused.
- The Studio plugin only works while you have clicked **Connect**, and only in edit mode.
- Code that runs in Studio has plugin permissions. Read what it does if you're working on an important place, and keep backups.
- Your chats and settings are saved only in this browser.
