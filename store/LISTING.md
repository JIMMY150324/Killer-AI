# Killer.ai: Chrome Web Store listing

Copy these into the Chrome Web Store Developer Dashboard (https://chrome.google.com/webstore/devconsole).

## Package
Upload `dist/killer-ai-<version>.zip`. Make it with `node tools/build-store.mjs`, or download it from the
**Killer.ai store package** workflow run (Actions tab → latest run → Artifacts).

## Store listing
- **Name:** Killer.ai (taken from manifest.json)
- **Summary (≤132):** taken from manifest.json
- **Category:** Productivity → Tools
- **Language:** English
- **Description:**

  Killer.ai is one free AI for questions, code, files, web search, pictures, videos and Roblox Studio.
  No key, no sign-in, no payment.

  • Five levels: C for coding, D3 for 3D models, A for everything, Max for the hardest questions and Art for pictures
  • Code mode with file previews, Copy, Save and Open
  • Web search with sources for current facts
  • Pictures, short videos, 3D models and one-page HTML mixes
  • Attach text and code files
  • 12 interface languages, light, dark and Linux themes
  • Roblox Studio: send scripts straight into your open place (with the free StudioRelay bridge)
  • Your chats stay in your browser. No account, no ads, no tracking.

  Also on your phone as a web app: open the Killer.ai web address and choose Add to Home Screen.

- **Icon:** `extension/icons/killer-128.png`
- **Screenshots (1280×800 or 640×400, 1–5):** run `node tools/store-shots.mjs`, which writes them to `dist/shots/`
- **Small promo tile (440×280):** optional

## Privacy practices
- **Single purpose:** An AI assistant that answers questions, writes code and makes pictures, using free AI services.
- **Permission justifications:**
  - `storage`, `unlimitedStorage`: saves your chats and settings in your browser (chats with pictures can be large).
  - Host `ai-gateway.kilo.ai`, `text.pollinations.ai`, `image.pollinations.ai`: the free AI services that write the answers and pictures.
  - Host `http://localhost:34880/*`: the optional StudioRelay bridge on your own computer, for Roblox Studio.
  - Optional host `http://localhost/*`, `http://127.0.0.1/*`: only asked when you add a plugin that sends files to an app on your own computer.
- **Remote code:** No, the extension does not use remote code. The sandboxed preview page shows pages that Killer wrote
  for you, in a sandbox with no access to the extension.
- **Data usage:** the extension handles the text and files you send it (passed to the AI services to answer you).
  It collects no personal information for itself. Tick the three certifications: not sold to third parties, not used or
  transferred for purposes unrelated to the single purpose, not used for creditworthiness or lending.
- **Privacy policy URL:** `https://<your-domain>/privacy.html` (for example `https://killer.ai/privacy.html`, or
  `https://jimmy150324.github.io/Killer-AI/privacy.html`)

## Fees and review
A one-time US$5 developer registration fee. Review usually takes a few days.
