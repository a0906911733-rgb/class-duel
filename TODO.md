# 待辦清單

Codex 和 Claude 共用。做完一步就打勾，並在底下寫一行：做了什麼、改了哪些檔案、怎麼測試。

## 第 0 步：準備

- [x] 把現在的遊戲原始碼放進這個專案（負責：你或 Codex）
- [x] 放上交接資料 `codex-handoff/`、`AGENTS.md`、這份待辦清單（Claude）

## 程式接入（Codex）

- [x] 1. 戰鬥演出：接 `codex-handoff/04-戰鬥演出/cd-fx.js`，出牌與怪物行動改播動畫
- [ ] 2. 血條：換成玻璃藥水管血條與護甲盾牌（`05-血條與打擊特效`）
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

## 角色精簡（Claude）
- [x] 角色從 100 名精簡為 50 名：名單在 `v3-roster.js`（`window.V3_ACTIVE_HEROES`）。抽卡、角色列表、圖鑑、隨機對手、專武掉落都只用這 50 名；其餘角色資料保留，劇情與舊存檔照常運作，已擁有的退役角色仍顯示在角色列表。
- 保留：使用者未標記重畫的 15 名 ＋ 劇情會出場的 14 名 ＋ 依職業／屬性／稀有度平衡挑選的 21 名。
- 測試：`tests/entitlements.py`、`tests/quality.py` 的數量檢查改為依現役名單計算。


## 策略玩法與賭注對決（Claude）
- [x] `tactics.js`：月相、元素反應（5 組）、10 個職業機制、戰鬥內升級／覺醒、熟練度、詛咒與淨化、20 件月之遺物、關卡難度調整。規則改這裡。
- [x] `tactics-ui.js`：月相與相剋列、印記提示、職業資源、卡牌標示、規則說明。
- [x] `local-engine.js` 的 WAGER DUEL 區塊＋`wager.js`：月光賭桌單機版。每個動作後存檔，中途關掉可接著打。
- [x] 修正：關卡裡的「削弱」原本沒有效果，現在會真的降低敵人預告的傷害。
- 尚未做：線上版（需要伺服器）、復賽、5% 月稅。
- 測試：`python3 tests/tactics.py`（預告傷害＝實際傷害、賭注結算）。

## 角色重畫（Claude）
- [x] 使用者重畫的 35 位角色全部換上（`full-N.webp`、`bust-N.webp`、`hd/bust-N.webp`），置中數值在 `v3-art-center.js`。

## 第一章與首戰（Codex）
- [x] 1-1 至 1-5 中英戰前、戰後對話串聯救人、失憶與凍原追查（story.js）。保留五枚月核，動畫回顧中的其他劇本標為平行故事。
- [x] 教學由同行英雄接入戰前劇情，未解鎖的動畫關聯戰鬥改開地圖（v3-story-player.js、v3-i18n.js）。調整單人對戰與首關提示（adventure.js、cd-layout.css、moonlight.css、index.html）。
- 測試方式為 python3 tests/guide.py results/guide（先建立 results 目錄，可用 CHROMIUM 指定瀏覽器），確認三種視窗、教學出牌與獎勵。舊存檔已讀內容可從關卡回顧重看。

## 五章調查筆記與月之記憶（Codex）
- [x] 延續第一章，補上 2-1 至 5-5 中英文戰前與戰後故事、五段首領記憶與半血台詞。沿用五枚月核的戰役設定，100 章細綱未接入。檔案為 story.js、story-view.js、story.css、regions.webp、traveler.webp。
- [x] 從動畫回顧及地圖進入調查筆記。使用原有通關紀錄，加入結伴劇情、污染與淨化光效。檔案為 adventure.js、v3-story-player.js、index.html。
- 檢查方式為 python3 tests/memories.py results/memories 及 python3 tests/guide.py results/guide，可用 CHROMIUM 指定瀏覽器。另用 tests/battle-show.py 對照第一章分支。筆記測試使用模擬通關資料。

## 合併兩個版本（Claude，老闆 2026-12-29 核准）
- [x] C00：以試玩版 24dff0b 為底合入 main ebb9662。衝突處理：adventure.js 兩邊都留；cd-layout.css 兩邊都留；index.html 載入兩邊檔案；story-view.js 用 main 的月之記憶加試玩版影片；tests/guide.py 先打第一場。
- [x] C03：橫向戰鬥（battle-fit.css 最後兩段）。
- 測試：tests/ 內 memories、guide、tour、steady、tactics、quality、entitlements、regression、battle-show、save-guard 全數通過；兩個舊版本的存檔載入後，星石、金幣、英雄、等級、武器、遺物、進度相同。
- 備份標籤：backup-main-before-merge、backup-test-before-merge。
- [x] C01：下架 4 款武器外觀與 4 款戰鬥特效，買過的由信箱退款一次（付費鑽石換成星石）；角色造型分頁改名「主畫面光暈」（v3-shop.js、v3-home.js、v3-i18n.js、tour.js）。
- [x] C02：第一場勝利後先免費召喚，再到下一關；抽到的英雄自動成為主角（adventure.js、ui.js）。測試：`python3 tests/first-hero.py <瀏覽器路徑>`。
- 下一步：Codex 試玩並回報意見（只寫文件）。
- [x] 已移除（2026-12-30）：v3-home.js 最後的測試禮物連結（?gift=moon5000）。
- [x] 已移除（2026-12-30）預覽連結：?film=1 到 6（cine-player.js 最後一段）。
