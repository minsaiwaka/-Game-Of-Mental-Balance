/* Fictional social history. Display metadata never selects a treatment. */
(function(root){
 'use strict';
 const occupations=[
  ['辦公室文員','Office clerk','事務職'],['超市收銀員','Supermarket cashier','スーパーのレジ係'],['倉庫理貨員','Warehouse worker','倉庫作業員'],['餐廳服務員','Restaurant server','飲食店スタッフ'],['會計','Accountant','経理職'],['軟體測試員','Software tester','ソフトウェアテスター'],['保全員','Security guard','警備員'],['清潔員','Cleaner','清掃員'],["維修工程師","Maintenance engineer","保守エンジニア"],['快遞員','Courier','配達員'],['幼兒園教師','Preschool teacher','保育士'],['中學教師','Secondary school teacher','中学校教員'],['印刷廠工人','Print shop worker','印刷工'],['電商客服','Customer support agent','通販カスタマーサポート'],['麵包師','Baker','パン職人'],['護理員','Care worker','介護職'],['平面設計師','Graphic designer','グラフィックデザイナー'],['建築工人','Construction worker','建設作業員'],['物流調度員','Logistics coordinator','物流配車担当'],['農場工人','Farm worker','農業従事者'],['圖書館職員','Library assistant','図書館職員'],["無業遊民","Unemployed","無職"],['美髮師','Hairdresser','美容師'],['家務照護者','Family caregiver','家族介護者'],['待業','Currently unemployed','求職中'],['學生','Student','学生'],['退休職員','Retired office worker','退職者'],['退休工人','Retired factory worker','工場勤務を退職'],["街道工作者","Community worker","地域業務の職員"],["成人向漫畫家","Adult manga artist","成人向け漫画家"],["試睡師","Sleep tester","寝具の睡眠モニター"],["地圖採集員","Mapping survey worker","地図調査員"],['氣味評估員','Odour evaluator','におい評価員'],['廣告臨時演員','Advertising extra','広告のエキストラ']
 ];
 const marital=[['未婚','Never married','未婚'],['已婚','Married','既婚'],['離婚','Divorced','離婚'],['喪偶','Widowed','死別'],['未提供','Not stated','未記載']];
 function hash(...parts){let n=2166136261;for(const c of parts.join('|')){n^=c.charCodeAt(0);n=Math.imul(n,16777619)}return n>>>0}
 function decorate(c,seed){
  if(c.fox){for(const key of ['gender','age','region','occupation','maritalStatus'])c[key]='？？？';return c}
  const id=c.npcId||c.name||c.id,age=Number(c.age)||30;
  if(!c.occupation){let n;if(age<18)n=25;else if(age>=65)n=26+hash(seed,id,'retired')%2;else if(hash(seed,id,'unusual-job')%100<5)n=30+hash(seed,id,'unusual-job-kind')%4;else n=hash(seed,id,'ordinary-job')%30;c.occupation=occupations[n][0]}
  if(!c.maritalStatus){const n=hash(seed,id,'marital')%100;c.maritalStatus=marital[age<18?0:n<6?4:age<25?(n<80?0:1):age>=65?(n<27?3:n<35?2:n<43?0:1):n<34?0:n<80?1:2][0]}
  return c;
 }
 const dictionaries={en:{'職業':'Occupation','婚姻狀況':'Marital status'},ja:{'職業':'職業','婚姻狀況':'婚姻状況'}};
 for(const row of [...occupations,...marital]){dictionaries.en[row[0]]=row[1];dictionaries.ja[row[0]]=row[2]}
 for(const lang of ['en','ja'])Object.assign(dictionaries[lang],{"en":{"維修技師":"Maintenance technician","商店店員":"Shop assistant","兼職工作者":"Part-time worker","自由接案":"Freelance worker","職業試睡師":"Professional sleep tester","聲音採集員":"Field sound recordist"},"ja":{"維修技師":"修理技師","商店店員":"販売員","兼職工作者":"パート勤務","自由接案":"フリーランス","職業試睡師":"寝具の睡眠モニター","聲音採集員":"環境音の収録員"}}[lang]);
 const api={decorate,occupations,marital,dictionaries};root.PatientSocial=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
