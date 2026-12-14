(function(root){
 'use strict';
 const text=(copy,locale)=>(copy?.[locale==='en'?1:locale==='ja'?2:0]||'');
 const places={
  reception:{
   name:['前台','Admissions','受付'],
   day:['前台把今日簽收單夾在電話底下。接線員問，你是哪一個窗口。','Today’s receipt sits beneath the telephone. The receptionist asks which window you work at.','今日の受領票が電話の下にある。受付係が、何番の窓口か尋ねる。'],
   night:['夜間只開一盞燈。電話轉給病區，原聯還留在前台。','One lamp is on. The ward answers the line at night. The original stays at Admissions.','夜は灯りが一つ。電話は病棟に転送され、原票は受付に残る。'],
   task:['替下一班核對聯絡號碼','Check contact numbers for the next shift','次の勤務向けに連絡先を照合'],
   result:['一個號碼換過了。你在舊號旁邊補上新號。','One number has changed. You write the new one beside it.','番号が一つ変わっていた。古い番号の隣に書き足す。'],
   delta:{h:0,p:.7,m:1}
  },
  canteen:{
   name:['咖啡廳','Cafeteria','喫茶室'],
   day:['紙杯擱在櫃檯一角。有人把糖包放在茶杯旁，沒拆。','Paper cups stand at the end of the counter. A sugar packet lies unopened beside a cup.','紙コップがカウンターの隅にある。カップの脇の砂糖は封を切っていない。'],
   night:['杯子收了一半。張強把最後一張椅子從桌底拉出來。','Half the cups have been put away. Zhang pulls the last chair out from under the table.','カップは半分片づいた。張強が机の下から最後の椅子を引く。'],
   task:['坐下喝一杯','Sit down with a cup','座って一杯飲む'],
   result:['你坐了一會兒。下一次鈴響是從別的窗口傳來的。','You sit for a while. The next bell comes from another window.','少し腰を下ろす。次のベルは別の窓口から鳴った。'],
   delta:{h:2.2,p:-3.1,m:0}
  },
  terrace:{
   name:['吸煙區','Smoking terrace','喫煙所'],
   day:['晾衣桿上還有水。你把門留了一條縫，免得鎖在外面。','Water still drips from the rail. You leave the door ajar so it won’t lock behind you.','手すりに水が残っている。締め出されないよう、扉を少し開けておく。'],
   night:['外面的風比走廊冷。長椅乾了一半。','It’s colder than the hall. Half the bench has dried.','廊下より風が冷たい。ベンチは半分だけ乾いている。'],
   task:['出去透氣','Get some air','外の空気を吸う'],
   result:['你站到手不再抖，才推門回去。','You wait until your hands stop shaking before going back in.','手の震えが止まってから、扉を押して戻る。'],
   delta:{h:.6,p:-4.3,m:0}
  },
  records:{
   name:['檔案室','Records room','記録室'],
   day:['外送副聯放在上層，窗口原聯收在下面。整理員把抽屜拉開給你看。','Dispatch copies go in the upper drawer. Window originals go below. The clerk shows you.','発送控えは上段、窓口の原票は下段。記録係が引き出しを開けて見せる。'],
   night:['檔案室還能查號。要調原聯，就得把名字留在借閱簿上。','The index is still open. To take out an original, leave your name in the ledger.','番号はまだ調べられる。原票を出すなら閲覧簿に名前を書く。'],
   task:['按收件號整理留底','File originals by receipt number','受領番号で原票を整理'],
   result:['你把重號的兩份分開收。後來的人可以各自查到。','You put the two slips with the same number in separate files. Both can be found.','同じ番号の二枚を別々にしまう。後からどちらも探せる。'],
   delta:{h:-.1,p:1.2,m:1.4}
  },
  ward:{
   name:['病區通道','Ward passage','病棟通路'],
   day:['護理站把沒送達的封袋留在推車上。車輪卡在門檻。','Undelivered envelopes are on the ward cart. One wheel is caught in the threshold.','届いていない封筒が病棟の台車にある。車輪が敷居に引っかかった。'],
   night:['交班時只剩護理站有人。值班護士把電話按成保留，過來接你手上的袋子。','Only the ward desk is staffed now. The nurse puts a call on hold and comes for the bag in your hand.','引き継ぎの時分、看護詰所にだけ人がいる。看護師は通話を保留にして袋を受け取りに来る。'],
   task:['跟護理站核對待辦','Confirm pending items with the ward','病棟と未処理分を確認'],
   result:['護士把待辦念了一遍。你抄走其中一項，另一項由她接手。','The nurse reads out two items. You take one down and she takes the other.','看護師が二件読み上げる。一件はあなたが控え、もう一件は彼女が引き継ぐ。'],
   delta:{h:.6,p:-.8,m:.7}
  }
 };
 const scenes=[
  {id:'receipt',chapter:0,place:'reception',ref:'worker',
   heading:['第一份回執','The first receipt','最初の受領票'],
   line:['一名夜班工人來前台找窗口原聯。他領了藥，還等著單位批換班。前台手裡多出一張明早寄給人事的副聯。','A night worker asks Admissions for the window receipt. He collected his medicine and is waiting for a shift change. There’s an extra copy due to go to Personnel tomorrow.','夜勤の患者が窓口の原票を求めた。薬は受け取った。勤務交替の返事はまだだ。受付には、明朝職場に送る控えがもう一枚ある。'],
   original:['本人領藥。換班申請待批。','Collected in person. Shift change pending.','本人受領。勤務交替は申請中。'],
   copy:['本人同意按原班復工。送交人事。','Agreed to return on the original rota. Send to Personnel.','元の勤務で復職に同意。職場へ送付。'],
   options:[
    ['fixed',['更正為領藥，保留換班申請','Correct the receipt. Leave the shift request pending','受領に訂正し、勤務申請を残す']],
    ['sent',['照復工副聯寄出','Send the return-to-work copy','復職の控えを送付']],
    ['held',['扣住副聯，等本人核對','Hold the copy for personal confirmation','本人確認まで保留']]
   ],
   next:{fixed:['前台補寄了更正，換班申請明早還能送出去。','Admissions sent the correction. The shift request can still go in tomorrow.','受付が訂正を送った。勤務交替届は明朝提出できる。'],sent:['人事照副聯排了原班。那位工人回來問，誰替他答應的。','Personnel kept the original rota. The worker asks who agreed for him.','職場は元の勤務を組んだ。患者が、誰が同意したのかと聞きに来た。'],held:['副聯還在抽屜，人事沒有收到。不過本人還在等換班。','The copy never reached Personnel. The worker is still waiting for a shift change.','控えは職場に届いていない。本人は勤務交替を待っている。']}
  },
  {id:'correction',chapter:5,place:'canteen',ref:'worker',
   heading:['更正寄給誰','Who gets the correction','訂正の宛先'],
   line:['咖啡廳快收攤時，張強把人事退件推到你面前。上面說要看院方的更正，他們才能重排那兩個夜班。','As the cafeteria closes, Zhang puts a return from Personnel in front of you. They need a correction from the hospital before they can change those two night shifts.','閉店前、張強が職場からの返送票を置いた。二つの夜勤を組み直すには病院の訂正票が要る。'],
   original:['上一份外送副聯的收件人：單位人事。','Recipient of the previous copy: Personnel.','前回の控えの宛先は職場の人事。'],
   copy:['更正件草稿：只存院內。','Draft correction: hospital filing only.','訂正案は院内保管のみ。'],
   options:[
    ['fixed',['送更正給人事，留副本給本人','Notify Personnel. Keep a copy for the patient','人事へ訂正を送り、本人の控えを残す']],
    ['sent',['把更正件留在院內','File the correction internally','訂正票を院内に保管']],
    ['held',['暫留，先查原寄件地址','Hold it and verify the original address','元の宛先が分かるまで保留']]
   ],
   next:{fixed:['人事收到了更正，答應把下一張班表重新核過。','Personnel has the correction and agrees to check the next rota.','人事に訂正が届き、次の勤務表を確認することになった。'],sent:['院內有一份更正。人事手上仍然是原來那一份。','The hospital has a correction. Personnel still has the old copy.','院内には訂正がある。人事の手元には古い票が残った。'],held:['張強把地址抄在封面上。這一班還沒寄出去。','Zhang writes the address on the cover. It hasn’t gone out this shift.','張強が封筒に宛先を書いた。この勤務中には出なかった。']}
  },
  {id:'return',chapter:10,place:'terrace',ref:'worker',
   heading:['把原件給他','A copy he can take','本人に渡す控え'],
   line:['那位工人下班後又來了一趟。他說已經換不到昨天的班了，只想自己帶一張單去人事說清楚。','The worker comes back after his shift. It’s too late to change yesterday. He wants a slip he can take to Personnel himself.','患者が仕事を終えてまた来た。昨日の勤務はもう替えられない。人事へ自分で説明するための一枚が欲しいと言う。'],
   original:['本人領取：可當面交本人。','Personal copy: hand to the patient.','本人控え。対面で渡せる。'],
   copy:['病區副聯：附有其他會診資料。','Ward copy: contains other consultation material.','病棟用控え。他の診察資料を含む。'],
   options:[
    ['fixed',['把本人那份交給他','Hand him his copy','本人用の控えを渡す']],
    ['sent',['兩份都留給人事','Leave both copies for Personnel','二枚とも人事に回す']],
    ['held',['先查掛號，再約領取','Verify registration and arrange collection','受付を確認し、受領を予約']]
   ],
   next:{fixed:['他把回執折進外套。剩下的話，他想自己去說。','He folds the receipt into his coat. He’ll explain the rest himself.','控えを折って上着に入れた。あとは自分で話すと言う。'],sent:['他在前台等了一會兒，手上仍沒有回執。','He waits at Admissions a while. He still has no receipt.','受付で少し待った。控えはまだ手元にない。'],held:['前台替他留了領取時間。這次寫的是他的電話。','Admissions books collection with his own phone number.','受付が受領の時間を取った。今度は本人の電話番号を書いた。']}
  },
  {id:'master',chapter:16,place:'records',ref:'printer',
   heading:['改過的印版','The revised form','改版された用紙'],
   line:['印刷廠送來兩版校樣。整理員拆下夾子，讓你拿原聯去對。院方簽過字，兩張紙的印章位置才挪到了一起。','The print shop sends both proofs. Records unclips them so you can compare the original. The hospital signed off on aligning the stamp boxes.','印刷所から二版の校正刷りが届いた。記録係が留め具を外す。印の欄を重ねる変更には病院の承認があった。'],
   original:['舊版：窗口收件、本人同意，分欄簽字。','Old form: receipt and personal consent have separate signature boxes.','旧版は窓口受領と本人同意の署名欄が別々。'],
   copy:['新版：兩欄重疊，一次蓋章會過到副聯。','New form: the boxes overlap. One stamp marks the dispatch copy.','新版は二つの欄が重なり、一つの印が控えにも移る。'],
   options:[
    ['fixed',['兩版分開留底，補註差異','Keep both versions and record the difference','両版を別に保存し、相違を記す']],
    ['sent',['按新版覆蓋舊件','Replace the old file with the new version','旧票を新版に差し替える']],
    ['held',['把新版扣下，等簽名的人來','Hold the revision for the person who signed it','承認者が来るまで新版を保留']]
   ],
   next:{fixed:['整理員把舊的簽名留下，另開了更正附頁。','Records leaves the old signature in place and opens a correction page.','記録係は旧版の署名を残し、訂正の添付票を作った。'],sent:['檔案裡只剩新版。要證明兩欄曾經分開，得另找校樣。','Only the new version remains in the file. Proving the boxes were separate will take another proof.','記録には新版だけ残った。二欄が別だった証拠は別の校正刷りを探す必要がある。'],held:['新版沒有入庫。簽名的人答覆，會在最後一班見你。','The new form stays out of the file. The signer says he’ll see you on the last shift.','新版は保管に入らなかった。署名者は最終勤務に会うと返事をした。']}
  },
  {id:'appointment',chapter:22,place:'ward',ref:'caregiver',
   heading:['改約單還在車上','The request on the ward cart','台車に残った予約票'],
   line:['一名患者請過白天面談，晚間得在家照顧父親。護士攤開兩張紙。她弟弟已經接到一通代領電話，還不知道是怎麼回事。','A patient requested a daytime appointment so she could stay with her father at night. The nurse lays out both forms. Her brother has already had a call about collecting for her. He doesn’t know why.','夜は父を介護する患者が昼の診察を頼んだ。看護師が票を二枚並べる。弟には代理受領の電話が来たが、なぜか分かっていない。'],
   original:['改約日間，流轉通知只打給本人。','Arrange daytime. Contact the patient directly.','昼に変更。連絡は本人のみに。'],
   copy:['照原時段，通知家屬代領。','Keep the original appointment. Notify family about proxy collection.','元の時間を維持。家族に代理受領を通知。'],
   options:[
    ['fixed',['撤回代領通知，請本人改約','Recall proxy notice and contact the patient','代理通知を取り消し、本人に改約を確認']],
    ['sent',['沿用代領名單','Use the proxy list','代理受領名簿を使う']],
    ['held',['先攔下通知，請前台核實','Hold the notice for Admissions to verify','通知を止め、受付に確認を頼む']]
   ],
   next:{fixed:['護士取消了代領。患者接了電話，自己定了下一次時間。','The nurse cancels proxy collection. The patient answers and picks her next appointment.','看護師が代理受領を取り消した。本人が電話に出て次の時間を決めた。'],sent:['她弟弟到了病區。護士要了原單，才知道她沒請他過來。','Her brother arrives at the ward. The nurse asks for the original and finds she never sent him.','弟が病棟に来た。看護師が原票を見て、本人の依頼ではなかったと知った。'],held:['前台把兩個電話分開記。她自己那一欄還沒有人接。','Admissions enters the numbers separately. Nobody answers hers yet.','受付は二つの番号を分けて記録した。本人の電話はまだつながらない。']}
  },
  {id:'summons',chapter:26,place:'ward',ref:null,
   heading:['你的會診聯','Your consultation form','あなたの受診票'],
   line:['張強在病區等你。院方叫你帶走會診聯，同行的還有你二十七班的簽收表。他問，兩樣東西要不要裝在同一袋。','Zhang waits at the ward. The hospital asks you to take the consultation slip along with twenty-seven shifts of signatures. He asks if they should go in one envelope.','張強が病棟で待っている。二十七勤務の受領表を受診票と一緒に持っていくよう言われた。同じ封筒に入れるか、と聞く。'],
   original:['經手人簽收：確認文件到過窗口。','Handler’s signature: confirms the papers reached the window.','担当者の受領印。書類が窓口に届いたことを確認。'],
   copy:['院方彙整：將窗口簽收列入本人陳述。','Hospital summary: the window signature is entered as a personal statement.','院内集計では窓口の受領を本人の申告として記載。'],
   options:[
    ['fixed',['分袋，把原聯帶進診室','Separate the files. Take the original to consultation','別封にして原票を診察室へ持っていく']],
    ['sent',['按彙整聯裝袋','Pack them with the supplied summary','集計票どおりに封入']],
    ['held',['留在病區，自己進診室','Leave the papers at the ward and go in','書類を病棟に預けて診察室へ行く']]
   ],
   next:{fixed:['你把自己的簽收和自己的話分開了。張強替你鬆開袋口。','You separate what you signed for from what you said. Zhang loosens the envelope flap.','受領の記録と自分の話を分けた。張強が封筒の口を緩めた。'],sent:['會診聯和簽收表收在一個袋子裡。袋上只寫你的名字。','The forms go in one envelope. Only your name is on it.','受診票と受領表を一つの封筒へ。名前はあなたのものだけだ。'],held:['張強把文件收在病區。你走到診室時，手上沒有表。','Zhang keeps the papers on the ward. You reach the consultation room empty-handed.','張強が書類を病棟に預かった。あなたは手ぶらで診察室へ向かった。']}
  }
 ];
 const words={
  round:['交班前','Before handover','引き継ぎ前'],
  arrival:['首次報到','First check-in','初回受付'],
  sign:['簽到，領取窗口鑰匙','Sign in and take the window key','記帳して窓口の鍵を受け取る'],
  checkIn:['櫃檯後的人把鑰匙放到簽到簿上。「七號還沒開。先寫名字，待會兒張強帶你過去。」','The receptionist sets a key on the ledger. “Window 07 is still closed. Sign here and Zhang will show you the way.”','受付係が帳簿に鍵を置く。「七番はまだ開いていません。ここに名前を。張強が案内します」'],
  checked:['你領了鑰匙。張強在窗口等你。','You have the key. Zhang is waiting at the window.','鍵を受け取った。張強が窓口で待っている。'],
  toWork:['去七號窗口','Go to Window 07','七番窓口へ'],
  depart:['確認交班','Hand over the shift','引き継ぐ'],
  leave:['返回標題','Main menu','タイトルへ'],
  original:['原聯','Original','原票'],
  outbound:['外送副聯','Dispatch copy','送付控え'],
  remaining:['本班可處理','Actions left','残りの処理'],
  exhausted:['下一班的人已經來了。','The next shift has arrived.','次の当番が来た。'],
  awaiting:['還有一份待交接的單據','One item is waiting for handover','引き継ぐ書類が一件ある'],
  h:['幸福感','Wellbeing','幸福感'],
  p:['壓力','Pressure','負荷'],
  m:['道德值','Conscience','良心'],
  account:['本班處置','Shift decision','今回の処置']
 };
 const black=[
  ['張強取下七號窗口的牌。','Zhang takes down the Window 07 sign.','張強が七番窓口の札を外した。'],
  ['護理站告訴你，會診室往右。','The ward nurse tells you to turn right for the consultation room.','看護師が診察室は右だと教えた。'],
  ['這一張掛號單，寫的是你的名字。','This appointment slip has your name on it.','今回の受付票には、あなたの名前がある。']
 ];
 const doctor=['「同意欄是我批准加的。人事收到後照它排班，護理站也照它通知家屬。窗口的簽收本來確認的只有一件事，那張紙收到了。」王文傑把你的表轉過來。「這一欄我可以更正。你來這裡想說什麼，我另外記。」','“I approved that consent field. Personnel used it for the rota. Wards used it to call families. A window stamp only confirmed receipt.” Wang turns your form around. “I can correct that field. What you came to say goes on a separate line.”','「同意欄を承認したのは私です。職場は勤務を組み、病棟は家族に通知した。窓口の印が確認したのは受領だけです」王が用紙をこちらへ向ける。「この欄は訂正します。今日の話は別の欄に書きます」'];
 const api={places,scenes,words,text,black,doctor};root.HospitalStory=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
