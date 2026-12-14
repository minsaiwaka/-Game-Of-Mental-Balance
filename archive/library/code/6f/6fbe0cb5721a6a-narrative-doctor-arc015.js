/* Causal revision: actual signatories narrow as the same patient's correction returns unsigned. */
(function(root){
 'use strict';
 const d=root.NarrativeContent||(typeof require==='function'?require('./narrative-content.js'):null);if(!d||d.doctorArcRevision>=1)return;
 const {t,p}=d;
 const order=['Sigmund Freud','Jacques Lacan','隋伯禮','Haibara Ai','神宮寺寂雷','卯之花烈','犬飼堇','翠玉靈','Jane'];
 d.doctorNames={
  'Sigmund Freud':t('Sigmund Freud','Sigmund Freud','Sigmund Freud'),
  'Jacques Lacan':t('Jacques Lacan','Jacques Lacan','Jacques Lacan'),
  '隋伯禮':t('隋伯禮','Sui Boli','Sui Boli'),
  'Haibara Ai':t('Haibara Ai','Haibara Ai','Haibara Ai'),
  '神宮寺寂雷':t('神宮寺寂雷','Jinguji Jakurai','神宮寺寂雷'),
  '卯之花烈':t('卯之花烈','Unohana Retsu','卯之花烈'),
  '犬飼堇':t('犬飼堇','Inukai Sumire','犬飼堇'),
  '翠玉靈':t('翠玉靈','Cui Yuling','Cui Yuling'),
  Jane:t('Jane','Jane','Jane')
 };
 d.doctorRosters=[{chapter:0,count:9,event:'S00'},{chapter:6,count:6,event:'S06'},{chapter:12,count:4,event:'S12'},{chapter:18,count:3,event:'S18'},{chapter:22,count:2,event:'S22'},{chapter:25,count:1,event:'S25'}].map((v,i,all)=>({...v,active:order.slice(-v.count),retired:order.slice(0,order.length-v.count),newlyRetired:order.slice(i?order.length-all[i-1].count:0,order.length-v.count)}));
 const list=(names,lang)=>names.length?names.map(n=>d.doctorNames[n][lang]).join(lang==='en'?', ':'、'):(lang==='en'?'none':lang==='ja'?'なし':'無');
 const edition=v=>({chapter:v.chapter,event:v.event,text:[t('本期自第'+(v.chapter+1)+'班起生效。\n可核對簽名：'+list(v.active,'zh-Hant')+'。','Effective from shift '+(v.chapter+1)+'.\nSignatures on the current register: '+list(v.active,'en')+'.','第'+(v.chapter+1)+'勤務から有効。\n現行の署名名簿：'+list(v.active,'ja')+'。'),t('本次停簽：'+list(v.newlyRetired,'zh-Hant')+'。\n累計停簽：'+list(v.retired,'zh-Hant')+'。','Removed from this issue: '+list(v.newlyRetired,'en')+'.\nRemoved to date: '+list(v.retired,'en')+'.','今回の署名停止：'+list(v.newlyRetired,'ja')+'。\n停止済み：'+list(v.retired,'ja')+'。'),t('原單簽名保留。更正須另附原經手醫師的回覆；受理號不作覆核簽名。','Retain original signatures. A correction requires a separate reply from the original physician; a reception reference is not a review signature.','原票の署名は残す。訂正には元の担当医の返答を別添。受付番号を確認者の署名の代わりにしない。')]});
 const editions=d.doctorRosters.map(edition);
 d.documents['doctor-roster']={title:t('醫師簽名表','Physician signature register','医師署名名簿'),source:t('藥房／本期核簽名單','Pharmacy / current signature register','薬局／現行署名名簿'),text:editions[0].text,editions};
 for(const v of d.doctorRosters)if(!d.events[v.event].documents.includes('doctor-roster'))d.events[v.event].documents.push('doctor-roster');
 d.events.S00.pages.push(p('clerk','他把九人的簽名表釘到燈下。\n\n「今天從這些人開來的。簽名對不上，原單留下，我去問。」\n\n最下面是Jane，名字旁邊沒有職稱。','He pins the nine-name signature register beneath the lamp.\n\n“Today’s slips come from these people. If a signature does not match, keep the original. I will ask.”\n\nJane is last, with no title beside the name.','九人の署名名簿を灯りの下へ留めた。\n\n「今日の処方は、この人たちから来る。署名が合わなければ、原票を残して。聞いてくる」\n\n一番下はJane。肩書きは付いていなかった。'));
 d.events.S06.pages.push(p('clerk','新名單只剩六人。Sigmund Freud、Jacques Lacan和隋伯禮的名字被列到「停簽」下面，沒有去向。\n\n「舊單別改名字。要補的，仍得找原來簽的人。」','Only six names remain on the new register. Sigmund Freud, Jacques Lacan and Sui Boli are listed under SIGNATURES SUSPENDED. No forwarding location.\n\n“Do not change the names on old slips. An addendum still needs the original signer.”','新しい名簿は六人だけだった。Sigmund Freud、Jacques Lacan、Sui Boliは「署名停止」の下へ移り、転出先はない。\n\n「古い票の名前は替えないで。追記には、最初に署名した人が要る」'));
 d.events.S12.pages.push(p('clerk','「{patient0}來過電話：『我只想換掉一個連班。他們卻叫我明早照原班回去。』」\n\n他把電話記錄和{patient0Doctor}簽過的供藥聯放在一起。\n\n「白天先對本人和原單。夜裡送回崗聯，問更正是誰簽的。」','“{patient0} called: ‘I only asked to swap one double shift. They told me to resume the old schedule tomorrow.’”\n\nHe sets the call note beside the supply slip signed by {patient0Doctor}.\n\n“By day, check the person and original. Send the work-return copy back tonight. Ask who signed that correction.”','「{patient0}から電話があった。『連続勤務を一回替わってほしいだけなのに、明日から元の勤務へ戻れと言われた』」\n\n通話記録を、{patient0Doctor}が署名した供給票の隣へ置く。\n\n「昼は本人と原票を照合。夜に復職票を戻し、誰が訂正に署名したのか聞く」'));
 d.events.S22.pages.push({variant:'originalDoctor',options:{
  retired:p('archivist','「找{patient0Doctor}的更正聯退回來了。」\n\n原醫師已不在名單，覆核簽名空著。回條只多了「轉經手人確認」。她把封面翻過來，材料負責人那一欄填的是{operator}。','“The correction request for {patient0Doctor} came back.”\n\nThe original physician is off the register. The review signature is blank. The reply adds only REFER TO HANDLER FOR CONFIRMATION. She turns the cover over. Its responsible handler is {operator}.','「{patient0Doctor}への訂正依頼が戻りました」\n\n元の医師は名簿になく、確認者の署名は空欄。「取扱者による確認へ」とだけ加筆されている。表紙を裏返す。書類担当者欄は{operator}だった。'),
  active:p('archivist','「{patient0Doctor}還在名單，但這裡沒有簽名。」\n\n供藥聯能核對，回崗欄仍無人確認。回條寫「轉經手人確認」。她把封面翻過來，材料負責人那一欄填的是{operator}。','“{patient0Doctor} is still on the register. There is no signature here.”\n\nThe supply slip reconciles; the work-return field remains unconfirmed. The reply says REFER TO HANDLER FOR CONFIRMATION. She turns the cover over. Its responsible handler is {operator}.','「{patient0Doctor}はまだ名簿にいます。でも、ここに署名はない」\n\n供給票は照合できる。復職欄は未確認のまま。「取扱者による確認へ」とある。表紙を裏返す。書類担当者欄は{operator}だった。')
 }});
 d.events.S25.pages.push(p('archivist','「現在只收Jane的簽名。」\n\n新的回條仍沒有覆核簽名，卻勾上「需本人會診」。轉診人的名字是{operator}，參照號是那份未核實的回崗聯。\n\n「我送的是更正申請。」她說。','“Only Jane’s signature is accepted now.”\n\nThe new reply still has no review signature. PERSONAL CONSULTATION REQUIRED is ticked. The referred person is {operator}; the reference is the unverified work-return copy.\n\n“I sent a correction request,” she says.','「今、受け付ける署名はJaneだけです」\n\n新しい返答票にも確認者の署名はない。「本人の受診が必要」には印がある。受診者は{operator}。参照番号は、未確認の復職票だった。\n\n「送ったのは訂正依頼です」と彼女は言う。'));
 d.journal.push({id:'S00',text:t('最初的醫師簽名表列九人。原單簽名與更正回覆要分開保留。','The first physician register listed nine people. Original signatures and correction replies were to be retained separately.','最初の医師署名名簿は九人。原票の署名と訂正の返答は別々に残す。')},{id:'S12',text:t('{patient0}來電說想換班，卻被要求恢復原班次。待核的是{patient0Doctor}的供藥聯與送達單位的回崗聯之間的更正。','{patient0} called about a shift swap but was told to resume the original schedule. The pending correction linked {patient0Doctor}’s supply slip to the workplace copy.','{patient0}は勤務交替を申し出たが、元の勤務へ戻るよう求められたと電話した。未確認なのは、{patient0Doctor}の供給票と職場へ届いた復職票を結ぶ訂正だった。')},{id:'S22',text:t('更正回條沒有覆核簽名，改轉經手人確認。封面的材料負責人填成{operator}。','The correction reply lacked a review signature and was redirected to the handler. Its cover named {operator} as the responsible handler.','訂正の返答に確認者の署名はなく、取扱者による確認へ回された。表紙の書類担当者は{operator}だった。')});
 d.journal.sort((a,b)=>a.id.localeCompare(b.id));
 d.doctorArcRevision=1;
})(typeof window!=='undefined'?window:globalThis);