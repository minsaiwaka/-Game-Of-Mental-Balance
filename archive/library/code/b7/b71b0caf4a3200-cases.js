window.CASES = [
  {
    "id": "C001",
    "name": "林予",
    "age": 28,
    "gender": "女",
    "visit": "復診",
    "diagnosis": "抑鬱障礙 · 醫師已制定治療計劃",
    "allergy": "未報告藥物過敏",
    "extra": "復診記錄已附",
    "story": "她把折了兩次的單子展開，又仔細壓平。",
    "quote": "醫生說，拿著這張單子來這裡。",
    "rx": [
      {
        "inn": "sertraline",
        "qty": 1
      }
    ],
    "note": "按已確認的教學藥品單調配。",
    "issue": null,
    "learning": "藥物名稱相近，也可能屬於不同藥物。發藥要核對活性成分和單據，不能只認包裝。",
    "reply": "我叫林予，今天是來復診的。上次的藥盒我也帶來了。",
    "thanks": "謝謝。外面雨好像小了一點。"
  },
  {
    "id": "C002",
    "name": "周行",
    "age": 34,
    "gender": "男",
    "visit": "復診",
    "diagnosis": "焦慮相關障礙 · 已有治療計劃",
    "allergy": "艾司西酞普蘭：既往皮疹，已記錄",
    "extra": "過敏記錄已確認",
    "story": "他指了指檔案上的一行字：“這件事我之前提過。”",
    "quote": "上次吃藥起過疹子，檔案裡應該有寫。",
    "rx": [
      {
        "inn": "escitalopram",
        "qty": 1
      }
    ],
    "note": "會診單與檔案需同時核對。",
    "issue": "allergy",
    "learning": "已記錄的藥物過敏與調配單沖突時，應聯系處方醫師復核。不要自行換成另一種藥。",
    "reply": "對，就是檔案裡記的那一種藥。我想再讓醫生確認一下。",
    "thanks": "還好你多看了一眼。"
  },
  {
    "id": "C003",
    "name": "許寧",
    "age": 42,
    "gender": "女",
    "visit": "復診",
    "diagnosis": "雙相障礙 · 鋰鹽治療隨訪",
    "allergy": "未報告藥物過敏",
    "extra": "監測回執：缺失（本關要求附件）",
    "story": "她從包裡翻出幾張車票，卻沒有找到報告。",
    "quote": "那張抽血的回執，我可能落在家裡了。",
    "rx": [
      {
        "inn": "lithium",
        "qty": 1
      }
    ],
    "note": "本單需附已核對的監測回執。",
    "issue": "monitor",
    "learning": "鋰鹽治療需要定期監測，血藥濃度、腎功能和甲狀腺功能等應由醫療團隊按計劃評估。本關要求的監測附件缺失，需聯系醫師。",
    "source": "https://www.nhs.uk/medicines/lithium/about-lithium/",
    "reply": "最近做過檢查，但我不知道醫院系統裡是否已經收到了結果。",
    "thanks": "我去補好資料，再回來。"
  },
  {
    "id": "C004",
    "name": "陳沐",
    "age": 25,
    "gender": "男",
    "visit": "復診",
    "diagnosis": "精神分裂癥 · 穩定期隨訪",
    "allergy": "未報告藥物過敏",
    "extra": "復診資料已核對",
    "story": "他戴著耳機，音樂停在一首沒放完的歌。",
    "quote": "我想快點拿好藥，末班車快到了。",
    "rx": [
      {
        "inn": "aripiprazole",
        "qty": 2
      }
    ],
    "note": "請核對包裝數量。",
    "issue": null,
    "learning": "精神健康治療可以幫助人們回到日常生活。診斷名稱不能代替對一個人的了解。",
    "reply": "名字和就診號都對，單上寫的是兩盒。",
    "thanks": "趕得上，謝謝你。"
  },
  {
    "id": "C005",
    "name": "顧澄",
    "age": 31,
    "gender": "女",
    "visit": "復診",
    "diagnosis": "睡眠障礙 · 專科隨訪",
    "allergy": "未報告藥物過敏",
    "extra": "身份資料已核對",
    "story": "單據的最后一欄空著，只剩一條淡灰色橫線。",
    "quote": "打印機卡了一下，不知道有沒有打全。",
    "rx": [
      {
        "inn": "zolpidem",
        "qty": 1
      }
    ],
    "note": "醫師簽名欄為空。",
    "issue": "signature",
    "learning": "單據需要完整、可核驗。缺少必要簽名時先聯系開單醫師，不能用自己的判斷補齊授權。",
    "reply": "我也沒看到簽名，可能需要回診室確認。",
    "thanks": "我回去補一下。"
  },
  {
    "id": "C006",
    "name": "宋遙",
    "age": 39,
    "gender": "男",
    "visit": "復診",
    "diagnosis": "抑鬱障礙 · 隨訪",
    "allergy": "未報告藥物過敏",
    "extra": "復診記錄已附",
    "story": "他的外套肩頭濕了一片，單據被夾在書裡。",
    "quote": "這張單子放了幾天，今天才有空來。",
    "rx": [
      {
        "inn": "duloxetine",
        "qty": 1
      }
    ],
    "note": "本單有效期已過，請重新會診。",
    "issue": "expired",
    "learning": "有效期是本遊戲單據規則的一部分。過期單據應走重新核驗流程，不能默默修改日期。",
    "reply": "是上一次門診的單，我沒有再找醫生核驗。",
    "thanks": "知道了，我先去掛號處問問。"
  },
  {
    "id": "C007",
    "name": "梁安",
    "age": 46,
    "gender": "女",
    "visit": "復診",
    "diagnosis": "精神分裂癥 · 專科隨訪",
    "allergy": "未報告藥物過敏",
    "extra": "血液監測回執已核對",
    "story": "她把資料按日期排好，最上面是一張檢驗回執。",
    "quote": "這次檢查的報告，都放在裡面了。",
    "rx": [
      {
        "inn": "clozapine",
        "qty": 1
      }
    ],
    "note": "本單要求的監測附件齊全。",
    "issue": null,
    "learning": "氯氮平需要專門的安全監測。遊戲只演示核對附件，不展示檢測閾值或現實處方方案。",
    "source": "https://sps.nhs.uk/articles/clinical-considerations-for-patients-prescribed-clozapine/",
    "reply": "最近的回執在第一頁，醫生已經看過。",
    "thanks": "那我下次按預約時間再來。"
  },
  {
    "id": "C008",
    "name": "陸遠",
    "age": 23,
    "gender": "男",
    "visit": "復診",
    "diagnosis": "焦慮相關障礙 · 已有治療計劃",
    "allergy": "未報告藥物過敏",
    "extra": "檔案姓名：陸遠；單據姓名：陸原",
    "rxName": "陸原",
    "story": "兩張單子疊在一起，名字只差一個字。",
    "quote": "前臺說名字可能錄錯了。",
    "rx": [
      {
        "inn": "buspirone",
        "qty": 1
      }
    ],
    "note": "調配單姓名：陸原。請與檔案核對。",
    "issue": "identity",
    "learning": "名字相似也要核對身份。發現身份不一致，應讓醫院更正並重新核驗，不能只憑外觀或口頭印象發藥。",
    "reply": "我是陸遠，遠方的遠。單子上的字和我證件不一樣。",
    "thanks": "謝謝，我先去更正。"
  },
  {
    "id": "C009",
    "name": "方覺",
    "age": 36,
    "gender": "男",
    "visit": "復診",
    "diagnosis": "抑鬱障礙 · 隨訪",
    "allergy": "未報告藥物過敏",
    "extra": "復診資料已附",
    "story": "他拿著一本借來的小說，書簽停在第一頁。",
    "quote": "今天終于把預約的事辦完了。",
    "rx": [
      {
        "inn": "mirtazapine",
        "qty": 1
      }
    ],
    "note": "僅核對本張已確認的調配單。",
    "issue": null,
    "learning": "精神科治療通常需要隨訪。是否繼續、調整或停止治療，應與醫療專業人員討論。",
    "reply": "名字、藥名和盒數都已經跟醫生確認過了。",
    "thanks": "我去外面等車了。"
  },
  {
    "id": "C010",
    "name": "何秋",
    "age": 51,
    "gender": "女",
    "visit": "復診",
    "diagnosis": "雙相障礙 · 隨訪",
    "allergy": "未報告藥物過敏",
    "extra": "復診資料已附",
    "story": "她將傘放在門外，怕雨水滴到臺面上。",
    "quote": "清單上有兩種，麻煩都核對一下。",
    "rx": [
      {
        "inn": "lamotrigine",
        "qty": 1
      },
      {
        "inn": "quetiapine",
        "qty": 1
      }
    ],
    "note": "本關為已確認的教學組合，非治療建議。",
    "issue": null,
    "learning": "一張單據可能包含多種藥物。調配完成后應逐行復核，避免漏取、錯取或多取。",
    "reply": "我想確認兩種藥都拿到了。",
    "thanks": "資料我收好了，謝謝。"
  },
  {
    "id": "C011",
    "name": "謝聞",
    "age": 27,
    "gender": "男",
    "visit": "復診",
    "diagnosis": "強迫相關障礙 · 已有治療計劃",
    "allergy": "未報告藥物過敏",
    "extra": "復診資料已附",
    "story": "他反復看著掛號條，又把它收進口袋。",
    "quote": "我已經核對過名字了，還是想再確認一次。",
    "rx": [
      {
        "inn": "fluvoxamine",
        "qty": 2
      }
    ],
    "note": "請按單核對盒數。",
    "issue": null,
    "learning": "清楚、尊重地解釋核對結果，有助于減少不確定感。不要取笑患者反復確認的行為。",
    "reply": "謝謝你愿意讓我再看一遍。",
    "thanks": "嗯，這次我記住了。"
  },
  {
    "id": "C012",
    "name": "溫嵐",
    "age": 44,
    "gender": "女",
    "visit": "復診",
    "diagnosis": "精神分裂癥 · 專科隨訪",
    "allergy": "未報告藥物過敏",
    "extra": "血液監測回執：缺失（本關要求附件）",
    "story": "資料袋裡的回執欄沒有放任何東西。",
    "quote": "這張單子還需要附檢查報告嗎？",
    "rx": [
      {
        "inn": "clozapine",
        "qty": 1
      }
    ],
    "note": "本單需附已核對的血液監測回執。",
    "issue": "monitor",
    "learning": "氯氮平相關監測應遵循醫療團隊流程。缺失本單要求的安全資料時，先聯系醫師，不能把“以前拿過”當成核對完成。",
    "source": "https://sps.nhs.uk/articles/clinical-considerations-for-patients-prescribed-clozapine/",
    "reply": "今天沒帶回執，也還沒請醫生確認系統裡的結果。",
    "thanks": "好的，我先回診室問。"
  },
  {
    "id": "C013",
    "name": "白榆",
    "age": 29,
    "gender": "女",
    "visit": "復診",
    "diagnosis": "抑鬱障礙 · 隨訪",
    "allergy": "未報告藥物過敏",
    "extra": "復診記錄已附",
    "story": "她把工作證翻過去，靠在單據旁邊。",
    "quote": "今天下班晚，幸好還有夜間窗口。",
    "rx": [
      {
        "inn": "venlafaxine",
        "qty": 1
      }
    ],
    "note": "按已確認的藥品單調配。",
    "issue": null,
    "learning": "藥物按通用名核對。不同品牌或外包裝並不等于不同活性成分，也不能只根據顏色認藥。",
    "reply": "是單子上這一種。要是盒子換了，我想再看一下藥名。",
    "thanks": "辛苦你了，晚安。"
  },
  {
    "id": "C014",
    "name": "趙啟",
    "age": 33,
    "gender": "男",
    "visit": "復診",
    "diagnosis": "焦慮相關障礙 · 隨訪",
    "allergy": "帕羅西汀：既往過敏，檔案已標記",
    "extra": "過敏記錄已確認",
    "story": "他在單據上貼了一張小紙條，寫著“請核對”。",
    "quote": "我擔心以前過敏的事沒同步過去。",
    "rx": [
      {
        "inn": "paroxetine",
        "qty": 1
      }
    ],
    "note": "請核對過敏記錄。",
    "issue": "allergy",
    "learning": "檔案與會診單信息不一致時，玩家的職責是發現並交回專業團隊處理，不是自行挑選替代藥。",
    "reply": "檔案記錄的是帕羅西汀，單子上好像也是。",
    "thanks": "謝謝，你幫我問清楚再說。"
  },
  {
    "id": "C015",
    "name": "杜青",
    "age": 56,
    "gender": "女",
    "visit": "復診",
    "diagnosis": "精神病性障礙 · 專科隨訪",
    "allergy": "未報告藥物過敏",
    "extra": "隨訪資料已附",
    "story": "她從布包中拿出一個整齊的文件夾。",
    "quote": "這個月的復診記錄在第一頁。",
    "rx": [
      {
        "inn": "risperidone",
        "qty": 1
      }
    ],
    "note": "身份與調配單已登記。",
    "issue": null,
    "learning": "平等、清楚的溝通和保護隱私，也是藥房窗口工作的一部分。",
    "reply": "用藥的問題我會再和醫生商量，今天先按確認過的單子拿。",
    "thanks": "資料別忘了還給我。"
  },
  {
    "id": "C016",
    "name": "喬森",
    "age": 40,
    "gender": "男",
    "visit": "復診",
    "diagnosis": "抑鬱障礙 · 隨訪",
    "allergy": "未報告藥物過敏",
    "extra": "包裝數量未填寫",
    "story": "單據右側只有一道空白，沒有數字。",
    "quote": "這裡是不是漏寫了？",
    "rx": [
      {
        "inn": "bupropion",
        "qty": 1,
        "unclear": true
      }
    ],
    "note": "包裝數量欄空白。不要猜測。",
    "issue": "unclear",
    "learning": "信息不清時應核實原單。不能憑經驗、以往記錄或患者印象補寫缺失數量。",
    "reply": "醫生還沒確認數量，我也不確定。",
    "thanks": "我去補全再回來。"
  },
  {
    "id": "C017",
    "name": "夏晴",
    "age": 26,
    "gender": "女",
    "visit": "復診",
    "diagnosis": "抑鬱障礙 · 隨訪",
    "allergy": "未報告藥物過敏",
    "extra": "復診資料齊全",
    "story": "她將耳機線繞好，放到外套口袋裡。",
    "quote": "我現在會把復診時間記在日歷裡。",
    "rx": [
      {
        "inn": "fluoxetine",
        "qty": 1
      }
    ],
    "note": "按單核對。",
    "issue": null,
    "learning": "精神健康問題並不能靠意志力簡單克服。規律隨訪與可獲得的支持都很重要。",
    "reply": "名字和單據都對，我帶齊了。",
    "thanks": "謝謝，希望你今晚也順利。"
  },
  {
    "id": "C018",
    "name": "程望",
    "age": 48,
    "gender": "男",
    "visit": "復診",
    "diagnosis": "精神分裂癥 · 隨訪",
    "allergy": "未報告藥物過敏",
    "extra": "復診資料已附",
    "story": "門口的風把單據吹起了一角。",
    "quote": "這張單還有效嗎？",
    "rx": [
      {
        "inn": "olanzapine",
        "qty": 1
      }
    ],
    "note": "本單有效期已過，請重新會診。",
    "issue": "expired",
    "learning": "核對有效期和簽名是單據流程的一部分。不要因為藥名熟悉就跳過流程。",
    "reply": "日期是上次復診那天，沒有重新開過。",
    "thanks": "我先去補辦。"
  },
  {
    "id": "C019",
    "name": "沈葦",
    "age": 30,
    "gender": "女",
    "visit": "復診",
    "diagnosis": "焦慮相關障礙 · 隨訪",
    "allergy": "未報告藥物過敏",
    "extra": "復診資料已附",
    "story": "她看了一眼走廊盡頭，那裡有人在等她。",
    "quote": "家人在外面等我，我想自己來拿藥。",
    "rx": [
      {
        "inn": "escitalopram",
        "qty": 1
      }
    ],
    "note": "按已確認的教學藥品單調配。",
    "issue": null,
    "learning": "藥物可用於不同的精神健康問題。僅從藥名不能推斷一個人的診斷，更不應據此貼標簽。",
    "reply": "需要確認的信息我可以自己回答。",
    "thanks": "謝謝你直接跟我說。"
  },
  {
    "id": "C020",
    "name": "葉川",
    "age": 37,
    "gender": "男",
    "visit": "復診",
    "diagnosis": "雙相障礙 · 隨訪",
    "allergy": "未報告藥物過敏",
    "extra": "所需隨訪附件已核對",
    "story": "他將資料遞進來，指尖帶著一點雨水。",
    "quote": "已經在門診核驗過附件了。",
    "rx": [
      {
        "inn": "lithium",
        "qty": 1
      }
    ],
    "note": "本關要求的監測資料完整。",
    "issue": null,
    "learning": "核對完成不等于可以自行調整治療。鋰鹽等需要監測的藥物應按醫療團隊計劃隨訪。",
    "source": "https://www.nhs.uk/medicines/lithium/about-lithium/",
    "reply": "回執和簽名都放在資料裡了。",
    "thanks": "下次預約我也記好了。"
  },
  {
    "id": "C021",
    "name": "邱意",
    "age": 35,
    "gender": "女",
    "visit": "復診",
    "diagnosis": "抑鬱障礙 · 隨訪",
    "allergy": "未報告藥物過敏",
    "extra": "復診資料已附",
    "story": "她把一疊單據按順序整理好，少了一張簽名頁。",
    "quote": "是不是還差最后一頁？",
    "rx": [
      {
        "inn": "vortioxetine",
        "qty": 1
      }
    ],
    "note": "醫師簽名欄為空。",
    "issue": "signature",
    "learning": "熟悉的患者也需要完整核驗。規則應一致地執行，而不是憑主觀印象省略步驟。",
    "reply": "我回去確認一下簽名。",
    "thanks": "謝謝提醒。"
  },
  {
    "id": "C022",
    "name": "孟巖",
    "age": 41,
    "gender": "男",
    "visit": "復診",
    "diagnosis": "精神病性障礙 · 隨訪",
    "allergy": "未報告藥物過敏",
    "extra": "身份與隨訪資料已核對",
    "story": "走廊裡的燈閃了一下，他低頭看著鞋尖。",
    "quote": "我還是想把藥名再看清楚。",
    "rx": [
      {
        "inn": "amisulpride",
        "qty": 1
      }
    ],
    "note": "請核對藥名與包裝數量。",
    "issue": null,
    "learning": "解釋藥名、確認單據和鼓勵患者提出問題，能讓窗口溝通更清楚。現實用藥疑問應由藥師或醫師解答。",
    "reply": "是單據上的名字，我看清了。",
    "thanks": "好了，謝謝你。"
  },
  {
    "id": "C023",
    "name": "江眠",
    "age": 32,
    "gender": "女",
    "visit": "復診",
    "diagnosis": "睡眠障礙 · 專科隨訪",
    "allergy": "未報告藥物過敏",
    "extra": "復診資料已附",
    "story": "她用手機拍下預約卡，屏幕很快熄滅。",
    "quote": "我記下了下次回來的時間。",
    "rx": [
      {
        "inn": "eszopiclone",
        "qty": 1
      }
    ],
    "note": "已確認的教學調配單。",
    "issue": null,
    "learning": "鎮靜催眠相關藥物有各自的風險與限制。不要將遊戲中的盒數視為現實劑量或療程。",
    "reply": "有關后續安排，醫生已經跟我解釋過了。",
    "thanks": "謝謝，晚安。"
  },
  {
    "id": "C024",
    "name": "韓舟",
    "age": 45,
    "gender": "男",
    "visit": "復診",
    "diagnosis": "精神分裂癥 · 隨訪",
    "allergy": "未報告藥物過敏",
    "extra": "檔案姓名：韓舟；單據姓名：韓洲",
    "rxName": "韓洲",
    "story": "他把證件放在窗口邊，等你核對。",
    "quote": "我的名字是小舟的舟。",
    "rx": [
      {
        "inn": "paliperidone",
        "qty": 1
      }
    ],
    "note": "調配單姓名：韓洲。請與檔案核對。",
    "issue": "identity",
    "learning": "相似姓名是核對時需要注意的情形。發現不一致，應先完成醫院更正流程。",
    "reply": "證件和檔案都是舟，單據寫錯了。",
    "thanks": "我去更正，很快回來。"
  },
  {
    "id": "C025",
    "name": "待生成",
    "age": 29,
    "gender": "女",
    "visit": "複診",
    "diagnosis": "醫師已確認的調配單 · 劑型核對教學",
    "allergy": "未報告藥物過敏",
    "extra": "成品包裝資料已附；臨床方案待專業審校",
    "story": "單據和藥品清單被整齊放在透明資料袋中。",
    "quote": "請幫我再核對一下劑型和標籤。",
    "rx": [
      {
        "inn": "risperidone",
        "key": "risperidone@n05ax08-oral-solution",
        "qty": 1
      }
    ],
    "note": "指定包裝：利培酮口服液。僅按單核對，不做劑型替換。",
    "issue": null,
    "learning": "同一成分可以有不同劑型。口服液濃度與片劑規格的標示方式不同，不得只看藥名就忽略劑型。",
    "reply": "藥品形式在清單裡，請按醫師已核對的單據處理。",
    "thanks": "謝謝，我把資料一起收好。"
  },
  {
    "id": "C026",
    "name": "待生成",
    "age": 32,
    "gender": "男",
    "visit": "複診",
    "diagnosis": "醫師已確認的調配單 · 劑型核對教學",
    "allergy": "未報告藥物過敏",
    "extra": "成品包裝資料已附；臨床方案待專業審校",
    "story": "單據和藥品清單被整齊放在透明資料袋中。",
    "quote": "請幫我再核對一下劑型和標籤。",
    "rx": [
      {
        "inn": "sertraline",
        "key": "sertraline@n06ab06-oral-concentrate",
        "qty": 1,
        "unclear": true
      }
    ],
    "note": "包裝數量欄不清，請聯絡開單方。",
    "issue": "unclear",
    "learning": "這份藥品是需按原標籤處理的口服濃縮液，不能當普通口服液直接飲用。本關只演示封裝藥品核對，不操作稀釋與給藥。",
    "reply": "藥品形式在清單裡，請按醫師已核對的單據處理。",
    "thanks": "謝謝，我把資料一起收好。"
  },
  {
    "id": "C027",
    "name": "待生成",
    "age": 35,
    "gender": "女",
    "visit": "複診",
    "diagnosis": "醫師已確認的調配單 · 劑型核對教學",
    "allergy": "未報告藥物過敏",
    "extra": "成品包裝資料已附；臨床方案待專業審校",
    "story": "單據和藥品清單被整齊放在透明資料袋中。",
    "quote": "請幫我再核對一下劑型和標籤。",
    "rx": [
      {
        "inn": "valproic acid",
        "key": "valproic acid@n03ag01-oral-solution",
        "qty": 1
      }
    ],
    "note": "指定包裝：丙戊酸口服液（鈉鹽形式）。僅按單核對，不做劑型替換。",
    "issue": null,
    "learning": "標籤的250 mg / 5 mL是按丙戊酸計的濃度；不能當成鈉鹽質量，也不代表患者每次服用5 mL。",
    "reply": "藥品形式在清單裡，請按醫師已核對的單據處理。",
    "thanks": "謝謝，我把資料一起收好。"
  },
  {
    "id": "C028",
    "name": "待生成",
    "age": 38,
    "gender": "男",
    "visit": "複診",
    "diagnosis": "醫師已確認的調配單 · 劑型核對教學",
    "allergy": "未報告藥物過敏",
    "extra": "成品包裝資料已附；臨床方案待專業審校",
    "story": "單據和藥品清單被整齊放在透明資料袋中。",
    "quote": "請幫我再核對一下劑型和標籤。",
    "rx": [
      {
        "inn": "tcm-anshen-bunao",
        "key": "tcm-anshen-bunao@tcm-anshen-bunao",
        "qty": 1
      }
    ],
    "note": "指定包裝：安神補腦液。僅按單核對，不做劑型替換。",
    "issue": null,
    "learning": "中成藥也有明確的成分、標籤和注意事項。本關只核對已確認的成品藥單，不把廠家功能描述當作個體療效保證。",
    "reply": "藥品形式在清單裡，請按醫師已核對的單據處理。",
    "thanks": "謝謝，我把資料一起收好。"
  },
  {
    "id": "C029",
    "name": "待生成",
    "age": 41,
    "gender": "女",
    "visit": "複診",
    "diagnosis": "醫師已確認的調配單 · 劑型核對教學",
    "allergy": "未報告藥物過敏",
    "extra": "成品包裝資料已附；臨床方案待專業審校",
    "story": "單據和藥品清單被整齊放在透明資料袋中。",
    "quote": "請幫我再核對一下劑型和標籤。",
    "rx": [
      {
        "inn": "tcm-wuling",
        "key": "tcm-wuling@tcm-wuling",
        "qty": 1
      }
    ],
    "note": "指定包裝：烏靈膠囊。僅按單核對，不做劑型替換。",
    "issue": null,
    "learning": "烏靈膠囊來源標示為烏靈菌粉製劑。每粒裝0.33 g是製劑裝量，不等於某一個單一活性化合物的含量。",
    "reply": "藥品形式在清單裡，請按醫師已核對的單據處理。",
    "thanks": "謝謝，我把資料一起收好。"
  },
  {
    "id": "C030",
    "name": "待生成",
    "age": 44,
    "gender": "男",
    "visit": "複診",
    "diagnosis": "醫師已確認的調配單 · 劑型核對教學",
    "allergy": "未報告藥物過敏",
    "extra": "成品包裝資料已附；臨床方案待專業審校",
    "story": "單據和藥品清單被整齊放在透明資料袋中。",
    "quote": "請幫我再核對一下劑型和標籤。",
    "rx": [
      {
        "inn": "tcm-shugan-jieyu",
        "key": "tcm-shugan-jieyu@tcm-shugan-jieyu",
        "qty": 1
      }
    ],
    "note": "醫師簽名欄空白。",
    "issue": "signature",
    "learning": "中成藥不能簡單等同於沒有風險。缺少醫師簽名的單據，仍按本遊戲流程退回核驗。",
    "reply": "藥品形式在清單裡，請按醫師已核對的單據處理。",
    "thanks": "謝謝，我把資料一起收好。"
  },
  {
    "id": "C031",
    "name": "待生成",
    "age": 47,
    "gender": "女",
    "visit": "複診",
    "diagnosis": "醫師已確認的調配單 · 劑型核對教學",
    "allergy": "未報告藥物過敏",
    "extra": "成品包裝資料已附；臨床方案待專業審校",
    "story": "單據和藥品清單被整齊放在透明資料袋中。",
    "quote": "請幫我再核對一下劑型和標籤。",
    "rx": [
      {
        "inn": "tcm-tianmeng",
        "key": "tcm-tianmeng@tcm-tianmeng",
        "qty": 1
      }
    ],
    "note": "指定包裝：甜夢口服液。僅按單核對，不做劑型替換。",
    "issue": null,
    "learning": "每支10 mL表示成品裝量，不是自動生成的服用量。中成藥的配方與規格必須按具體產品說明書核對。",
    "reply": "藥品形式在清單裡，請按醫師已核對的單據處理。",
    "thanks": "謝謝，我把資料一起收好。"
  },
  {
    "id": "C032",
    "name": "待生成",
    "age": 50,
    "gender": "男",
    "visit": "複診",
    "diagnosis": "醫師已確認的調配單 · 劑型核對教學",
    "allergy": "未報告藥物過敏",
    "extra": "成品包裝資料已附；臨床方案待專業審校",
    "story": "單據和藥品清單被整齊放在透明資料袋中。",
    "quote": "請幫我再核對一下劑型和標籤。",
    "rx": [
      {
        "inn": "risperidone",
        "key": "risperidone@n05ax08-oral-solution",
        "qty": 1
      }
    ],
    "note": "指定包裝：利培酮口服液。僅按單核對，不做劑型替換。",
    "issue": null,
    "learning": "片劑和口服液即使成分相同，也不是本關可以互相替代的包裝。必須核對調配單上的劑型與規格。",
    "reply": "藥品形式在清單裡，請按醫師已核對的單據處理。",
    "thanks": "謝謝，我把資料一起收好。"
  }
];
