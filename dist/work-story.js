(function(root){
 'use strict';
 const t=(zh,en,ja)=>({'zh-Hant':zh,en,ja});
 const notices={
  0:t('張強把兩個紙袋放在桌上。「白天管藥袋送到誰手上。夜班管今天寄出的名冊。單位會照名冊排班，家屬也會收到通知。」','Zhang Qiang puts two envelopes on the desk. “By day we get the bags to the right people. At night we send the register. Employers use it to schedule shifts. Families get notices from it too.”','張強が封筒を二つ机に置く。「昼は薬袋を渡す相手を確かめる。夜は名簿を送る。職場はそれを見て勤務を組むし、家族にも通知が行く」'),
  1:t('「這張寫著同意復工。」張強翻出白班的原聯。「窗口只記了領藥。你可以在送出前改回來。」','“This says they agreed to go back to work.” Zhang finds the day copy. “Our window only recorded the collection. You can change it before it goes out.”','「復職に同意、とある」張強が昼の原票を出す。「窓口が記録したのは受領だけ。送る前なら直せる」'),
  6:t('人事打來問誰核實了復工。張強報出文件編號，請對方先把排班決定發回醫院。','Personnel calls to ask who verified the return to work. Zhang gives them the reference and asks them to send the scheduling decision back to the hospital.','人事から、誰が復職を確認したかと電話が来た。張強は票番号を伝え、勤務の決定をまず病院へ戻すよう頼んだ。'),
  12:t('醫院回覆，夜班可更正下一次送出的名冊。已經送出的那份，要另附更正並通知收件方。','The hospital replies: night staff can correct the next outgoing register. A register already sent needs an appended correction and a notice to the recipient.','病院から返事が来た。次の名簿は夜勤で訂正できる。送付済みなら訂正票を付け、送付先にも連絡する。'),
  18:t('印刷廠寄來原版。原聯的「窗口收件」與副聯的「本人同意」印在同一個位置。這是新版要求，並非印刷事故。','The print shop sends the master. “Received at window” and “personal consent” occupy the same position on both sheets. The new specification calls for it.','印刷所から原版が届いた。原票の「窓口受領」と控えの「本人同意」が同じ位置に刷られている。新版の指示どおりだ。'),
  23:t('護理站請07號交出所有原聯，也要求值班員留院會診。通知上的理由是「窗口多次更改同意欄」。','The ward asks Window 07 to submit all originals and its clerk to stay for consultation. The notice cites “repeated changes to consent fields.”','病棟は07番に原票の提出を求め、当番にも残って受診するよう通知した。理由は「同意欄の度重なる変更」。'),
  26:t('張強把你那一聯從藥袋下抽出來。「他們把你的簽收也放進病歷了。明晚是你進診室。你想說什麼，自己說。」','Zhang draws your slip from under the bag. “They put your register signatures in your chart too. Tomorrow night the appointment is yours. Tell them what you want to say.”','張強が薬袋の下からあなたの票を抜く。「君の受領記載も病歴に綴じられた。明日の夜は君の診察だ。話すことは自分で決めて」')
 };
 const visits={
  worker:[
   t('我想換掉兩個連著的夜班。藥照單領，換班的申請是另外一張。','I want to swap two consecutive night shifts. I’ll collect the medicine. The shift request is on another sheet.','続けて入っている夜勤を二つ替えたいんです。薬は受け取ります。勤務交替の申請は別の一枚です。'),
   t('公司拿到你們寄的名冊，說我同意照原班上。可那天我只拿了藥。','My employer got the register and said I agreed to work the original shifts. I only collected the bag that day.','会社に名簿が届いて、元の勤務でいいと言ったはずだと言われました。あの日は薬を受け取っただけです。'),
   t('他們要看窗口原聯。只要原聯能找到，我還可以再提一次換班。','They want the original from this window. If I can find it, I can ask to swap again.','窓口の原票が要るそうです。見つかれば、交替をもう一度頼めます。'),
   t('主管問我誰說我能復工。我給了窗口編號，他說名冊上沒寫醫師。','My supervisor asked who said I was fit to go back. I gave them the window number. They said the register has no doctor’s name.','誰が復職できると言ったのか、と上司に聞かれました。窓口番号を伝えたら、名簿に医師名はないと言われました。'),
   t('這次我只要能帶回一張說清楚的單子。原來那兩個夜班，已經上完了。','Today I just need a slip that says what happened plainly. I already worked those two night shifts.','今日は、何があったか分かる一枚を持ち帰りたいです。あの二つの夜勤は、もう終わりました。')
  ],
  caregiver:[
   t('我晚上得在家照顧父親。下回能排白天嗎？','I look after my father at night. Could I come in the daytime next time?','夜は父の世話があります。次は昼に来られますか。'),
   t('我弟收到一封說他可以代領的信。他從來沒說過要來，我也沒填委託。','My brother got a letter saying he could collect for me. He never said he would come, and I never authorised it.','弟に代理受領できるという通知が届きました。弟は来ると言っていないし、私も委任していません。'),
   t('約的是我自己來。兩份名字一樣的單子，請先分開看。','The appointment was for me. Please look at those two slips with the same name separately.','私が来る予約でした。同じ名前がある二枚を、まず別々に見てください。'),
   t('他們說照護已安排。我剛打了兩次電話，家裡沒人接。麻煩把白天那一欄留著。','They say care is arranged. I called home twice and nobody answered. Please leave the daytime request on the form.','介護の手配は済んだそうです。家に二度かけても誰も出ません。昼を希望する欄は残してください。'),
   t('下次的時間還沒人定。我能不能自己帶這份回去，到時再打電話約？','Nobody has fixed the next appointment yet. May I take this copy and ring to arrange it myself?','次の時間はまだ誰も決めていません。この控えを持ち帰って、自分で電話してもいいですか。')
  ],
  printer:[
   t('我在印刷廠做排版。最近醫院同一份表改了三次，這張是第一版。','I do layouts at the print shop. The hospital changed this form three times. This is the first version.','印刷所で版を組んでいます。病院はこの票を三度変えました。これは初版です。'),
   t('夜班用的版把「本人同意」挪到「窗口收件」正下方。窗口一蓋章，兩張都用了同一個印。','The night version puts “personal consent” directly below “received at window.” One stamp at the desk marks both sheets.','夜の版は「本人同意」を「窓口受領」の真下に置きます。窓口で一度押せば、二枚に同じ印がつきます。'),
   t('醫院叫我重印，位置不變。我把兩版都帶來了，免得只剩新版。','The hospital ordered a reprint with the same layout. I brought both versions so the new one isn’t the only copy.','病院は同じ位置で刷り直せと言いました。新版だけ残らないよう、両方を持ってきました。'),
   t('這份印樣能對回兩個人的原件。你要留下哪份，紙背的批號都在。','The proof traces back to two people’s originals. Whichever sheet you keep, the batch numbers are on the reverse.','見本から二人の原票をたどれます。どれを残しても、裏にロット番号があります。'),
   t('印刷廠收到最後一張空表，收件人改成了會診室。只剩姓名還沒印。','The last blank form the shop received routes to the consultation room. Only the name remains unprinted.','印刷所に来た最後の空票は診察室宛てです。印刷されていないのは氏名だけでした。')
  ]
 };
 const results={
  corrected:t('夜班已更正外送名冊。','The night shift corrected the outgoing register.','夜勤で送付名簿を訂正済み。'),
  mismatch:t('外送名冊仍列有未經本人確認的事項。','The outgoing register still contains terms the person did not confirm.','送付名簿に本人未確認の事項が残っている。'),
  pending:t('本班扣住副聯，待本人核對。','The copy was held pending confirmation.','控えの送付を止め、本人確認待ち。')
 };
 const words={
  withFile:t('隨單原聯','Attached original','添付原票'),
  unopened:t('收件後未簽名。','Received without a signature.','受領後、署名なし。'),
  opening:t('「我叫王文傑。名冊那一欄是我批准加的。你簽在窗口，這裡卻把那些簽名當成了你對自己情況的說法。」他把表轉過來。「我們先從你自己說的開始。」','“I’m Wang Wenjie. I approved that additional field. You signed at the window. Here, those signatures have been entered as statements about your own condition.” He turns the form around. “Let’s start with what you have to say.”','「王文傑です。名簿にその欄を加えたのは私です。あなたは窓口で署名した。ここでは、その署名があなた自身の病状の申告として記録されています」用紙を向ける。「まず、あなたの話から始めましょう」')
 };
 const type=(value,locale)=>value?.[locale]??value?.['zh-Hant']??'';
 function note(s,locale){return root.HospitalRound?.usesStory(s)?root.HospitalRound.briefing(s,locale):type(notices[s.chapter],locale)}
 function patient(chain,visit,locale){return type(visits[chain]?.[visit],locale)}
 function returnNote(entry,locale){return entry?entry.id+' · '+type(results[entry.result],locale):''}
 root.WorkStory={note,patient,returnNote,opening:locale=>type(words.opening,locale)};
 if(typeof module!=='undefined')module.exports=root.WorkStory;
})(typeof window!=='undefined'?window:globalThis);
