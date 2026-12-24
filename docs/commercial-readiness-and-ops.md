# 《職業對決 · Class Duel V3.0》商業化準備、平台相容與後續營運成本評估

> **版本狀態**：開發分支 `v3.0-dev`（純前端可執行版本；正式上線版未動）  
> **預設保護開關**：`ENABLE_ONLINE_PVP = false`、`ENABLE_REAL_PAYMENTS = false`、`ENABLE_PAID_GACHA = false`

---

## 一、六大目標平台相容性與上架準備

透過 `platform-sdk.js`（`PlatformSDK.PLATFORMS` / `PlatformSDK.PROFILES`）與 `v3-core.js` 統一管理存檔、生命週期、音效、廣告與支付限制：

| 平台 | 設定檔常數 | 存檔方式 | 廣告整合 | 支付與外連規範 | 目前狀態 |
|---|---|---|---|---|---|
| **獨立網頁版** | `PLATFORM_WEB` | `localStorage`（正式商業版可接雲端帳號） | 無／可選 | 正式金流需自建後端驗證（目前關閉） | 可直接靜態部署 |
| **itch.io** | `PLATFORM_WEB` | `localStorage` | 無 | 純前端 ZIP 上傳即可遊玩；不啟用第三方自動扣款 | 可直接上傳 ZIP 測試 |
| **CrazyGames** | `PLATFORM_CRAZYGAMES` | CrazyGames Data Module（上限 1 MB）＋ `localStorage` 備援 | CrazyGames SDK v3（插頁／獎勵廣告已轉接） | 禁止未授權外部金流與外連；須於上傳時取消註解 `index.html` 的 SDK 標籤 | 轉接層已備妥，待平台沙盒實測 |
| **Poki** | `PLATFORM_POKI` | `localStorage` | Poki SDK v2（`gameplayStart/Stop` 防呆已實作） | 禁止外部金流與外連；須於上傳時取消註解 Poki SDK 標籤 | 轉接層已備妥，待平台沙盒實測 |
| **Android** | `PLATFORM_MOBILE` | `localStorage`／原生儲存外掛 | 原生中介（需外部接入） | 須走 Google Play Billing 並搭配伺服器收據驗證 | 需 Capacitor/TWA 封裝與商店帳號 |
| **iOS** | `PLATFORM_MOBILE` | `localStorage`／原生儲存外掛 | 原生中介（需外部接入） | 須走 Apple StoreKit 2 並搭配伺服器收據驗證 | 需 Capacitor/Xcode 封裝與開發者帳號 |

---

## 二、正式商業化後端與防竄改支付架構規劃

目前版本 **絕未啟用真實扣款**，亦未依賴 `localStorage` 作為真實付費資產唯一來源。若未來您正式核准開啟商業化付費，建議採用以下架構：

1. **帳號與雲端存檔服務**：以 OAuth / Email / 平台帳號（Apple / Google / CrazyGames / Poki）核發短期 JWT，將免費貨幣與付費鑽石分表記錄於伺服器端不可變帳本（Immutable Ledger）。
2. **伺服器端訂單與收據驗證**：
   - 客端先向後端申請唯一 `orderId`（與目前 `v3-shop.js` 冪等設計一致）。
   - 支付完成後由平台 Webhook（Stripe / Google Play RTDN / Apple App Store Server Notifications v2）回呼後端，經簽章與收據驗證後才寫入帳本發放商品。
   - 以 `orderId` 作為資料庫唯一鍵（Unique Constraint）防止重複發放。
3. **退款、異常訂單與合規控管**：
   - 處理平台退款通知並自動記錄異常帳務與資產回收策略。
   - 依目標市場法規實作年齡確認、未成年人每月消費上限與家長控制鎖（目前前端模擬層已預留 UI 與邏輯）。
   - 付費隨機抽取（`ENABLE_PAID_GACHA`）在確認各地法規與平台政策前維持關閉。

---

## 三、預估後續營運成本（僅供決策參考，尚未產生任何費用）

### 方案 A：純前端單人版（獨立網頁 / itch.io / CrazyGames / Poki）
- **靜態託管 / CDN**（Cloudflare Pages / GitHub Pages / itch.io）：**US$0 ～ US$20 / 月**（視頻寬而定；若未來加入 11 章高清 MP4/WebM 影片，建議放 Cloudflare R2，儲存約 US$0.015/GB/月、零出口流量費）。
- **網域費用**：約 **US$10 ～ US$15 / 年**。
- **平台開發者帳號**：itch.io / CrazyGames / Poki **US$0**。
- **小計**：約 **US$1 ～ US$25 / 月**。

