(function(root){
 'use strict';
 const C=root.Campaign||(typeof require==='function'?require('./campaign.js'):null),COUNT=5,FORMAT='mental-balance-save-v2';
 const copy=x=>JSON.parse(JSON.stringify(x));
 function validProfile(p){return Boolean(p&&typeof p==='object'&&p.unlocked&&typeof p.unlocked==='object'&&Array.isArray(p.history))}
 function validCount(b,count){return Boolean(b&&b.format===FORMAT&&Number.isInteger(b.activeSlot)&&b.activeSlot>=0&&b.activeSlot<count&&Array.isArray(b.slots)&&b.slots.length===count&&b.slots.every((s,i)=>s===null||(s.id===i&&C.validate(s.campaign)&&validProfile(s.profile))))}
 function valid(b){return validCount(b,COUNT)}
 function validLegacy(b){return validCount(b,3)}
 function migrate(raw){
  if(valid(raw))return copy(raw);
  if(validLegacy(raw)){const b=copy(raw);while(b.slots.length<COUNT)b.slots.push(null);return b}
  const b={format:FORMAT,activeSlot:0,slots:Array(COUNT).fill(null),settings:copy(raw?.settings||{})};
  if(C.validate(raw?.campaign)&&validProfile(raw?.profile))b.slots[0]={id:0,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),campaign:copy(raw.campaign),profile:copy(raw.profile),legacy:true};
  return b;
 }
 function put(b,index,campaign,profile){if(!Number.isInteger(index)||index<0||index>=COUNT||!C.validate(campaign)||!validProfile(profile))throw Error('Invalid save slot');const old=b.slots[index];b.slots[index]={id:index,createdAt:old?.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString(),campaign,profile};b.activeSlot=index;return b.slots[index]}
 function remove(b,index){if(!Number.isInteger(index)||index<0||index>=COUNT)throw Error('Invalid save slot');b.slots[index]=null;return b}
 const api={COUNT,FORMAT,valid,validLegacy,migrate,put,remove,validProfile};root.SaveSlots=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
