(function(root){
 'use strict';
 function validateNickname(raw){
  const value=String(raw??'').normalize('NFC').trim(),ascii=/^[\x20-\x7e]+$/.test(value);
  const chars=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter('zh',{granularity:'grapheme'}).segment(value)].map(p=>p.segment):Array.from(value),limit=ascii?20:8;
  const error=!value?'請輸入暱稱。':/[\p{Cc}\p{Cf}]/u.test(value)?'暱稱不能含控制字元。':chars.length>limit?(ascii?'英文暱稱最多20字。':'中文或混合暱稱最多8字。'):'';
  return {value,count:chars.length,limit,valid:!error,error};
 }
 const api={validateNickname};root.PlayerProfile=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
