# 股癌筆記

[網站](https://ge1123.github.io/goodaye/) · [EP717](https://ge1123.github.io/goodaye/#/202611/717)

[v1.0.0](https://github.com/ge1123/goodaye/releases/tag/v1.0.0) · [維護規範](AGENTS.md) · [版本紀錄](CHANGELOG.md)

非官方逐字稿閱讀工具。使用 Node.js 24，執行 npm ci 和 npm run dev。執行 npm run build 產生 dist。GitHub Pages 的 Source 設為 GitHub Actions，推送 main 即會部署。

## 閱讀

按章節跳轉。點左側綠點或細線查看整組解說，時間標籤只用來定位。點畫線詞彙可查字卡、返回上一張或跳到本集其他出現位置。手機從抽屜上方下滑或按關閉鍵退出。

## 新增集數

將 content/202611/ep717 的三份檔案複製至對應年月，調整集數及內容。

- .md 保存文章與 YAML 欄位。完整逐字稿下的三級標題依序編為從 1 起的案例，透過 detail 引用。
- .transcript.json 每段用 time 和 text，章節起點附上 chapter 陣列，依序填原章節時間、名稱。
- .explanations.json 每組用 start 及 end 指定首尾段落時間，notes 放解說陣列。detail 為 0 代表無案例。keys 引用 content/cards.json 的鍵。無解說則用空陣列。
- 執行 npm run build 或重新啟動 npm run dev 更新索引。推送 main 後自動部署。

## 來源與發布

逐字稿核對網址為 `https://gooaye-notes.com/ep/{episode}?tab=tx`。例如 [EP722](https://gooaye-notes.com/ep/722?tab=tx)。完整公開文字依 [AGENTS.md](AGENTS.md) 第 05 節處理。範例連結不代表本站已收錄該集。

一般內容更新只部署網站。正式版本遵循維護規範第 16 節，使用精確的發布提交訊息。確認 Pages 部署、標籤與 Release 指向同一個提交。
