Moonlight (月光英雄錄) — CrazyGames / Poki Launch Package
=========================================================

Quick Setup for Publishing:
1. All assets and scripts use relative paths and run 100% client-side (no backend /action server, no cookies).
2. Online room-code PvP is hidden by default via ENABLE_ONLINE_PVP = false in local-engine.js.
3. Language auto-detects from navigator.language (English default for non-Chinese browsers; Traditional Chinese for zh*), and can be toggled in Settings.

Enabling Portal SDKs (1-line change in index.html <head>):
- For CrazyGames: uncomment
    <script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>
- For Poki: uncomment
    <script src="https://game-cdn.poki.com/scripts/v2/poki-sdk.js"></script>
- For local / standalone / itch.io testing: leave both commented out.
  Rewarded ad buttons automatically hide when no ad SDK is active or ads are disabled (Basic Launch / AdBlock).

Files included:
- index.html, manifest.json, privacy.html, terms.html
- platform-sdk.js, i18n.js, meta-data.js, local-engine.js
- rules.js, sound.js, audio.js, fx.js, battle.js, story.js, story-view.js, adventure.js, ui.js
- style.css, fx.css, v4.css, battle.css, story.css
- 9 WebP art sheets (arena, companions, crew, heroes, mobs, story-cast, story-forest, story-woods, wild)
