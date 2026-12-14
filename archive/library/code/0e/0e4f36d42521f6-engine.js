(function(root){
 'use strict';
 const REASONS={allergy:'過敏記錄與調配單衝突',monitor:'需補充監測資料',signature:'缺少醫師簽名',expired:'單據已過有效期',identity:'檔案與單據身份不一致',unclear:'藥名或包裝數量不清',none:'未發現應退回的問題'};
 function evaluate(c,tray,checks,action,reason){
  if(action==='refer')return c.issue&&reason===c.issue?{ok:true,type:'referred',points:120,message:'已退回會診，問題得到正確記錄。'}:{ok:false,type:'incorrect',points:0,message:c.issue?'退回方向正確，但原因與當前單據不符。':'這份單據核對完整，可以按單調配。'};
  if(checks.length!==3)return {ok:false,blocked:true,message:'請先完成身份、過敏附件和單據的三項核對。'};
  if(c.issue)return {ok:false,type:'incorrect',points:0,message:'這份單據還有未解決的問題，應先退回會診。'};
  const expected=c.rx.every(r=>tray[r.key||r.inn]===r.qty)&&Object.keys(tray).every(k=>c.rx.some(r=>(r.key||r.inn)===k));
  return expected?{ok:true,type:'dispensed',points:100,message:'藥品與包裝數量核對一致。'}:{ok:false,type:'incorrect',points:0,message:'托盤與會診單不一致，請核對藥名和盒數。'};
 }
 function sessionCases(cases,day){const start=((day-1)*8)%cases.length;return Array.from({length:8},(_,i)=>cases[(start+i)%cases.length])}
 const api={evaluate,sessionCases,REASONS};root.GameEngine=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
