'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const base=path.resolve(__dirname,'../outputs/精神配平師-0.18.0');
const read=file=>fs.readFileSync(path.join(base,file),'utf8');
const write=(file,value)=>fs.writeFileSync(path.join(base,file),value);
function replace(text,from,to){
 assert.ok(text.includes(from),'Missing source: '+from.slice(0,120));
 return text.replace(from,to);
}
function edit(file,fn){write(file,fn(read(file)))}
const deskCopy={
 worker:[
  ['班表一張。','One duty roster.','勤務表一枚。','班表末行圈了兩個夜班，紅筆透到了紙背。','Two night shifts are circled at the bottom. Red ink shows through.','勤務表の末尾に夜勤が二つ丸で囲まれ、赤が裏まで透けている。'],
  ['人事退件一張。','One personnel return.','人事からの返送一枚。','07-C副聯夾在人事退件上。兩個圈還在，班表也沒換。','A 07-C copy is clipped to the rejection. Both circles remain; the roster hasn’t changed.','人事からの返送に07-C控えが留めてある。丸は二つともある。勤務表は変わっていない。'],
  ['換班申請一張。','One shift-swap request.','勤務交替届一枚。','原來寫換班理由的位置，蓋了窗口收過文件的日期。','The date the window received the request is stamped over the reason for swapping shifts.','交替理由の欄には窓口で受け取った日付が押されている。'],
  ['回崗欄貼附07號收件章。','Window 07 receipt stamp attached to the return-to-work field.','復職の欄に07番窓口の受領印。','人事要一個醫師姓名。紙上只有你蓋章的日期。','Personnel asks for the doctor’s name. The sheet carries only the date of your stamp.','人事が医師の名を求めている。紙にあるのは、あなたが印を押した日付だ。'],
  ['印樣參照 {printRecord}。','Print sample {printRecord}.','印刷見本 {printRecord}。','班表折出了白線。印樣參照{printRecord}；{documentStatus}。','A white line runs along the fold. Print sample {printRecord}; {documentStatus}.','勤務表の折り目が白い。印刷見本{printRecord}。{documentStatus}。']
 ],
 caregiver:[
  ['本人希望白天複診。','Daytime appointment requested.','本人は昼間の再診を希望。','購物單末行是橘子。複診單壓在上面，還露出那兩個字。','Oranges are last on the shopping list. The appointment slip covers all but that word.','買物メモの最後はみかん。再診票を重ねても、その文字だけ見えている。'],
  ['本人到窗；未附委託書。','Patient present; no proxy form attached.','本人来窓。委任状なし。','07-C副聯印了夜間代領。玻璃下只有本人的證件。','The 07-C copy says night collection by proxy. Only the patient’s own ID is under the glass.','07-C控えに夜間代理受領。ガラスの下には本人の身分証だけ。'],
  ['收件資料兩張。','Two collection slips.','受領票二枚。','兩個收件欄填了同一個名字。對方把證件壓在其中一張上。','Both collection fields carry the same name. The patient holds one slip down with an ID.','二つの受領欄に同じ名がある。本人が片方を身分証で押さえる。'],
  ['仍申請白天。','Daytime still requested.','引き続き昼間を希望。','候診時打了兩次電話。第二次沒人接，收件單的「已安排」蓋得很清楚。','Two calls from the waiting area. Nobody answered the second. ARRANGED is stamped clearly on the slip.','待合から二度電話をかけた。二度目は誰も出ない。票の「手配済」はくっきりしている。'],
  ['印樣參照 {printRecord}。','Print sample {printRecord}.','印刷見本 {printRecord}。','舊購物單釘在印樣{printRecord}後，列作「無其他需求」。{documentStatus}。','The old shopping list is stapled behind sample {printRecord}, filed under NO OTHER REQUESTS. {documentStatus}.','古い買物メモは見本{printRecord}の裏、「その他の希望なし」の欄に綴じてある。{documentStatus}。']
 ],
 printer:[
  ['校樣一張。','One proof.','校正刷り一枚。','紙上有兩個一樣的方框。對方摸了一遍背面。','Two identical boxes on the paper. A finger traces the reverse.','紙に同じ四角が二つ。指で裏を一度なぞった。'],
  ['07-C印樣；兩聯。','07-C proof; two sheets.','07-C見本。二枚組。','兩張07-C聯迎光疊起。原聯的收件框，底下正是副聯的同意欄。','The 07-C sheets are held up to the light. RECEIVED sits directly over CONSENT.','07-C二枚を光に透かす。原票の受領欄の真下に、控えの同意欄がある。'],
  ['本批有重印件。','This batch includes a reprint.','本ロットに再印刷あり。','副聯印過第二次。第一遍的壓痕還在底下。','The copy has gone through the press twice. The first impression is underneath.','控えは二度印刷されている。先の押し跡は下に残っている。'],
  ['同批參照 {workerRecord} / {caregiverRecord}。','Same batch: {workerRecord} / {caregiverRecord}.','同ロットの参照 {workerRecord} / {caregiverRecord}。','印樣夾著{workerRecord}和{caregiverRecord}。窗口收件的印落在同意欄上。封裝數量另有一欄，還沒印。','The proof holds {workerRecord} and {caregiverRecord}. The window’s received stamp lands over consent. The package count has a field of its own, still unprinted.','見本に{workerRecord}と{caregiverRecord}が挟まっている。窓口受領の印が同意欄に落ちる。包装数は別欄で、まだ刷っていない。'],
  ['去向：會診室。','Destination: consultation room.','宛先：診察室。','寄給會診室的空白聯已印好。姓名還空著，收件位置已壓了07。','The blank going to the consultation room is already printed. No name yet. The receipt field already bears 07.','診察室あての空票は刷り上がっている。氏名は空欄。受領位置にはもう07がある。']
 ]
};
const notices={
 0:['07號窗口。章在右手邊。','Window 07. The stamp is on the right.','07番窓口。印は右手に。'],
 2:['副聯隨夜班送出。','Send the duplicate with the night shift.','控えは夜勤便で送る。'],
 5:['夜間收件，統一使用07-C。','Night intake: use 07-C.','夜間受領は07-Cに統一。'],
 7:['07-C：第一批送達。','07-C: first delivery.','07-C：初回到着。'],
 12:['重印件沿用原收件號。','Reprints keep the original receipt number.','再印刷は元の受領番号を継続。'],
 18:['簽名表已更換。舊章照用。','New signature register. Keep using the old stamp.','署名簿を更新。印は従来どおり。'],
 21:['07-C移交名冊：原值班人及其經手件。','07-C transfer register: clerk on duty and papers handled.','07-C移管名簿：元の当番と取扱書類。'],
 24:['會診室退件：資料不必分袋。','Consultation room reply: no need to separate the papers.','診察室返送：書類の袋分け不要。'],
 26:['窗口07。未領件一份。','Window 07. One item uncollected.','07番窓口。未受領一件。']
};
const asT=values=>'t('+values.map(value=>JSON.stringify(value)).join(',')+')';
edit('dist/thread-content.js',src=>{
 let lo=src.indexOf(' const visits='),hi=src.indexOf(' const branches=',lo),visits=src.slice(lo,hi);
 assert.ok(lo>=0&&hi>lo);
 let i=0;
 const literal="'(?:[^'\\\\]|\\\\.)*'";
 const field=name=>new RegExp(name+":t\\("+literal+","+literal+","+literal+"\\)",'u');
 visits=visits.replace(/^   \{title:.*$/gm,line=>{
  const row=Object.values(deskCopy).flat()[i++];
  return line.replace(field('extra'),'extra:'+asT(row.slice(0,3))).replace(field('story'),'story:'+asT(row.slice(3)));
 });
 assert.equal(i,15);
 src=src.slice(0,lo)+visits+src.slice(hi);
 lo=src.indexOf(' const briefings=');hi=src.indexOf(' const terminal=',lo);
 assert.ok(lo>=0&&hi>lo);
 return src.slice(0,lo)+' const briefings={\n'+Object.entries(notices).map(([n,row])=>'  '+n+':'+asT(row)).join(',\n')+'\n };\n'+src.slice(hi);
});
edit('dist/index.html',s=>replace(s,'<script src="case-thread.js">','<script src="routing-story.js"></script><script src="case-thread.js">').replace('<span>科普模擬 / 繁體中文</span>','').replace('<p class="title-bottom" hidden>1920 × 1080 · 16:9　／　點擊選單啟用音訊</p>',''));
edit('dist/app.js',s=>{
 s=replace(s,"+' '+threadLink","+threadLink");
 s=replace(s,"?'壓力已達82%，請交班。':s.cursor<6?'餘下'+(6-s.cursor)+'位患者由其他窗口接手。':'本班單據已收齊。'", "?'壓力已達82%，本班結束。':s.cursor<6?'轉交 '+(6-s.cursor)+' 位患者':''");
 return s;
});
edit('dist/final-night-ui.js',s=>{
 const tail="if(trace)content='<aside class=\"fn-thread-trace\" data-l10n-keep><p>'+esc(trace.paragraphs?.at(-1)||'')+'</p></aside>'+content;";
 return replace(s,tail,"if(trace){const lang=window.L10n?.locale||'zh-Hant',table=window.CaseThreadUI?.form(window.CaseThread.terminalSlip?.(session.state,lang));content=(table||'<aside class=\"fn-thread-trace\" data-l10n-keep><p>'+esc(trace.paragraphs?.at(-1)||'')+'</p></aside>')+content;}");
});
