# 股癌筆記

[網站](https://ge1123.github.io/goodaye/) · [EP717](https://ge1123.github.io/goodaye/#/202611/717)

非官方節目摘要。使用 Node.js 24，執行 npm ci 和 npm run dev。執行 npm run build 產生 dist。GitHub Pages 的 Source 設為 GitHub Actions，推送 main 即會部署。

新增集數請複製 content/202611/ep717.md 到對應年月，更新檔名、日期、集數、標題、摘要與內文。重新啟動開發伺服器或重新建置以更新索引。

## 逐字稿節錄及字卡

在文章 YAML 的 clips 清單填入 time（引號包住的分秒）及 quote（原文）。建置時依分秒排序。importance 可用 core、normal、secondary。若要標示詞彙，mark 填原文中完全相同的字串，keys 第一個鍵對應該詞，後續鍵為相關詞。terms 可限制本集字典範圍，預設使用全部。

在同筆資料填入 meaning 即會顯示預設收合的段落解說。title、flow、question 分別是解說標題、因果及觀察問題。detail 從 1 開始，對應「逐字稿節錄」下的三級標題，0 代表沒有附加案例。保留「提及的產業與標的」及「專有名詞索引」章名以顯示共用字卡。

點綠色時間標籤可分別展開或收合多段解說，灰色時間沒有解說。點畫線文字或詞卡可查閱相關詞並返回，Esc、點背景或關閉鈕退出。手機也能從頂部握把向下滑。
