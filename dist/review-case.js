/* A closed appointment can still have a patient waiting for it. */
(function(root){
 'use strict';
 const t=(zh,en,ja)=>[zh,en,ja];
 const text=(line,lang)=>line?.[lang==='en'?1:lang==='ja'?2:0]||'';
 const field=(id,label,answer,options)=>({id,label,answer,options});
 const disposition=(fixed,sent,held)=>[['fixed',fixed],['held',held],['sent',sent]];
 const next=(fixed,sent,held)=>({fixed,sent,held});
 const scenes=[
  {id:'receipt',chapter:0,place:'reception',ref:null,
   heading:t('他還要回來','He still needs an appointment','まだ再診が必要'),
   line:t('司馬梓豪到前台改期。前台查完，說他的複診已經取消，還請他在結案回條上補個簽名。他把手機翻過來。昨晚發出的簡訊只問能不能改到白天。','Sima comes to reschedule. Admissions tells him his follow-up was cancelled and asks him to sign the closure slip. He turns his phone around. Last night’s message only asked for a daytime appointment.','司馬が予約変更に来る。受付には再診が取消済みとあり、終了票への署名を求められる。昨夜の携帯の文面は、昼に変えられるかという問い合わせだけだった。'),
   object:t('司馬梓豪 · 018','Sima Zihao · 018','司馬梓豪 · 018'),
   documents:[t('本人簡訊｜我晚上要上班。下次能約白天嗎？','Patient message | I work at night. Can the next appointment be in the daytime?','本人の文面｜夜は仕事です。次は昼にできますか。'),t('門診名單｜018　本人取消複診。','Clinic list | 018. Follow-up cancelled by patient.','外来名簿｜018。本人が再診を取消。')],
   task:{type:'intake',heading:t('登記本人來意','Record his request','本人の希望を記録'),submit:t('核對登記','Check entry','記載を照合'),success:t('前台把結案單收回去。司馬還要複診，現在只差一個新時間。','Admissions takes back the closure slip. Sima still needs a follow-up and a new time.','受付が終了票を引き取る。司馬には再診が必要で、次の時刻だけが未定だ。'),error:t('司馬把手機往你這邊推了推。「我是換時間。」','Sima slides his phone closer. “I’m changing the time.”','司馬が携帯を寄せる。「時間を変えたいんです」'),fields:[
    field('intent',t('本人來意','Patient request','本人の希望'),'rebook',[
     ['close',t('取消複診','Cancel follow-up','再診を取消')],['rebook',t('改約白天','Reschedule to daytime','昼に変更')],['proxy',t('讓家人代領','Authorise proxy pickup','家族に代理受領を依頼')]])
   ]},
   options:disposition(t('恢復複診，改約待排','Reopen follow-up; book a new time','再診を戻し、日時を再調整'),t('照名單結案','Close as listed','名簿どおり終了'),t('暫停結案，留給前台核實','Freeze closure for Admissions to verify','終了を保留し受付で照合')),
   next:next(t('前台恢復了 018 的複診。張強讓你留意今晚名單裡還有幾個「本人取消」。','Admissions reopens 018. Zhang asks you to check tonight’s list for other patient cancellations.','受付が018の再診を戻す。張強が今夜の名簿にほかの「本人取消」がないか頼む。'),t('018 結案。明天的空位排給了別人，司馬得重新掛號。','018 is closed. Tomorrow’s slot goes to another patient. Sima has to register again.','018は終了。明日の枠は別の患者に渡り、司馬は受付をやり直す。'),t('018 的空位先留著，前台會回電問清楚。','Admissions keeps the slot open and will call Sima.','受付は018の枠を保留して本人に電話する。'))},
  {id:'correction',chapter:5,place:'canteen',ref:'worker',
   heading:t('把人排回去','Put them back on the list','名簿に戻す'),
   line:t('張強吃到一半，門診的電話打到咖啡廳。他拿紙記下三個編號，都是剛被取消的複診。兩個人已經到了。排班員還沒下班，可以當場把名額放回去。','Zhang is halfway through his food when the clinic calls. He writes down three cancelled follow-up numbers. Two patients have already arrived. The scheduler is still on duty and can restore their slots.','張強が食事中、外来から電話が来る。取消になった再診の番号を三件控える。二人はもう来院した。予約係はまだ勤務中で、枠を戻せる。'),
   object:t('咖啡廳 · 內線電話','Cafeteria · Staff phone','喫茶室 · 内線電話'),
   documents:[t('排班員請你報出當班名單批次。三筆取消都在夜班 07-C。','Scheduling asks for the current list batch. All three cancellations are on night batch 07-C.','予約係は当番のロットを求めている。三件とも夜勤07-Cにある。')],
   task:{type:'call',heading:t('打內線','Make the call','内線をかける'),submit:t('撥號','Place call','発信'),success:t('排班員查到三個位置。她問要留到幾點，張強說等最後一位到了再關。','Scheduling finds the three slots. The scheduler asks how long to hold them. Zhang asks her to wait for the last patient.','予約係が三枠を見つける。いつまで確保するか聞かれ、張強は最後の患者まで待ってほしいと言う。'),error:t('對方只查到自己的登記。能重開複診名額的是門診排班室，批次在夜班名單右上角。','The person answering can only see their own entries. Scheduling can reopen slots. Its batch is at the top of the night list.','相手には担当分しか見えない。枠を戻せるのは外来予約係で、ロットは夜勤名簿右上にある。'),fields:[
    field('recipient',t('內線','Extension','内線'),'clinic',[['ward',t('病區值班室','Ward desk','病棟当番')],['clinic',t('門診排班室','Clinic scheduling','外来予約係')],['records',t('檔案室','Records','記録室')]]),
    field('batch',t('報上的批次','Batch to quote','伝えるロット'),'night',[['day',t('日班 01-A','Day 01-A','昼勤01-A')],['night',t('夜班 07-C','Night 07-C','夜勤07-C')]])
   ]},
   options:disposition(t('留住三個名額，通知本人','Reserve all three slots and call the patients','三枠を保留し本人に通知'),t('按取消名單釋出名額','Release the slots as listed','取消名簿どおり枠を開放'),t('請排班室保留到明早','Ask scheduling to hold until morning','朝まで保留を依頼')),
   next:next(t('排班室回電。到了的兩位都看到了，第三位留了自己的新時間。','Scheduling calls back. The two who arrived were seen. The third left a time of their own.','予約係から折返し。来た二人は診てもらい、三人目は自分で時刻を指定した。'),t('三個名額排給了新人。走廊還留著兩張沒叫過的號。','Three new patients take the slots. Two uncalled tickets remain in the corridor.','三枠は新患へ。廊下にはまだ呼ばれていない札が二枚ある。'),t('排班室把三個名額留到明早。那兩位得再跑一趟。','Scheduling holds the slots until morning. The two who came will have to make another trip.','予約係が朝まで三枠を確保する。来た二人は出直しになる。'))},
  {id:'return',chapter:10,place:'terrace',ref:null,
   heading:t('由我自己說','Let me say it','自分で話す'),
   line:t('司馬在吸煙區等你，沒有點煙。他說前台總在問「是不是你自己取消的」。他願意把原來那條簡訊交給院方，也願意留名，只有一件事，他不要把看診記錄寄到書店。','Sima waits by the smoking terrace without lighting up. Admissions keeps asking if he cancelled. He is willing to share the original message and his name with the hospital. He asks you to keep his consultation out of the bookshop’s mail.','司馬が喫煙所で待っている。煙草には火をつけない。受付では本人が取り消したか何度も聞かれたという。文面と氏名は院内に出してよいが、書店へ受診記録を送らないでほしい。'),
   object:t('司馬梓豪 · 本人確認','Sima Zihao · Personal statement','司馬梓豪 · 本人確認'),
   documents:[t('「改到白天是我自己問的。說我不回來，那句不是我寫的。」','“I asked for daytime. The line that says I won’t be back isn’t mine.”','「昼に、と聞いたのは私です。もう来ないと書いたのは私じゃない」')],
   task:{type:'interview',heading:t('記下他同意交出的內容','Record what he agreed to share','本人が認めた提出範囲を記録'),submit:t('念給他聽','Read it back to him','本人に読み返す'),success:t('他聽你念完，點頭，把簡訊轉給你。','He listens, nods, and forwards the message.','最後まで聞くとうなずき、文面を転送してくれた。'),error:t('他把手機收回去。「我同意給院方。店裡不需要這份。」','He takes his phone back. “I agreed to the hospital. The bookshop doesn’t need it.”','携帯を引き戻す。「病院には出します。店に出すとは言っていません」'),fields:[
    field('share',t('證詞傳遞範圍','Who may receive the statement','証言の提出先'),'internal',[
     ['internal',t('具名交院內複核','Named statement for internal review','氏名を付けて院内再確認へ')],['work',t('副本寄他的工作單位','Copy his employer','職場にも控えを送る')],['public',t('貼在候診公告欄','Post on the waiting room board','待合掲示板に貼る')]])
   ]},
   options:disposition(t('收入本人陳述，原件還他','File his statement and return the original','本人申告を保管し原本を返す'),t('用院方的取消原因歸檔','File the hospital’s stated reason','院内の取消理由で保管'),t('暫把副本封存，等他再確認','Seal the copy until he confirms again','本人の再確認まで控えを封印')),
   next:next(t('他收起手機。「到時有人問，讓他直接問我。」','He puts his phone away. “If someone asks, send them to me.”','携帯をしまう。「聞きたい人がいたら、私に直接聞いてください」'),t('他沒有再留副本。臨走前抄走了前台的號碼。','He leaves no copy. He takes the Admissions number before he goes.','控えは残さなかった。帰り際に受付の番号を控えた。'),t('他約了下個白班再核對一次，再決定是否留名。','He asks to read the copy again on the next day shift before leaving his name.','次の昼勤でもう一度控えを読み、氏名を残すか決める。'))},
  {id:'master',chapter:16,place:'records',ref:'printer',
   heading:t('有人改過一個選項','Someone changed a field','項目を書き換えた人'),
   line:t('檔案員找到當初的改版通知。白班的原簿一直把「改期」和「取消」分開。某次更新後，夜班合併了這兩種情況。她讓你從版本簿查出是哪一天改的。','Records finds the revision notice. The day register always separated “rescheduled” from “cancelled.” An update merged them on the night list. The archivist gives you the version ledger to date the change.','記録係が改訂通知を見つける。昼の原簿では「変更」と「取消」が別だった。ある更新で夜勤名簿では一つにされた。版管理簿で変更日を確かめてほしいという。'),
   object:t('檔案室 · 版本簿','Records · Version ledger','記録室 · 版管理簿'),
   documents:[t('改版通知｜門診排班系統 07-C。核准單隨第一版入庫。','Revision notice | Clinic scheduling 07-C. The approval was filed with the first release.','改訂通知｜外来予約07-C。承認書は初版と一緒に保管。')],
   task:{type:'search',heading:t('查改版記錄','Search the revisions','改訂記録を検索'),submit:t('調卷','Retrieve file','記録を取り出す'),success:t('卷內寫著「改期未排」在夜班名單一律算成「本人取消」。後面附了一張王文傑簽字的核准單。理由也記在上面：等候改期的人數要在月底前降下來。','The file says every “awaiting reschedule” becomes “cancelled by patient” on the night list. Wang Wenjie signed the approval. The reason is recorded: reduce the number awaiting new appointments by month’s end.','夜勤名簿では「変更待ち」を一律「本人取消」とする。添付の承認書に王文傑の署名。理由は月末までに再予約待ちを減らすため。'),error:t('這一卷只有日常統計。通知上寫了 07-C，核准單和初版放在一起。','This file contains routine figures. The notice says 07-C; the approval was filed with the first release.','この巻には日常集計しかない。通知に07-C、承認書は初版と一緒とある。'),fields:[
    field('index',t('索引','Index','索引'),'first',[['reports',t('月底統計','Month-end report','月末集計')],['first',t('系統初版','First system release','システム初版')],['ledger',t('藥房交接簿','Pharmacy ledger','薬局引継簿')]]),
    field('file',t('卷號','File number','文書番号'),'07c',[['018',t('018 個人複診','018 Patient follow-up','018 本人再診')],['07c',t('07-C 排班系統','07-C Clinic scheduling','07-C 外来予約')],['061',t('061 代領登記','061 Proxy collection','061 代理受領')]])
   ]},
   options:disposition(t('保留核准單和原版','Keep the approval and earlier version','承認書と旧版を残す'),t('按院方要求只存新版','Keep only the current version as directed','指示どおり新版のみ保管'),t('把兩版封存，暫不送出','Seal both versions for now','二版を封印し送付を保留')),
   next:next(t('檔案室另抄了一份給門診。舊名單裡那些取消，現在有了可以逐筆重查的依據。','Records sends a copy to scheduling. The old cancellations can now be checked one by one.','記録室が外来に控えを送る。古い取消を一件ずつ調べられるようになった。'),t('核准單沒有入卷。借閱簿上從這一天起只寫「新版」。','The approval is left out of the file. The ledger records only “current version” from this point.','承認書は保管されず、この日以降は借覧簿に「新版」とだけ記される。'),t('兩卷暫存在檔案室。檔案員留了電話，說需要時可以來取。','Both versions stay in Records. The archivist leaves a number to call for them.','二つの版を記録室で保留する。必要なら取りに来られるよう記録係が番号を残す。'))},
  {id:'appointment',chapter:22,place:'ward',ref:'caregiver',
   heading:t('叫到本人為止','Call until they answer','本人につながるまで'),
   line:t('護士在走廊攔住你。061 在樓下等了整個下午。她晚上照顧父親，才請求改約白天。系統把她列為取消，還把下一次聯絡轉給弟弟。護士手裡有一張改約回條和一張門診更正聯。','A nurse stops you in the corridor. Patient 061 has waited downstairs all afternoon. She needs daytime because she cares for her father at night. The system cancelled her appointment and routed contact to her brother. The nurse has a rebooking receipt and a correction slip.','看護師が廊下で呼び止める。061は午後ずっと下で待っていた。夜は父を介護するため昼に変えたかった。制度では取消され、連絡も弟へ。手元には予約控えと外来用訂正票がある。'),
   object:t('病區走廊 · 交接車','Ward corridor · Handover cart','病棟廊下 · 引継台車'),
   documents:[t('061 本人同意｜改約時間只通知她本人。門診可收更正聯。','061 consent | Tell her the new time directly. Clinic scheduling may receive the correction.','061本人同意｜新しい時刻は本人のみに。訂正票は外来予約係へ。')],
   task:{type:'route',heading:t('分送兩張回條','Route the two slips','二枚の送り先を決める'),submit:t('交給護士','Hand to nurse','看護師に渡す'),success:t('護士先去樓下找她，再把第二張放進門診收件袋。','The nurse goes downstairs to find her, then puts the second slip in the clinic pouch.','看護師は先に階下で本人を探し、二枚目を外来の受領袋に入れる。'),error:t('護士把兩張紙還給你。她本人收時間，排班室收更正。','The nurse hands both slips back. The patient gets her time; scheduling gets the correction.','看護師が二枚を返す。時刻は本人へ。訂正は予約係へ。'),fields:[
    field('receipt',t('改約回條','Rebooking receipt','予約控え'),'person',[['family',t('弟弟','Her brother','弟')],['person',t('061 本人','Patient 061','061本人')],['records',t('檔案室','Records','記録室')]]),
    field('correction',t('門診更正聯','Clinic correction','外来用訂正票'),'clinic',[['person',t('061 本人','Patient 061','061本人')],['clinic',t('門診排班室','Clinic scheduling','外来予約係')],['family',t('弟弟','Her brother','弟')]])
   ]},
   options:disposition(t('恢復 061 的複診，按回條通知','Reopen 061 and notify as addressed','061の再診を戻し控えどおり通知'),t('沿用取消狀態及家屬通知','Keep cancellation and family notice','取消と家族宛て通知を維持'),t('停止發通知，交前台等本人','Stop notices and wait for the patient','通知を止め受付で本人を待つ')),
   next:next(t('061 抄下新的白班時間。她還能趕回家給父親做晚飯。','061 writes down the daytime appointment. She can still get home to make her father’s dinner.','061は昼の予約を控えた。父の夕食にはまだ間に合う。'),t('她弟弟接到電話上樓。等他下來時，她已經走了。','Her brother comes upstairs after the call. By the time he returns downstairs she is gone.','弟が電話を受けて上がる。下りたときには本人はもういない。'),t('護士在回條蓋了暫停通知章，請前台替她留一個白班位置。','The nurse stops the notification and asks Admissions to hold a daytime slot.','看護師が通知保留印を押し、受付に昼の枠を頼む。'))},
  {id:'summons',chapter:26,place:'ward',ref:null,
   heading:t('輪到你簽名','Your turn to sign','あなたが署名する番'),
   line:t('院方同意重新查那批病人的複診，請你在終夜交接前做一次會談。張強收到通知，上面說你已自願留院。你想起白天簽過最後一次交接，會談通知上用的正是那個號。','The hospital agrees to review those follow-ups and asks you to attend one meeting before the last handover. Zhang receives a notice saying you volunteered to stay. It uses the number of the handover you signed this afternoon.','病院は患者の再診を再調査し、終夜の引継ぎ前に面談を求める。張強に届いた通知には自主的に残るとある。昼に署名した引継ぎと同じ番号だった。'),
   object:t('第 27 班 · 本人交接','Shift 27 · Personal handover','第27勤務 · 本人引継ぎ'),
   documents:[t('窗口交接簿｜簽收值班文件。','Window ledger | Signed for duty papers.','窓口引継簿｜当番書類を受領。'),t('會談通知｜本人自願留院。','Meeting notice | Staff member volunteered to stay.','面談通知｜本人が自主的な残院を希望。')],
   task:{type:'submit',heading:t('選擇進診室時要帶的原聯','Choose the original to bring','診察室へ持参する原票を選ぶ'),submit:t('核對封面','Check the cover sheet','表紙を照合'),success:t('張強把簽收和留院同意兩欄分開。你帶走的是你真的簽過的那張。','Zhang separates receipt from consent to stay. You take the sheet you actually signed.','張強が受領と残院同意を分ける。あなたは自分が実際に署名した票を持つ。'),error:t('那張只寫了院方的說法。能證明你簽的是文件簽收的，是窗口交接簿。','That is the hospital’s account. The window ledger shows what you signed for.','それは院内側の記載。実際に何に署名したかは窓口引継簿にある。'),fields:[
    field('original',t('帶入的原聯','Original to bring','持参する原票'),'ledger',[['notice',t('院方會談通知','Hospital meeting notice','院内面談通知')],['ledger',t('窗口交接簿','Window handover ledger','窓口引継簿')]])
   ]},
   options:disposition(t('把本人陳述和原聯分開交','Submit my statement separately from the ledger','本人の話と原票を別に提出'),t('沿用院方會談通知','Use the hospital notice','院内通知を使う'),t('原聯留在護理站，先進去談','Leave the ledger at the ward and attend','原票は看護詰所に預け面談へ')),
   next:next(t('張強把原聯遞給你。會談室已經空出來了。','Zhang hands you the original. The consultation room is free.','張強が原票を渡す。診察室が空いた。'),t('通知照原樣送到診室，你跟在後頭。','The notice goes in as written. You follow it in.','通知はそのまま診察室へ。あなたも後に続く。'),t('張強替你看著原聯。你先進去。','Zhang keeps the original with him. You go in first.','張強が原票を預かる。あなたは先に入る。'))}
 ];
 const words={placeholder:t('選擇','Choose','選択'),objective:t('下一件事','Next task','次にすること'),waiting:t('尚未處置','Awaiting disposition','未処理')};
 const intro=t('司馬梓豪來改約，前台卻把他列為本人取消。先照常接診，收班時帶著 018 去前台查清楚。','Sima came to rebook. Admissions put him down as cancelling. See the waiting patients and take 018 to Admissions at handover.','司馬は予約変更に来たが、受付では本人取消になった。先に窓口を担当し、引継ぎで018を受付へ持っていく。');
 const leads={
  4:t('張強翻了今晚的兩本名單。「再多兩個人。明晚門診排班員還在，到時我在咖啡區等你。」','Zhang looks through both lists. “Two more. Scheduling will still be open tomorrow night. Meet me by the cafeteria.”','張強が二冊の名簿をめくる。「あと二人。次の夜も予約係はいる。喫茶室で待っている」'),
  9:t('司馬打過電話。他下班後會在吸煙區等，帶他的手機來。','Sima called. He says he will wait by the terrace after work and bring his phone.','司馬から電話。仕事が終われば携帯を持って喫煙所に来る。'),
  15:t('檔案員說舊版在地下庫。明天送上來，他們能當著你的面查。','Records says the earlier version is downstairs. It will come up tomorrow and they can check it with you present.','記録係によれば旧版は地下にある。明日上がってくるので立ち会って照合できる。'),
  21:t('護理站接到一個電話。061 的弟弟說，他姊姊一直以為自己還有預約。','The ward received a call. The brother of patient 061 says she still thinks she has an appointment.','看護詰所に電話があった。061の弟は、姉はいまも予約があると思っているという。')
 };
 const deskNote=t('018｜本人要求改到白天，仍需要複診。門診名單記成「本人取消」。','018 | The patient wants a daytime follow-up. The clinic list says “cancelled by patient”.','018｜本人は昼への変更を希望。再診は必要だが外来名簿は「本人取消」。');
 const black=[
  t('門診送來取消名單，要重新查那些沒見到醫師的人。','The clinic sends the cancellation list for review. Several people on it never saw a doctor.','外来から取消名簿が届く。診察を受けられなかった人の分を調べ直す。'),
  t('最後一份會談通知寫著你的名字。王文傑把門留著，等你進去。','The last meeting notice bears your name. Wang Wenjie leaves the door open.','最後の面談票にあなたの名がある。王文傑が扉を開けて待っている。'),
  t('張強在門外說：「你簽過哪一份，到裡面就說哪一份。」','Outside the door Zhang says, “Tell him which sheet you signed.”','張強が扉の外で言う。「どれに署名したか、中でそのまま言えばいい」')
 ];
 const opening=t('「我批准把改期中的人算成取消。月底的表上，積欠複診就少了。」王文傑把名單放在你們中間。「叫我簽字的人拿報表去開會。被取消的人要自己回來掛號。現在我會把這兩件事寫進同一份記錄。」','“I approved counting pending reschedules as cancellations. It reduced the follow-up backlog on the month-end report.” Wang puts the list between you. “The report went to a meeting. The people on it had to start again at Admissions. I will put both facts on the same record now.”','「変更待ちを取消として数えるよう承認しました。月末集計の再診待ちが減るからです」王が名簿を間に置く。「集計表は会議へ。患者は受付からやり直しでした。今日、この二つを同じ記録に書きます」');
 const closing={
  fixed:t('王文傑把你的文件簽收附在會談聯外面，空出本人陳述欄。「留院那一欄我劃掉了。你想從哪件事說起？」','Wang attaches your receipt outside the meeting slip and clears the patient statement field. “I’ve struck out consent to stay. Where would you like to begin?”','王が受領票を面談票の外に添え、本人申告欄を空ける。「残院同意は消しました。どこから話しますか」'),
  sent:t('你說你簽的是交接簿。王文傑暫把留院欄圈起來，另開口述頁。','You say you signed the ledger. Wang circles the stay field for review and opens a fresh page.','署名したのは引継簿だと伝える。王が残院欄に丸をつけ、口述用の新しい頁を開く。'),
  held:t('護理站還留著原聯。王文傑拿起電話，請護士把你當時簽過的那張送來。','The original is still at the ward. Wang calls the nurse to ask for the sheet you signed.','原票は看護詰所にある。王が電話を取り、あなたが署名した票を頼む。')
 };
 function active(s){return s?.hospital?.docket===2}
 const decision=(s,key)=>s.hospital?.decisions?.[key]?.id;
 function terminal(s,lang){
  const indexed=s.hospital.indexed?.at(-1);
  const archive=indexed?text(t('檔案室送來一份留存的原聯，編號 ','Records sent an indexed original, no. ','記録室から保管原票が届いた。番号 '),lang)+indexed.reference+'。':'';
  return [text(opening,lang),text(closing[decision(s,'summons')]||closing.held,lang),archive].filter(Boolean);
 }
 const profiles={
  worker:[
   t('我換了夜班才有空。幫我把複診挪一天，我還要回來。','I only have time after changing shifts. Can you move my follow-up by a day? I still need it.','勤務を替えないと来られません。再診を一日ずらせますか。受診は続けます。'),
   t('我到了才知道名字不在名單。我可以等，能讓我知道還要等多久嗎？','I only found out at the clinic that my name was missing. I can wait. Can someone tell me how long?','来て初めて名前がないと分かりました。待てますが、あとどのくらいか聞けますか。'),
   t('我在走廊等了兩次。這一次我先把回條拿來。','I’ve waited in the hall twice. This time I brought the slip first.','廊下で二度待ちました。今度は控えを先に持ってきました。'),
   t('上一份寫我取消。新的這份，我想看著你放進去。','The last one said I cancelled. Can I watch you file this one?','前の票では私が取り消したことに。新しいのは保管するところを見てもいいですか。'),
   t('下午三點還是可以。這一格我自己填。','Three in the afternoon still works. I’ll fill this box in myself.','午後三時なら行けます。この欄は自分で書きます。')
  ],
  caregiver:[
   t('晚上我得照顧父親。下回排白天，電話打給我就好。','I care for my father at night. Next time by day, and just call me.','夜は父の介護です。次は昼に、連絡は私にだけお願いします。'),
   t('弟弟說院方給他打過電話。我是換時間，還要來。','My brother got a call from the hospital. I asked to move the time. I still need to come.','弟に病院から電話があったそうです。時間を変えたいだけで、受診には来ます。'),
   t('中午是我借來的時間。等得再久，下午也得回去。','A friend is covering for me at noon. However long I wait, I have to be home in the afternoon.','昼は代わってくれる人がいます。どれだけ待っても午後には帰らないと。'),
   t('我把自己的電話寫大了一點。前一張太小，也許真的看錯了。','I wrote my number larger. It was small on the last sheet. Maybe someone really misread it.','番号を大きく書きました。前は小さかったので、読み違えたのかもしれません。'),
   t('下一次還是我自己來。時間定了，請再給我一張。','I’ll come myself next time as well. Once there’s a time, please give me a copy.','次も自分で来ます。時刻が決まったらもう一枚ください。')
  ],
  printer:[
   t('我負責印名單。白班跟夜班用的版不一樣，週末才會一起送過來。','I print the lists. Day and night use different versions. They only arrive together on the weekend.','名簿を印刷しています。昼と夜は版が違い、週末だけ一緒に届きます。'),
   t('以前改期的人會留一行。新版沒那一行了。','There used to be a line for people who rescheduled. The new version dropped it.','前は変更待ちの人に一行ありました。新版ではなくなりました。'),
   t('我把版次和核准單夾在一起。責任欄在哪，你去檔案室就看得到。','I clipped the version to the approval. Records can show you who signed it.','版と承認書を一緒に留めました。署名は記録室で見られます。'),
   t('我收到指示要印回舊版。至少這次，改期的人還有地方寫名字。','I was told to bring back the earlier version. At least it has a place for the people waiting to reschedule.','旧版を戻すよう言われました。変更待ちの人の名前を書く欄はあります。'),
   t('我只是排版。要我把人從表上刪掉的那張指示，我留了一份。','I set the type. I kept a copy of the instruction to remove people from the list.','私は組版係です。名簿から消す指示の控えは残しました。')
  ]
 };
 function resolved(s,id){return decision(s,id)==='fixed'||s.hospital.repairs?.some(item=>item.incident===id)}
 function patient(s,chain,visit,lang){
  if(chain==='worker'&&visit>=2&&resolved(s,'correction'))return text(visit===2?t('這次叫到我了。之前那兩個夜班沒換成，下一次我會先看一眼預約單。','They called my number this time. The two shifts couldn’t be moved. Next time I’ll check the appointment slip first.','今回は呼ばれました。前の二つの夜勤は替えられなかったので、次は予約票を先に見ます。'):profiles.worker[visit],lang);
  if(chain==='caregiver'&&visit>=4&&resolved(s,'appointment'))return text(t('護士打到我自己的手機。時間抄在這裡。這次我不用麻煩我弟。','The nurse called my phone. I wrote the time here. I didn’t need to ask my brother this time.','看護師は私の携帯にかけてくれました。時刻はここです。弟に頼まずに済みました。'),lang);
  if(chain==='printer'&&visit>=3&&!resolved(s,'master'))return text(profiles.printer[visit===3?2:4],lang);
  return text(profiles[chain]?.[visit],lang);
 }
 const traces={
  worker:t('當事人要求改期，尚待安排複診。','The patient asked to reschedule. A follow-up still needs arranging.','本人は予約変更を希望。再診の調整待ち。'),
  caregiver:t('本人聯絡方式已留。更改時間只通知本人。','Contact details are recorded. Notify only the patient of any change.','本人の連絡先を記録。変更は本人のみに通知。'),
  printer:t('隨單印版登記在檔案室；批次 07-C。','Form proof filed in Records, batch 07-C.','添付の校正刷りは記録室、ロット07-C。')
 };
 function trace(s,chain,lang){
  const note=text(traces[chain],lang),callback=root.ReviewPlaces?.callback(s,chain,lang);
  return [note,callback].filter(Boolean).join(' ');
 }
 function report(s,chain,lang){
  const follow=chain==='worker'?'correction':chain==='caregiver'?'appointment':null;
  return follow&&resolved(s,follow)?text(t('複診已重新登記。下次時間另附在本人回條。','Follow-up has been reopened. The next appointment is on the patient copy.','再診を再登録。次の時刻は本人控えに添付。'),lang):trace(s,chain,lang);
 }
 function claim(s,chain,lang){
  if(chain==='printer')return text(t('夜班名單採用新版。','The night list uses the current revision.','夜勤名簿は新版を使用。'),lang);
  return text((chain==='worker'&&resolved(s,'correction')||chain==='caregiver'&&resolved(s,'appointment'))?
   t('複診恢復，等本人確認時間。','Follow-up restored, awaiting the patient’s confirmation of the time.','再診を復旧。本人の時刻確認待ち。'):
   t('列為本人取消複診。','Listed as cancelled by the patient.','本人による再診取消として記載。'),lang);
 }
 function epilogue(s,lang){
  if(!active(s)||!s.hospital.decisions.summons)return '';
  const affected=['receipt','correction','appointment'];
  const patch=new Set(s.hospital.repairs?.map(item=>item.incident)||[]);
  return text(affected.every(key=>decision(s,key)==='fixed'||patch.has(key))?t('門診把被取消的三批人分開回電。司馬梓豪接到電話時正在上班。他讓對方等一下，翻出自己的日曆。','Scheduling calls the three groups separately. Sima is at work when his call comes. He asks the caller to wait while he finds his calendar.','外来は取消された三組へ個別に電話した。司馬は仕事中だった。手帳を出すまで待ってほしいと答える。'):t('門診留了一張尚待聯絡的名單。前台用鉛筆標出兩通沒接的電話，明早還得再打。','Scheduling leaves a list of people still to contact. Admissions pencils in two unanswered calls for tomorrow.','外来には連絡待ちの名簿が残る。受付が不通の二件に鉛筆で印を付ける。明朝かけ直す。'),lang);
 }
 const api={text,words,scenes,active,intro,leads,deskNote,black,terminal,epilogue,decision,patient,trace,report,claim};
 root.ReviewCase=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
