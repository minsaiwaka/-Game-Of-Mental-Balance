/* The 07-C inquiry follows dispatch batch numbers across hospital departments. */
(function(root){
 'use strict';
 const R=root.ReviewCase||(typeof require==='function'?require('./review-case.js'):null);
 const t=(zh,en,ja)=>[zh,en,ja];
 const text=(line,lang)=>line?.[lang==='en'?1:lang==='ja'?2:0]||'';
 const words={
  check:t('並排核對','Compare slips','二枚を照合'),
  mismatch:t('這兩張紙對不上。','These slips do not match.','この二枚は合わない。'),
  pairs:t('選兩份留底','Mark two slips','二枚に印をつける')
 };
 const scenes=[
  {id:'receipt',chapter:0,place:'reception',ref:'worker',heading:t('明晚的簽收','Tomorrow night’s receipt','明日の受領印'),
   line:t('張強拉開待寄抽屜。司馬梓豪的原件底下夾著一張夜診副聯。夜診排在明晚，接收欄已有七號窗口的印。','Zhang opens the outgoing drawer. Under Sima Zihao’s original is an appointment for tomorrow night. Window 07 has already stamped it.','張強が発送の引き出しを開ける。司馬梓豪の原票の下に明日の夜診票。七番窓口の印がもうある。'),
   question:t('哪兩張紙足以把「同意」打回去？','Which two slips are enough to challenge consent?','同意に異議を出せる二枚はどれか。'),
   exhibits:[
    ['id',t('018 原件｜只聯絡本人，夜診同意未簽。','018 original | Contact patient only. Night appointment consent unsigned.','018原票｜本人のみ連絡。夜診同意は未署名。')],
    ['rota',t('窗口排班｜明晚由你值班。','Window rota | You are on duty tomorrow night.','勤務表｜明日の夜はあなたの当番。')],
    ['future',t('018 副聯｜明晚 21:10，今日已按「同意」收存。','Copy 018 | Tomorrow, 21:10. “Accepted” entered today.','控え018｜明日21:10。本日「同意」で保管済み。')],
    ['key',t('簽到簿｜07 號鑰匙已領。','Sign-in ledger | Key 07 collected.','受付簿｜07番の鍵を受領済み。')]
   ],proof:['id','future'],
   finding:t('018 沒有人簽過同意。兩張紙上的回執號一樣。','Nobody signed consent on 018. Both slips share the same receipt number.','018に同意の署名はない。二枚の受領番号は同じだ。'),
   options:[
    ['fixed',t('撤回「同意」，留下 018 原件','Recall consent; retain the 018 original','同意を取り消し、018の原票を残す')],
    ['sent',t('照 018 副聯寄出','Send copy 018 as printed','018の控えどおり送付')],
    ['held',t('先把副聯扣在前台','Hold the copy at Admissions','控えを受付で止める')]
   ],next:{
    fixed:t('前台在 018 上蓋了撤回章。排程簿裡還找得到那一行。','Admissions stamps 018 withdrawn. Its entry is still in the booking ledger.','受付が018に取消印を押した。予約簿の記載は残っている。'),
    sent:t('副聯寄了。司馬梓豪打來，問誰替他約了明晚。','The copy went out. Sima calls to ask who booked him for tomorrow night.','控えは発送された。司馬梓豪から、誰が明日の夜を予約したのかと電話が来た。'),
    held:t('副聯還在抽屜。司馬梓豪接到一通核實時間的電話。','The copy stays in the drawer. Sima gets a call to check the time.','控えは引き出しにある。司馬梓豪には時間確認の電話があった。')
   }},
  {id:'correction',chapter:5,place:'canteen',ref:'worker',heading:t('先寄出，後簽名','Sent before it was signed','署名より先に発送'),
   line:t('張強把人事傳真壓在杯墊下面。又是一張 07-C，流水號 026。填了換班申請的工人，被排回原班。','Zhang has put a Personnel fax under his coaster. Another 07-C, no. 026. The worker who asked for a swap is back on the original rota.','張強がコースターの下に人事のファクスを置いた。また07-C、026。勤務交替を頼んだ患者が元の勤務へ戻されている。'),
   question:t('哪兩處時間能排除「工人到院後補簽」？','Which two times rule out an in-person signature before dispatch?','院内での署名より先に発送されたと分かる時刻はどれか。'),
   exhibits:[
    ['fax',t('人事收件機｜026，18:03，「同意照原班」。','Fax log | 026, 18:03. “Accepted original rota”.','受信記録｜026、18:03。「元の勤務に同意」。')],
    ['other',t('025 前台收件｜17:55，由本人簽。','File 025 | 17:55. Signed in person.','受付025｜17:55、本人署名。')],
    ['badge',t('門禁簽到｜026 當事人 18:21 才到。','Door log | Person named on 026 entered at 18:21.','入館記録｜026の患者は18:21に来院。')],
    ['toner',t('傳真機維修單｜當晚 20:40 換碳粉。','Fax service slip | Toner changed at 20:40.','保守票｜20:40にトナー交換。')]
   ],proof:['fax','badge'],
   finding:t('人事收到同意時，他還沒進醫院。','Personnel received consent before he entered.','人事が同意を受け取った時、患者はまだ院内にいなかった。'),
   options:[['fixed',t('把兩個時間和更正寄給人事','Send both timestamps and the correction to Personnel','二つの時刻と訂正を人事へ送る')],['sent',t('把傳真放回院內卷宗','File the fax internally','ファクスを院内の記録に戻す')],['held',t('留住傳真，等人事回電','Hold the fax for a return call','人事の折返しまで保留')]],
   next:{fixed:t('人事把 18:03 那筆標成待更正，說下一個夜班還能重排。','Personnel flags 18:03 for correction. The next night shift can still be changed.','人事は18:03の記載を訂正待ちにした。次の夜勤なら組み直せる。'),sent:t('傳真歸檔了。他的下一個夜班照舊。','The fax is filed. His next night shift stays on the rota.','ファクスは保管された。次の夜勤はそのまま。'),held:t('電話響過一次。張強接起來時，對方已經掛了。','The phone rings once. The caller hangs up before Zhang answers.','電話が一度鳴る。張強が出る前に切れた。')}},
  {id:'return',chapter:10,place:'terrace',ref:'worker',heading:t('紙邊的數字','The marks at the edge','紙の端の番号'),
   line:t('工人在門外等。他帶來人事的影本。影本比原件多出一截紙邊。','The worker waits outside with a copy from Personnel. It includes more of the lower edge than the original.','患者が外で待っている。人事の写しは原票より下端が多く写っている。'),
   question:t('哪兩份經過同一條印送路線？','Which two went through the same print route?','同じ出力経路を通った二枚はどれか。'),
   exhibits:[
    ['026',t('026 影本底邊｜B-07／07-C。','026 copy, lower edge | B-07 / 07-C.','026写しの下端｜B-07／07-C。')],
    ['original',t('026 本人原聯｜前台紅章，沒有批號。','026 patient original | Red desk seal. No batch number.','026本人原票｜受付の赤印。ロット番号なし。')],
    ['055',t('055 日班聯｜B-07／01-A。','055 day slip | B-07 / 01-A.','055昼勤務票｜B-07／01-A。')],
    ['018',t('018 留底紙邊｜B-07／07-C。','018 file edge | B-07 / 07-C.','018控えの下端｜B-07／07-C。')]
   ],proof:['026','018'],
   finding:t('018 和 026 同走 B-07／07-C。張強指了指檔案室。','018 and 026 both went through B-07 / 07-C. Zhang points towards Records.','018と026はどちらもB-07／07-C経由。張強が記録室を指す。'),
   options:[['fixed',t('影印批號，把本人聯交還','Copy the batch mark and return his slip','ロット番号を写し、本人控えを返す')],['sent',t('影本和本人聯一併收存','File both slips','二枚とも保管する')],['held',t('抄下批號，約他再來','Note the batch and arrange another visit','ロットを控え、再来を約束する')]],
   next:{fixed:t('他把自己的那份折好。批號留在你手裡。','He folds his copy away. You keep the number.','患者が控えを折ってしまう。番号はあなたの手に残る。'),sent:t('兩張紙都進了抽屜。他把空信封帶回去。','Both slips go in the drawer. He takes his empty envelope home.','二枚は引き出しへ。患者は空の封筒を持ち帰る。'),held:t('張強在封面寫下領取時間。工人抄了一份。','Zhang puts a collection time on the envelope. The worker writes it down.','張強が封筒に受取時刻を書き、患者が控える。')}},
  {id:'master',chapter:16,place:'records',ref:'printer',heading:t('第四格','Box four','第4欄'),
   line:t('排版員送來 B-07 的校樣。檔案員把桌燈往下壓。兩頁紙透出不同的字。','The compositor brings the B-07 proofs. The archivist lowers the lamp. Different words show through the paper.','印刷所の担当者がB-07の校正を届ける。記録係が灯りを下げると、別々の字が透ける。'),
   question:t('哪兩張能重現副聯上那個印？','Which two reproduce the mark on the dispatch copy?','発送控えの印を再現できる二枚はどれか。'),
   exhibits:[
    ['open',t('門禁表｜夜班開始前，印務室已開。','Door log | Print room opened before night shift.','入退室簿｜夜勤前に印刷室を開錠。')],
    ['front',t('窗口校樣 B-07｜第四格蓋「已收件」。','B-07 window proof | “Received” stamped in box four.','B-07窓口校正｜第4欄に「受領」の印。')],
    ['test',t('白紙試印｜第三格有污點。','Blank test print | Smudge in box three.','試し刷り｜第3欄に汚れ。')],
    ['back',t('07-C 副聯校樣｜同一位置是「本人同意」。','07-C proof | “Personal consent” in the same position.','07-C控え校正｜同じ場所に「本人同意」。')]
   ],proof:['front','back'],
   finding:t('簽名是真的。副聯把它印在另一句話底下。','The signature is real. The copy puts it below different words.','署名は本物だ。控えには別の文の下に印刷された。'),
   options:[['fixed',t('兩頁分開留底，抄下版號','File both proofs separately and note the number','二版を別に保存し版番号を控える')],['sent',t('按新版覆蓋舊版','Replace the earlier proof','旧版を新版で差し替える')],['held',t('封存兩版，等核准人答覆','Seal both proofs pending a reply','承認者の返答まで二枚を封印')]],
   next:{fixed:t('檔案員留下舊版，在借閱簿補寫一個姓：王。','The archivist keeps the earlier proof and adds one surname to the ledger: Wang.','記録係が旧版を残し、貸出簿に姓を一つ記す。王。'),sent:t('借閱簿少了一頁。新表的第四格底下很乾淨。','A page is missing from the loan ledger. Box four on the new form is spotless.','貸出簿から一枚がなくなった。新版の第4欄の下はきれいだ。'),held:t('有人打到檔案室，說最後一班會當面答覆。','Someone calls Records and promises an answer in person on the last shift.','記録室に電話が来た。最終勤務で直接答えるという。')}},
  {id:'appointment',chapter:22,place:'ward',ref:'caregiver',heading:t('電話的另一頭','The other end','電話の向こう'),
   line:t('推車底下壓著一張 07-C。患者要改到白天，晚上得照顧父親。護士已從副聯抄下電話，準備再撥一次。','A 07-C lies under the cart. The patient asked to come by day so she could care for her father at night. The nurse is about to call the number on the copy again.','台車の下に07-C。夜は父の介護があるため、患者は昼を希望した。看護師が控えの番号にまたかけようとしている。'),
   question:t('哪兩筆說明這通電話通知錯了人？','Which two entries show the wrong person was called?','違う相手に電話したと分かる二つはどれか。'),
   exhibits:[
    ['time',t('換班表｜護士 21:00 接班。','Rota | Nurse starts at 21:00.','勤務表｜看護師は21:00から。')],
    ['called',t('061 通話簿｜已撥 74。副聯寫「代領」。','061 call log | Dialled 74. Copy says “proxy”.','061通話簿｜74に発信。控えに「代理」。')],
    ['request',t('061 病人親筆｜23。只打給我。','061 in her handwriting | 23. Call me only.','061本人の筆跡｜23。私にだけ電話を。')],
    ['neighbor',t('060 掛號簿｜74。家屬接收。','060 registration | 74. Family receives it.','060受付簿｜74。家族が受領。')]
   ],proof:['called','request'],
   finding:t('她留下的是 23。74 接到的是副聯替她安排的通知。','She left 23. The person at 74 got the arrangement from the copy.','本人が残した番号は23。74へは控えの手配が伝わった。'),
   options:[['fixed',t('撤回代領通知，撥她留下的號碼','Recall the proxy notice and call her number','代理通知を取り消し、本人の番号にかける')],['sent',t('沿用副聯的代領電話','Use the proxy number on the copy','控えの代理連絡先を使う')],['held',t('先停撥，請前台核實','Stop the calls and ask Admissions to verify','発信を止め、受付に確認を頼む')]],
   next:{fixed:t('她接起來，請你等她拿一支筆。這次她自己寫時間。','She answers and asks you to wait while she finds a pen. She writes the time herself.','本人が出て、ペンを取るまで待つよう頼む。今度は自分で時刻を書く。'),sent:t('弟弟來了。護士接過他的通知，找不到交給他的藥袋。','Her brother comes in. The nurse takes his notice and finds no bag for him.','弟が来た。看護師は通知を受け取るが、渡せる薬袋がない。'),held:t('護士把兩個號碼分開。電話先擱在一邊。','The nurse separates the numbers and sets the phone aside.','看護師は番号を分けて記し、受話器を置く。')}},
  {id:'summons',chapter:26,place:'ward',ref:null,heading:t('第 27 格','Box 27','第27欄'),
   line:t('張強推來最後一個袋子。上面有你的名字，裡面附了七號窗口的交接簿。診室還沒叫號。','Zhang slides the last envelope over. Your name is on it, with the Window 07 ledger inside. The doctor has not called you in.','張強が最後の封筒を寄せる。あなたの名前と七番窓口の引継簿。診察室からはまだ呼ばれていない。'),
   question:t('哪兩筆在你進診室前就被併在一起？','Which two entries were joined before you entered the consultation room?','診察室に入る前から結びつけられた二つはどれか。'),
   exhibits:[
    ['badge',t('員工證｜七號窗口。','Badge | Window 07.','職員証｜七番窓口。')],
    ['self',t('07-C 就診聯｜第 27 格簽名轉入「本人自願留院」。','07-C consultation | Box 27 signature entered under “Volunteered to stay”.','07-C受診票｜第27欄の署名を「自ら残院を希望」に転記。')],
    ['desk',t('窗口經手簿｜第 27 格簽名，只確認收件。','Window ledger | Box 27 signed for receipt only.','窓口引継簿｜第27欄の署名は受領の確認。')],
    ['queue',t('叫號簿｜下一位尚未叫號。','Queue | Next patient not yet called.','呼出簿｜次の呼出はまだ。')]
   ],proof:['self','desk'],
   finding:t('你簽過第 27 格。你還沒在診室說過一句話。','You signed box 27. You have yet to speak in the consultation room.','第27欄には署名した。診察室ではまだ一言も話していない。'),
   options:[['fixed',t('分袋，帶原聯進診室','Separate the originals and take them in','別封にして原票を診察室へ持っていく')],['sent',t('照院方彙整裝袋','Use the hospital’s combined file','院内集計どおりに封入')],['held',t('文件留在病區，自己進診室','Leave the files and go in','書類は病棟に預けて診察室へ行く')]],
   next:{fixed:t('張強拆了釘書針。叫號聲從右邊傳來。','Zhang pulls the staple out. The call comes from the right.','張強が針を抜く。右から番号を呼ばれる。'),sent:t('張強封上袋口。叫號時念的是你寫在員工證上的名字。','Zhang seals the envelope. The name called is the one on your badge.','張強が封をする。職員証の名前で呼ばれる。'),held:t('文件留給張強。你聽見自己的名字。','Zhang keeps the papers. You hear your name.','書類は張強に預ける。名前が聞こえる。')}}
 ];
 const arrival=t('張強把鑰匙給你。「抽屜有一張明晚的單。今天要是見到原件，先留著。」','Zhang hands you the key. “There’s a slip for tomorrow night in the drawer. If the original comes through today, keep it.”','張強が鍵を渡す。「引き出しに明日の夜の票がある。今日原票が来たら取っておいて」');
 const firstNote=t('夾件 07-C／018：明晚 21:10。原件的夜診同意欄未簽。','Attachment 07-C / 018: tomorrow 21:10. Night appointment consent is unsigned on the original.','添付07-C／018：明日21:10。原票の夜診同意欄は未署名。');
 const opening=t('「07-C 是我核准的。」王文傑的手指停在兩格之間。「人事等不到回覆，病區也在催。我把同意欄放到了收件章底下。此後每天只需要蓋一次。」他把你的紙抽出來。「你願意說的，現在才寫。」','“I approved 07-C.” Wang stops between the two fields. “Personnel and the ward wanted replies. I placed consent under the receipt stamp. From then on it took one stamp.” He takes your slip out. “Now I can write down what you choose to say.”','「07-Cを承認したのは私です」王の指が二つの欄の間で止まる。「人事も病棟も返事を急いだ。同意欄を受領印の下に置いた。それから印は一つで済んだ」あなたの票を抜く。「話したいことを、今ここに書きます」');
 function active(s){return s?.hospital?.docket===1||R?.active(s)}
 function at(s,chapter=s.chapter){return scenes.find(scene=>scene.chapter===chapter)}
 function filed(s,id){return s.hospital?.decisions?.[id]}
 const workerReturn={
  fixed:t('人事把下一班換掉了。我來拿自己的那張，昨天那班還是得我自己去說。','Personnel changed the next shift. I came for my copy. I’ll explain what happened yesterday myself.','人事が次の勤務を替えてくれました。自分の控えを取りに来ました。昨日のことは自分で話します。'),
  sent:t('人事手上還是 026。我去上了那個班。到下班，主管也沒把原件給我。','Personnel still has 026. I worked that shift. My supervisor still hasn’t given me the original.','人事の手元にはまだ026があります。その勤務には出ました。上司から原票は返ってきていません。'),
  held:t('人事還沒回電話。他們要我先照舊上班。那張傳真，能不能給我看一下？','Personnel never called back. They told me to keep the old shift for now. Can I see the fax?','人事から返事がなく、当面は元の勤務に出るよう言われました。ファクスを見せてもらえますか。')
 };
 const caregiverReturn={
  fixed:t('護士打到我自己的手機。白天的時間是我定的，我抄在這張紙上。','The nurse called my own phone. I picked a daytime appointment and wrote it here.','看護師から私の携帯に電話がありました。昼の時間は自分で決めて、ここに書きました。'),
  sent:t('我弟白跑了一趟。這張是他收到的，我下次還是想自己來。','My brother came in for nothing. This is what he received. I still want to come myself next time.','弟は無駄足でした。それが弟に届いた通知です。次も私が来たいです。'),
  held:t('那通電話停了，還沒人跟我約新的時間。白天這一欄先留著吧。','The calls stopped. Nobody has booked me a new time yet. Please keep the daytime field.','電話は止まりましたが、新しい時間はまだ決まっていません。昼の希望欄を残してください。')
 };
 function patient(s,chain,visit,lang){
  if(R?.active(s))return R.patient(s,chain,visit,lang);
  if(!active(s))return '';
  if(chain==='worker'&&visit===1)return text(workerReturn[filed(s,'correction')?.id],lang);
  if(chain==='worker'&&visit>1&&filed(s,'return')?.id==='fixed')
   return text(visit===2?t('那份我帶去人事了。他們一看紙邊就知道是哪一批。','I took the slip to Personnel. They recognised the batch from the edge.','人事へ持っていきました。紙の端でロットが分かったそうです。'):visit===3?t('我把回執留在家裡。要我簽的那張，我先念了一遍。','The receipt is at home. I read the new form before they asked me to sign.','控えは家にあります。新しい書類は署名の前に一度読みました。'):t('這次換班是我自己填的。人事把我的名字念對了。','I filled in the shift request myself this time. Personnel got my name right.','今回は自分で勤務交替届を書きました。人事が名前を読み違えませんでした。'),lang);
  if(chain==='caregiver'&&visit>=4)return text(caregiverReturn[filed(s,'appointment')?.id],lang);
  return '';
 }
 const traceLines={
  worker:t('026。人事持有外送副聯。留底需帶回執號，處置以窗口原聯為準。','026. Personnel holds the dispatch copy. Keep the receipt number with the window original.','026。人事は発送控えを所持。受領番号を窓口原票と一緒に残す。'),
  caregiver:t('061。本人要求日間面談；副聯把通知對象排進代領名單。','061. The patient asks for a daytime visit; the copy routes the notice through the proxy list.','061。本人は昼の面談を希望。控えでは代理名簿に入っている。'),
  printer:t('B-07／07-C。校樣底邊有批號，窗口聯和外送聯各有一頁。','B-07 / 07-C. The batch is printed on the proof’s lower edge. There is a page for the window and one for dispatch.','B-07／07-C。校正の下端にロット番号。窓口原票と発送控えが一枚ずつ。')
 };
 function trace(s,chain,lang){return R?.active(s)?R.trace(s,chain,lang):active(s)?text(traceLines[chain],lang):''}
 function report(s,chain,lang){
  if(R?.active(s))return R.report(s,chain,lang);
  if(!active(s))return '';
  const id=chain==='worker'?'correction':chain==='caregiver'?'appointment':null;
  const scene=id&&scenes.find(item=>item.id===id);
  const decision=id&&filed(s,id);
  return decision?text(scene.next[decision.id],lang):trace(s,chain,lang);
 }
 function windowAttachment(s,patient,lang){
  return active(s)&&patient?.npcId==='NPC-SIMA'?text(R?.active(s)?R.deskNote:firstNote,lang):'';
 }
 function registerNote(s,rows,lang){
  if(!active(s)||s.chapter!==1||!rows.some(row=>row.sima))return '';
  const withdrawn=filed(s,'receipt')?.id==='fixed';
  if(R?.active(s))return text(withdrawn?t('018 僅改約。已恢復複診。','018 asked to reschedule. Follow-up reopened.','018は日時変更のみ。再診を復旧。'):t('018 要求改約。原聯無取消簽名。','018 asks to rebook. No cancellation signature on the original.','018は変更希望。原票に取消署名なし。'),lang);
  return text(withdrawn?t('07-C／018 已撤回。撤回章壓住了副聯的第四格。','07-C / 018 withdrawn. The withdrawal stamp covers box four.','07-C／018は取消済み。控えの第4欄に取消印。'):t('07-C／018：原件的夜診欄還是空白。','07-C / 018: the night appointment field on the original is still blank.','07-C／018：原票の夜診欄は空白のまま。'),lang);
 }
 function terminal(s,lang){
  if(!active(s))return null;
  const evidence=scenes.filter(scene=>filed(s,scene.id)?.proof?.length===2).map(scene=>String(scene.chapter+1)+' · '+text(scene.heading,lang)).join(' / ');
  const final=filed(s,'summons')?.id;
  const line=final==='fixed'?t('王文傑攤開你帶來的原聯。核對留底：','Wang unfolds the originals you brought. Compared slips: ','王が持参した原票を開く。照合した票：'):final==='sent'?t('他拆開院方的袋子。兩個欄位讀到的是同一個簽名。','He opens the hospital envelope. Both fields carry the same signature.','院内の封筒を開ける。二つの欄に同じ署名がある。'):t('王文傑把院方那份放在桌角。你的手上沒有原件。','Wang leaves the hospital copy at the corner of the desk. The original is not in your hands.','王は院内の控えを机の端へ置く。あなたの手元に原票はない。');
  return [text(opening,lang),text(line,lang)+(final==='fixed'&&evidence?' '+evidence:'')];
 }
 const api={scenes,words,text,active,at,filed,terminal,arrival,patient,trace,report,windowAttachment,registerNote};
 root.Docket=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
