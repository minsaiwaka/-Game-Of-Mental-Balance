/* Workstation pacing and conversations. No diagnosis or dose suggestions. */
(function(root){
 'use strict';
 const phrases={
  basic:['封裝核對','Package checks','包装の照合'],basicNote:['先核對姓名、簽名和封裝件數。今天的事先做到這裡。','Check identity, signature and package count. That is enough for today.','氏名、署名、包装数を確認する。今日はそこまで。'],
  signature:['簽名交接','Signature handover','署名の引き継ぎ'],signatureNote:['會診室更換值班醫師，留意簽名欄。','The consultation room has changed doctors. Check the signature field.','診察室の担当医が交代。署名欄を確認。'],
  strength:['相近規格','Similar strengths','似た規格'],strengthNote:['同名封裝增加了規格。盒子認得你，不代表你認得它。','More strengths share a name. A familiar box still needs its label checked.','同じ名前の包装に別規格が増えた。見覚えだけでは確認にならない。'],
  liquid:['液體交接','Liquid packages','液剤の引き継ぎ'],liquidNote:['留意濃度、容量與件數。瓶子大，不代表這份單據更簡單。','Check concentration, volume and count. A larger bottle does not simplify the slip.','濃度、容量、包装数を確認。瓶が大きくても、確認事項は減らない。'],
  identity:['身份複核','Identity checks','本人確認'],identityNote:['掛號資料與調配聯分開送達，姓名仍須逐份核對。','Registration files and dispensing slips arrived separately. Match each name.','受付資料と調剤票が別々に届いた。氏名は一件ずつ照合。'],
  monitor:['附件清點','Attachment checks','添付資料の確認'],monitorNote:['有些封裝須附監測記錄。看見紙，不等於資料已經齊全。','Some packages require monitoring records. Paper present is not the same as complete.','一部の包装には検査記録が必要。紙があることと、揃っていることは違う。'],
  tcm:['製劑交接','Preparation handover','製剤の引き継ぎ'],tcmNote:['中成藥也有名稱、規格與件數。熟悉的字並不免檢。','Traditional preparations still have a name, strength and count to verify.','漢方製剤も名称、規格、包装数を照合する。馴染みのある文字も例外ではない。'],
  expiry:['單據有效期','Slip validity','処方の有効期限'],expiryNote:['本班整理積存單據，留意日期。紙張可以留很久，有效期不行。','Older slips are being sorted. Paper lasts longer than its validity.','保管されていた処方票を整理する。紙が残っても有効期限は延びない。'],
  allergy:['病史核對','History checks','病歴の照合'],allergyNote:['留意過敏記錄與本次調配品項。未發出的藥袋仍來得及退回。','Compare allergy history with this slip. An unissued bag can still be returned.','アレルギー記録と今回の品目を照合。渡す前なら差し戻せる。'],
  unclear:['模糊單據','Unclear slips','不鮮明な処方票'],unclearNote:['字跡不清時，留白仍然是留白。藥房沒有代填這一項。','An unclear field remains unclear. The pharmacy does not fill it in by guesswork.','読めない欄は読めないまま。薬局が推測で書き足す欄ではない。'],
  mixed:['分袋交接','Separate course bags','袋を分けて引き継ぐ'],mixedNote:['不同療程封裝分袋交接，按每一行的規格與件數核對。','Separate bags belong to separate courses. Check every line and package count.','別の治療期間の包装は別袋で引き継ぐ。各行の規格と数を照合。'],
  handover:['收班前複核','Before handover','交代前の再確認'],handoverNote:['把差異寫進交班簿。下一位同事不會自動知道你知道的事。','Leave discrepancies in the handover book. The next colleague cannot read your mind.','相違点は引き継ぎ簿に残す。次の担当者は、こちらの考えまでは読めない。'],
  ask:['窗口問詢','Window enquiry','窓口での確認'],askCost:['每份單據可問詢一次，記錄佔用3秒。倒數照常。','One enquiry per slip. Recording it uses 3 seconds; the timer continues.','一件につき一度。記録に3秒を使う。待ち時間も計時される。'],
  askIdentity:['確認登記姓名','Confirm registered name','登録氏名を確認'],askAttachment:['確認帶來的資料','Ask about documents','持参資料を確認'],askRecent:['詢問近日近況','Ask how things have been','最近の様子を聞く'],
  identityReply:['證件在袋子裡。掛號時登記的是這個名字。','My ID is in the folder. This is the name I registered under.','身分証は袋の中です。受付ではこの名前で登録しました。'],
  absentMonitor:['醫師說要帶一張檢查結果。我以為掛號單也算。','The doctor asked for a test report. I thought the registration slip counted.','検査結果を持ってくるように言われました。受付票でもいいのかと。'],
  attachmentReply:['我把帶來的紙都放在檔案袋裡了。缺不缺，我不敢保證。','All the papers I brought are in the folder. I cannot promise nothing is missing.','持ってきた紙は全部、袋に入れました。足りているかは分かりません。'],
  inquirySaved:['問詢記錄','Enquiry record','確認記録'],review:['核對記錄','Check record','照合記録'],expected:['單據要求','Slip requires','処方票'],actual:['實際封裝','Bag contains','実際の包装'],none:['未放入','Not packed','未封入'],extra:['單據以外的封裝','Package not on slip','処方票にない包装'],
  returnReason:['退回理由','Return reason','差し戻し理由'],originalIssue:['原始資料','Original record','元の資料'],clear:['未見須退回項目','No return issue recorded','差し戻し事項の記録なし'],
  recapExact:['本班未留下調配差異。回訪稍後送達。','No dispensing discrepancy this shift. Follow-up will arrive later.','この勤務では調剤の相違なし。経過報告は後日届く。'],
  recapErrors:['交班簿仍有差異。下一班不會替這一班改寫記錄。','Discrepancies remain in the book. The next shift does not rewrite this one.','相違点は引き継ぎ簿に残る。次の勤務が今回の記録を書き換えることはない。'],
  recentOrdinary:['上次說要規律生活。我的生活很規律地不聽話。','Last time they told me to keep a routine. My life routinely ignores instructions.','前回は規則正しい生活を、と。生活のほうが規則正しく言うことを聞きません。'],
  recentSleep:['白天總怕自己睡著，晚上總怕自己睡不著。','By day I worry I will fall asleep. At night I worry I will not.','昼は眠ってしまうのが心配で、夜は眠れないのが心配です。'],
  recentMood:['最近起床慢一些。不是鬧鐘的責任，我試過換一個。','Getting up takes longer lately. It is not the alarm. I tried another one.','最近、起きるのに時間がかかります。目覚ましのせいではなくて、替えてみました。'],
  recentAnxiety:['我把可能忘記的事寫下來，現在擔心把紙忘了。','I wrote down what I might forget. Now I worry I will forget the paper.','忘れそうなことは紙に書きました。今はその紙を忘れないか心配です。'],
  recentPsychosis:['有時候仍覺得廣播在說我。醫師請我把出現的時候記下來。','Sometimes the radio still seems to be talking about me. The doctor asked me to note when.','放送が自分のことを話している気がする時があります。医師には、その時を記録するよう言われました。'],
  goodSleep:['回訪自述：昨晚睡了幾個整段。醒來還是要上班，但沒有整夜等天亮。','Follow-up: I slept in a few longer stretches. Work was still there in the morning, but I did not wait awake all night.','経過報告：昨夜は少しまとまって眠れました。朝になれば仕事ですが、一晩中朝を待つことはありませんでした。'],
  goodMood:['回訪自述：今天自己走到樓下買了早餐。先記這一件。','Follow-up: I went downstairs for breakfast myself today. I will count that for now.','経過報告：今日は自分で階下へ朝食を買いに行けました。ひとまず、それを記録します。'],
  goodAnxiety:['回訪自述：仍會擔心，但有一件事只檢查了一遍。','Follow-up: I still worry, but I checked one thing only once.','経過報告：心配は残っていますが、一つだけ、一度の確認で済みました。'],
  goodPsychosis:['回訪自述：那些聲音還有，已經按約回診。這次把記錄帶齊了。','Follow-up: The voices are still there. I attended my appointment and brought the notes this time.','経過報告：声はまだあります。予約どおり受診して、今度は記録も持参しました。'],
  goodOrdinary:['回訪自述：這星期有幾天照常出門。沒什麼特別的，想來應該也能記下。','Follow-up: I went out as usual on a few days this week. Nothing special. I thought it could still go in the record.','経過報告：今週は何日か、いつもどおり外に出ました。特別なことではありませんが、記録してもいいかと。'],
  stable:['回訪自述：這星期變化不大。下次的預約單收好了。','Follow-up: Not much has changed this week. I have kept the next appointment slip.','経過報告：今週はあまり変わりません。次の予約票は保管しています。'],
  bad:['回訪自述：這幾天又難了一些。已聯繫醫療團隊，想把上次的情況再說清楚。','Follow-up: The last few days have been harder. I contacted the care team to go over what happened.','経過報告：ここ数日、またつらくなりました。前回のことを説明するため、医療チームに連絡しました。']
 };
 const sequence=['basic','signature','strength','identity','liquid','allergy','mixed','monitor','tcm','expiry','strength','unclear','mixed','handover','identity','monitor','liquid','signature','allergy','tcm','strength','unclear','mixed','expiry','monitor','handover','handover'];
 const focusIssues={signature:'signature',identity:'identity',monitor:'monitor',expiry:'expired',allergy:'allergy',unclear:'unclear'};
 function zh(id){return phrases[id]?.[0]||id}
 function plan(chapter){const key=sequence[chapter];return key?{key,title:zh(key),note:zh(key+'Note')}:null}
 function hash(...v){let h=2166136261;for(const c of v.join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
 function pick(s,c,choices){
  if(!s.shiftDesignVersion||c.fox||s.chapter>=27)return null;
  const key=sequence[s.chapter];let pool=[];
  if(s.chapter===0)pool=choices.filter(x=>!x.issue&&x.rx.length===1);
  else if(focusIssues[key]&&s.cursor%3===1)pool=choices.filter(x=>x.issue===focusIssues[key]);
  else if(key==='tcm')pool=choices.filter(x=>x.rx.some(r=>r.inn.startsWith('tcm-')));
  else if(key==='liquid')pool=choices.filter(x=>x.rx.some(r=>(s.stockCatalog||[]).some(p=>p.sku===(r.key||r.inn)&&/liquid|bottle|vial/.test(p.form||''))));
  else if(key==='strength')pool=choices.filter(x=>x.rx.some(r=>(s.stockCatalog||[]).some(p=>p.sku===(r.key||r.inn)&&p.strengthFamily)));
  return pool.length?pool[hash(s.seed,c.id,key,'shift-focus')%pool.length]:null;
 }
 function ceiling(s,level){if(!s.shiftDesignVersion)return level;return Math.min(level,s.chapter===0?0:s.chapter<4?1:s.chapter<7?2:3)}
 function group(c){const d=c.diagnosis||'';return /精神分裂|精神病|妄想|幻覺/.test(d)?'Psychosis':/失眠|睡眠/.test(d)?'Sleep':/焦慮|恐慌|強迫/.test(d)?'Anxiety':/抑鬱|憂鬱|雙相|躁/.test(d)?'Mood':'Ordinary'}
 function answer(c,topic){if(topic==='identity')return{body:zh('identityReply'),name:c.name};if(topic==='attachments')return{body:zh(c.issue==='monitor'?'absentMonitor':'attachmentReply')};return{body:zh('recent'+group(c))}}
 function personal(c,kind){return zh(kind==='good'?'good'+group(c):kind==='bad'?'bad':'stable')}
 const dictionaries={en:{'問詢':'Enquire','窗口記錄':'Window record','返回工作臺 →':'Return to desk →'},ja:{'問詢':'確認','窗口記錄':'窓口記録','返回工作臺 →':'作業台へ戻る →'}};for(const row of Object.values(phrases)){dictionaries.en[row[0]]=row[1];dictionaries.ja[row[0]]=row[2]}
 const api={phrases,zh,plan,pick,ceiling,answer,personal,dictionaries};root.ShiftDesign=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
