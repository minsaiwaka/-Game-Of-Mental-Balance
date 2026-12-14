# 第三方元件與資料

Godot 4.6.3 stable 用作原生執行引擎。該版本執行庫的 MIT 聲明與第三方清單由引擎自帶的授權資訊匯出，保存在 `licenses/Godot-LICENSE.txt` 與 `licenses/Godot-THIRD-PARTY.json`。

字體沿用原項目：BestTen DOT／FLOP DESIGN、M+ Font Project，以及 Ark Pixel／TakWolf。原始 BestTen OTF 與作者聲明保留。`Pixel.otf` 是供原生渲染器使用的字體副本，移除空字形 cmap 對應並改用內部名稱 MBPixelRecast；顯示時停用會產生空白的連字，字形未重繪。Ark Pixel 的 WOFF2 轉為 TTF，仍依 SIL OFL 1.1 附帶完整聲明，見 `licenses/`。

姓名是虛構人物的明確對照表，日文多音人名採本作設定讀音。中國姓名採姓前名後的漢語拼音；日本姓名採護照常用的 Hepburn 字母形式；韓國姓名保留 Kim、Lee、Park 等慣用姓氏字母拼法，名字採一致的分音節羅馬化；俄語採一致的護照式拉丁轉寫。歐美姓名保留既有拉丁字母及重音符號。片假名是對應讀音的遊戲顯示形式。

- [中國人名漢語拼音字母拼寫規則 GB/T 28039—2011，教育部](https://www.moe.gov.cn/ewebeditor/uploadfile/2015/01/13/20150113091249368.pdf)
- [日本外務省：ヘボン式ローマ字綴方表](https://www.ezairyu.mofa.go.jp/passport/hebon.html)
- [韓國國立國語院：Romanization of Korean](https://www.korean.go.kr/front_eng/roman/roman_01.do)
- [ICAO Doc 9303 Part 3：姓名轉寫參考](https://www.icao.int/publications/documents/9303_p3_cons_en.pdf)

藥品、規格與一般科普沿用原項目的來源欄位，包括 WHO ATC/DDD、DailyMed、NIMH、NHS、SPS 等。逐項連結保存於 `data/knowledge-base.json` 及藥品資料；這些來源不為虛構病例或遊戲結局概率背書。

人物、包裝構圖、窗口、成就與結局圖由原項目的繪圖程式產生。原生版使用其圖像及光柵組件資料，音樂與聲效轉為本機音訊。本次整理沒有為整個項目另行指定開源授權；各第三方元件依各自條款使用。
