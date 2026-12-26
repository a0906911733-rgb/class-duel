# 待辦清單

Codex 和 Claude 共用。做完一步就打勾，並在底下寫一行：做了什麼、改了哪些檔案、怎麼測試。

## 第 0 步：準備

- [x] 把現在的遊戲原始碼放進這個專案（負責：你或 Codex）
- [x] 放上交接資料 `codex-handoff/`、`AGENTS.md`、這份待辦清單（Claude）

## 程式接入（Codex）

- [x] 1. 戰鬥演出：接 `codex-handoff/04-戰鬥演出/cd-fx.js`，出牌與怪物行動改播動畫
- [x] 2. 血條：換成玻璃藥水管血條與護甲盾牌（`05-血條與打擊特效`）
- [ ] 3. 戰鬥畫面版面：怪物在上、玩家在下、分色手牌、意圖標籤（參考 `06-參考示範/battle-v2-版面示範.html`）
- [ ] 4. 開場頁面：換成 `01-開場頁面/title.html`
- [ ] 5. 開場故事：第一次進遊戲播 `02-開場故事/intro.html`
- [ ] 6. 章節劇情：每章第 1 關前播 `CDStory`；已看過的章節記在存檔
- [ ] 7. 戰鬥手感：照 `docs/戰鬥手感規格.md` 做頓幀、節奏、數字、血條殘影、屬性質感、音效（在第 1 步合併後做）
  - [x] 7a（Claude）：頓幀、正弦衰減震動、數字彈跳與分級、多段遞增節奏與總傷害、連段升調音效、血條殘影與數字滾動、點畫面加速跳過、待機呼吸、長卡名不蓋圖、戰鬥文字英文化。改 `cd-fx.js` `battle-show.js` `battle.css` `sound.js` `audio.js` `fx.js`。測試：`python3 tests/battle-show.py results/battle` 通過。
  - [ ] 7b：七種屬性的命中質感、奧義黑邊與慢動作、狀態效果、勝利碎光、出牌飛行軌跡（規格第 3、5、9、11、2 節）

## 劇情（Claude）

- [x] 第一章、第二章劇本（`codex-handoff/03-章節劇情/chapters.js`）
- [ ] 第一卷第 3–10 章劇本
- [ ] 第二卷劇本

## 檢查（Claude）

- [ ] 每一步的 PR 檢查：沒有動到數值、規則、存檔；手機上能正常播放

## 紀錄

- Claude：放上交接資料，建立 `AGENTS.md` 與 `TODO.md`。
- Codex 第 0 步：匯入戰鬥演出接入前的 V3.4.1（來源 `a9ee3d1`），含 `index.html`、JS、CSS、212 張 WebP、遊戲資料與測試。執行 `python3 -m http.server 8765 --bind 127.0.0.1`，開啟 http://127.0.0.1:8765/ 測試載入及進入戰鬥。
- Codex 第 1 步：接入 `cd-fx.js` 和 `battle-show.js`，調整 `index.html`、`ui.js`、`adventure.js`、`moon-v3.js`、`fx.js`、`local-engine.js`、`rules.js`，更新 `tests/battle-show.py`、`tests/guide.py`。以 390×844 出牌，檢查連擊、護甲、魔物回合、連點鎖定及減少動態效果。執行 `python3 tests/battle-show.py results/battle` 可重測。
- Codex 第 2 步：在 `battle.js`、`battle-show.js`、`cd-layout.css`、`index.html` 接上玻璃藥水管與護甲盾牌，沿用受傷殘影。執行 `python3 tests/battle-show.py results/battle` 檢查扣血、補血、護甲與減少動態效果，390×844 截圖見 `docs/screenshots/`。

## 角色精簡（Claude）
- [x] 角色從 100 名精簡為 50 名：名單在 `v3-roster.js`（`window.V3_ACTIVE_HEROES`）。抽卡、角色列表、圖鑑、隨機對手、專武掉落都只用這 50 名；其餘角色資料保留，劇情與舊存檔照常運作，已擁有的退役角色仍顯示在角色列表。
- 保留：使用者未標記重畫的 15 名 ＋ 劇情會出場的 14 名 ＋ 依職業／屬性／稀有度平衡挑選的 21 名。
- 測試：`tests/entitlements.py`、`tests/quality.py` 的數量檢查改為依現役名單計算。

