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
  expiry:['單據有效期','Slip validity','処方の有効期限'],expiryNote:["本班整理積存單據，留意日期。","Sort the accumulated slips this shift. Check the dates.","この勤務では溜まった処方票を整理する。日付を確認。"],
  allergy:['病史核對','History checks','病歴の照合'],allergyNote:["留意過敏記錄與本次調配品項。","Check the allergy records against the items on this slip.","アレルギー記録と今回の調剤品目を確認する。"],
  unclear:['模糊單據','Unclear slips','不鮮明な処方票'],unclearNote:["藥房沒有代填這一項。","The pharmacy does not fill in this field.","この欄を薬局が代わりに記入することはない。"],
  mixed:['分袋交接','Separate course bags','袋を分けて引き継ぐ'],mixedNote:['不同療程封裝分袋交接，按每一行的規格與件數核對。','Separate bags belong to separate courses. Check every line and package count.','別の治療期間の包装は別袋で引き継ぐ。各行の規格と数を照合。'],
  handover:['收班前複核','Before handover','交代前の再確認'],handoverNote:["為值班人考慮。請仔細核對。","Consider the person on duty. Please check carefully.","当直の担当者に配慮を。丁寧に照合してください。"],
  ask:['窗口問詢','Window enquiry','窓口での確認'],askCost:['每份單據可問詢一次，記錄佔用3秒。倒數照常。','One enquiry per slip. Recording it uses 3 seconds; the timer continues.','一件につき一度。記録に3秒を使う。待ち時間も計時される。'],
  askIdentity:['確認登記姓名','Confirm registered name','登録氏名を確認'],askAttachment:['確認帶來的資料','Ask about documents','持参資料を確認'],askRecent:['詢問近日近況','Ask how things have been','最近の様子を聞く'],
  identityReply:["證件在袋子裡。","My ID is in the folder.","身分証は袋の中です。"],
  absentMonitor:['醫師說要帶一張檢查結果。我以為掛號單也算。','The doctor asked for a test report. I thought the registration slip counted.','検査結果を持ってくるように言われました。受付票でもいいのかと。'],
  attachmentReply:["我把帶來的紙都放在檔案袋裡了。","All the papers I brought are in the folder.","持ってきた紙は全部、袋に入れました。"],
  inquirySaved:['問詢記錄','Enquiry record','確認記録'],review:['核對記錄','Check record','照合記録'],expected:['單據要求','Slip requires','処方票'],actual:['實際封裝','Bag contains','実際の包装'],none:['未放入','Not packed','未封入'],extra:['單據以外的封裝','Package not on slip','処方票にない包装'],
  returnReason:['退回理由','Return reason','差し戻し理由'],originalIssue:['原始資料','Original record','元の資料'],clear:['未見須退回項目','No return issue recorded','差し戻し事項の記録なし'],
  recapExact:['本班未留下調配差異。回訪稍後送達。','No dispensing discrepancy this shift. Follow-up will arrive later.','この勤務では調剤の相違なし。経過報告は後日届く。'],
  recapErrors:["交班簿仍有差異。請仔細核對。","Discrepancies remain in the handover book. Please check carefully.","引き継ぎ簿にまだ相違点があります。丁寧に照合してください。"],
  recentOrdinary:["我的生活很規律地不聽話。","My life routinely ignores instructions.","私の生活は規則正しく言うことを聞きません。"],
  recentSleep:["我過的是地球另一端的作息。","I keep the hours of someone on the other side of the planet.","地球の裏側の生活リズムで暮らしています。"],
  recentMood:["不想起床。","I do not want to get up.","起きたくありません。"],
  recentAnxiety:['我把可能忘記的事寫下來，現在擔心把紙忘了。','I wrote down what I might forget. Now I worry I will forget the paper.','忘れそうなことは紙に書きました。今はその紙を忘れないか心配です。'],
  recentPsychosis:["感覺有腦控，這是真的。","I feel like someone is controlling my mind. It is real.","脳を操られている気がします。本当なんです。"],
  goodSleep:['回訪自述：昨晚睡了幾個整段。醒來還是要上班，但沒有整夜等天亮。','Follow-up: I slept in a few longer stretches. Work was still there in the morning, but I did not wait awake all night.','経過報告：昨夜は少しまとまって眠れました。朝になれば仕事ですが、一晩中朝を待つことはありませんでした。'],
  goodMood:["回訪自述：久違的吃了早飯。","Follow-up: I had breakfast for the first time in a long while.","経過報告：久しぶりに朝ご飯を食べました。"],
  goodAnxiety:["回訪自述：強迫症感覺快好了。","Follow-up: It feels like my OCD is almost better.","経過報告：強迫症はもうすぐよくなる気がします。"],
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