### 方案 B：跨平台商業化連線版（含雲端存檔、後端支付驗證、Android/iOS）
- **後端 API 與資料庫**（Supabase / Firebase / Neon + 無伺服器函式）：初期（< 5,000 MAU）約 **US$25 ～ US$100 / 月**；成長期（5 萬 MAU）約 **US$150 ～ US$500 / 月**。
- **影片與素材 CDN**（Cloudflare R2 + CDN）：約 **US$15 ～ US$60 / 月**。
- **商店開發者帳號**：Google Play **US$25（一次性）**；Apple Developer Program **US$99 / 年**。
- **支付與平台抽成**（有營收時才產生）：Web 金流（Stripe 等）約 **2.9% + US$0.30**；Google Play / App Store 小型開發者方案 **15%**（超過門檻為 30%）。
- **一次性外部美術／影音製作（可選）**：
  - 若使用第三方 AI 影片與配音服務製作 11 章 2～3 分鐘正式影片（約 22～33 分鐘總片長），預估工具訂閱／算力費約 **US$100 ～ US$400（一次性）**；若委外人工動畫與專業配音則依製作規格另計。

---

## 四、嚴格五級完成狀態清點

> 嚴格區分實際狀態，絕不將動態分鏡、佔位或模擬流程宣稱為外部已生成完成品。

### 1. 已完成並測試（Passed 20/20 自動化與三裝置視覺驗收）
- 正式版獨立備份（`/workspace/backups/moonlight-v2-pre-v3`，與正式版 diff = 0）與 `v3.0-dev` 分支。
- 舊版 `v2 → v3` 存檔無痛升級（保留星石、金幣、角色、通關進度，老玩家免重複看序章）。
- 五語系（繁中／簡中／英／日／韓）完整 `v3-i18n.js` 即時切換與持久化。
- 完整設定系統（分軌音量、靜音／背景靜音、畫質預設／30–60 FPS、粒子／陰影／特效／震動、省電、字幕大小、色弱輔助、減少動態、存檔匯出匯入與恢復預設）。
- 新版奇幻 RPG 主畫面（頂部資訊列、左右側 10 顆功能鈕、下方 7 顆導覽鈕、主角待機呼吸與點擊台詞互動）。
- 100 名原創角色完整資料表（R 30 / SR 30 / SSR 25 / UR 12 / LR 3；10 職業×10；10 屬性×10）、10 屬性剋制矩陣、4 人隊伍共鳴、7 項養成與全 100 名實戰接入。
- 100 把一對一角色專屬武器資料表、裝備／跨職共用、數值預覽、一鍵推薦、鎖定防誤拆、強化／突破／精煉／分解與實際影響戰鬥數值。
- 5 卡池召喚系統（常駐／限定／武器／新手／每日免費）、測試機率、10/50/100 硬保底、機率公開、抽卡紀錄、動畫與跳過、與背包 100% 一致性。
- 電影式劇情播放器（首次進入自動播序章、暫停／繼續／跳過／重播、字幕開關與大小、畫質切換、遵守自動播放限制、劇情回顧）及序章～第十章完整腳本、分鏡與 AI 影片提示詞。
- 商業化架構商城與模擬儲值系統（`v3-shop.js`：免費／付費貨幣分離、6 檔候選 USD 模擬儲值、月卡／通行證／新手禮包、角色造型／武器外觀／戰鬥特效／養成素材／頭像與個人資料背景即時裝備於主畫面、購買確認彈窗、訂單冪等防重複、交易紀錄與模擬退款、消費上限與家長控制鎖、零黑模式）。
- 效能與記憶體驗收（首次載入 `3.515 MB` < 10 MB、首屏可操作 `~0.85s` < 5s、立繪懶載入僅載 1 張主圖、36 次彈窗開關堆積增量 `0.28 MB`、0 Console 錯誤）。

### 2. 已完成但尚未測試
- CrazyGames SDK v3 與 Poki SDK v2 真實外部平台沙盒環境之廣告回呼實測（轉接層與防呆已完成，須於各平台開發者後台實際上傳測試）。

### 3. 部分完成
- **劇情動畫影片**：已完成可運作的電影式播放器、Canvas 動態分鏡引擎、11 章完整腳本／分鏡／AI 影片提示詞，並預留按需載入 MP4/WebM 影片 URL 接口；目前以原創動態分鏡播放作為暫時替代。
- **角色立繪美術**：35 名舊角色使用高畫質 WebP 全身立繪，其餘 65 名新增角色使用懶載入分層原創 SVG 立繪（LRU 快取），可依需求逐步替換為高畫質 WebP 插畫。

### 4. 尚未完成
- 正式後端伺服器（帳號系統、雲端存檔、真實收據驗證與防竄改資料庫帳本）。
- 正式付費金流串接（依要求維持 `ENABLE_REAL_PAYMENTS = false` 與 `ENABLE_PAID_GACHA = false`）。
- 線上即時 PvP 配對伺服器（依要求維持 `ENABLE_ONLINE_PVP = false`）。
- Android / iOS 原生商店封裝（Capacitor / APK / IPA）。

### 5. 需要外部資源
- 11 章 2～3 分鐘正式動畫影片檔（MP4 / WebM 多畫質）與多語言專業角色配音／配樂音檔（可直接使用 `docs/story-scripts-and-prompts.md` 中的提示詞與分鏡製作）。
- 65 名新增角色的高解析度手繪／AI 精修 WebP 立繪與 100 把武器精繪圖檔（如需取代目前的原創向量立繪）。
- 後端雲端主機帳號、金流商戶帳號、Google Play / Apple Developer 帳號與 CrazyGames / Poki 上架審核帳號。
