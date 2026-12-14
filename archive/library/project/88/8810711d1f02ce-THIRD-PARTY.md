# 第三方元件與資料來源

## 字體

| 字體 | 作者／來源 | 本項目使用方式 |
| --- | --- | --- |
| BestTen DOT、BestTen CRT | FLOP DESIGN，基於M+相關字形；[作者發布頁](https://flopdesign.booth.pm/items/2747965) | 原樣附帶OTF，DOT作主要像素字體 |
| Ark Pixel | TakWolf；[官方倉庫](https://github.com/TakWolf/ark-pixel-font) | 原樣附帶woff2，作中文等缺字補充 |

FLOP DESIGN的發布說明允許商用與非商用數位內容使用及程式嵌入；BestTen與其M+衍生關係的來源見上方作者頁，原檔版權欄記錄於[BestTen聲明](licenses/BestTen-NOTICE.txt)。不能將Ark Pixel的OFL文件誤當成其他字體的授權文件。

Ark Pixel字體依SIL Open Font License 1.1發布，完整原文保留於[ArkPixel-OFL.txt](licenses/ArkPixel-OFL.txt)，以及原資產目錄中的OFL.txt。

## 桌面與打包工具

- [Electron](https://github.com/electron/electron)：桌面宿主；其LICENSE及Chromium第三方授權隨EXE內部執行庫附帶。
- [@electron/asar](https://github.com/electron/asar)：本機應用封裝工具。
- [electron-winstaller](https://github.com/electron/windows-installer)：本項目使用其隨附的rcedit設定Windows圖示及版本資訊。
- [NSIS](https://nsis.sourceforge.io/License)：生成便攜啟動器；工具本體不放入Git倉庫。
- [Pillow](https://python-pillow.github.io/)：可選的包裝圖重繪工具，正式運行不依賴Python。

## 科普資料

藥物基本類別及標籤參考WHO ATC/DDD、NIMH、NHS、SPS、DailyMed，以及對應中成藥的公開製劑資料。逐項來源保存於data及dist中的科普資料檔案，遊戲資料室也提供主動查閱入口。

這些來源支持藥品識別與一般科普，不為虛構病例、七日結局或遊戲概率背書。

## 本項目素材

窗口場景、人物模組、員工肖像、包裝構圖、成就圖示及音樂／環境聲由本項目程式繪製或合成。醫院、患者姓名、病例、對話與回訪故事為虛構。公開截圖取自本項目的測試畫面。

本次整理沒有為整個項目添加新的統一開源許可，第三方元件按各自條款使用。

## 0.13 補字與啟動字標

Fusion Pixel 12px Monospaced zh-Hant，TakWolf等作者，版本2026.10.16，依SIL OFL 1.1。原字體未修改；完整授權及各上游聲明見 `dist/assets/font-licenses/fusion-pixel/`。[官方倉庫](https://github.com/TakWolf/fusion-pixel-font)。

啟動鳥形字標來自創作者指定的既有Passeriformes圖稿，僅在SVG視口中取右側圖案，未以生成圖重新繪製。其權利不由其他字體的OFL許可涵蓋。

50種獨立注意事項的三語文字與逐項來源見 `data/medicine-notes.json`；液體規格與成分共用條目時不重複計入藥物種類。
