(function(root){
 'use strict';
 const C=root.Campaign||(typeof require==='function'?require('./campaign.js'):null),COUNT=20,PAGE_SIZE=5,MAX_BYTES=64*1024*1024,FORMAT='mental-balance-save-v2';
 const copy=x=>JSON.parse(JSON.stringify(x));
 function validProfile(p){return Boolean(p&&typeof p==='object'&&p.unlocked&&typeof p.unlocked==='object'&&Array.isArray(p.history))}
 function validCount(b,count){return Boolean(b&&b.format===FORMAT&&Number.isInteger(b.activeSlot)&&b.activeSlot>=0&&b.activeSlot<count&&Array.isArray(b.slots)&&b.slots.length===count&&b.slots.every((s,i)=>s===null||(s.id===i&&C.validate(s.campaign)&&validProfile(s.profile))))}
 function valid(b){return validCount(b,COUNT)}
 function validLegacy(b){return validCount(b,3)||validCount(b,5)}
 function refreshPatients(b){
  for(const slot of b.slots)if(slot)root.ShiftWork?.updateSima(slot.campaign);
  return b;
 }
 function migrate(raw){
  if(valid(raw))return refreshPatients(copy(raw));
  if(validLegacy(raw)){const b=copy(raw);while(b.slots.length<COUNT)b.slots.push(null);return refreshPatients(b)}
  const b={format:FORMAT,activeSlot:0,slots:Array(COUNT).fill(null),settings:copy(raw?.settings||{})};
  if(C.validate(raw?.campaign)&&validProfile(raw?.profile))b.slots[0]={id:0,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),campaign:copy(raw.campaign),profile:copy(raw.profile),legacy:true};
  return refreshPatients(b);
 }
 function put(b,index,campaign,profile){if(!Number.isInteger(index)||index<0||index>=COUNT||!C.validate(campaign)||!validProfile(profile))throw Error('Invalid save slot');const old=b.slots[index];b.slots[index]={...old,id:index,createdAt:old?.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString(),campaign,profile};b.activeSlot=index;return b.slots[index]}
 function snapshot(b,index,campaign,profile){
  if(!valid(b)||!Number.isInteger(index)||index<0||index>=COUNT||!C.validate(campaign)||!validProfile(profile))throw Error('Invalid snapshot');
  const active=b.activeSlot,old=b.slots[index],item=put(b,index,copy(campaign),copy(profile));item.snapshotRevision=(old?.snapshotRevision||0)+1;item.snapshotAt=item.updatedAt;b.activeSlot=active;return item;
 }
 function remove(b,index){if(!Number.isInteger(index)||index<0||index>=COUNT)throw Error('Invalid save slot');b.slots[index]=null;return b}
 const api={COUNT,PAGE_SIZE,MAX_BYTES,FORMAT,valid,validLegacy,migrate,put,snapshot,remove,validProfile};root.SaveSlots=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
