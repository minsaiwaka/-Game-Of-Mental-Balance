from pathlib import Path
base=Path(r'C:/Users/USER/Documents/Codex/2026-10-19/zuo');root=base/'outputs/精神配平師-0.7'
(root/'dist/identity-art.js').write_text(r'''/* Shared appearance schema. Legacy six-field human certificates retain their values. */
(function(root){
 'use strict';
 const EMPLOYER='臨港精神衛生中心',FIELDS=['hair','eyes','brows','nose','mouth','face','accessory','outfit'];
 const NAMES={
  hair:['側分短髮','齊頸短髮','微捲短髮','俐落短髮','束髮','短寸','中分髮','披肩長髮','平直瀏海','後梳短髮','蓬鬆捲髮','低髮髻','兩側削短','波浪長髮','稀疏短髮','短辮髮'],
  eyes:['平視','細長','下垂眼','深眼窩','圓眼','單眼皮','微倦','銳目','窄眼','低垂眼簾','上挑眼','厚眼瞼'],
  brows:['原生眉','平直眉','短眉','長眉','眉尾下垂','眉峰上揚','濃眉','淡眉'],
  nose:['直鼻','圓鼻','窄鼻','高鼻梁','短鼻','寬鼻翼','鼻尖微垂','小鼻','弧鼻梁','低鼻梁','尖鼻','長鼻'],
  mouth:['平唇','薄唇','唇角微揚','厚唇','唇角微垂','抿唇','寬唇','小唇','偏側唇','下唇較厚','微張唇','緊閉唇'],
  face:['鵝蛋臉','方臉','長臉','窄下頜','圓臉','寬下頜','棱角臉','小臉','寬顴骨','短下頜','尖下頜','瘦長臉'],
  accessory:['無','方框眼鏡','圓框眼鏡','耳飾','眉痕','眼下細紋','面痣','口罩','半框眼鏡','雙耳耳飾','鼻樑膠布','短鬍鬚'],
  outfit:['白領外套','黑領外套','高領內搭','開襟外套','條紋上衣','翻領襯衫','圓領上衣','深色外套','圍巾','胸前口袋','連帽外套','領帶']
 };
 const BREEDS={cat:['中華田園貓','英國短毛貓','美國短毛貓','布偶貓','暹羅貓','波斯貓','緬因貓','斯芬克斯貓','蘇格蘭折耳貓','俄羅斯藍貓','孟加拉貓','異國短毛貓'],dog:['中華田園犬','柴犬','柯基','金毛尋回犬','拉布拉多','哈士奇','邊境牧羊犬','德國牧羊犬','比格犬','臘腸犬','法國鬥牛犬','貴賓犬']};
 const SPECIES=[{id:'human',name:'人類'},{id:'cat',name:'貓'},{id:'dog',name:'狗'}];
 const hash=(seed,k)=>{let n=Math.imul((Number(seed)||0)^Math.imul(k+1,0x9e3779b9),0x85ebca6b);return(n^(n>>>16))>>>0};
 function normalize(p={}){const q={...p,species:p.species||'human',gender:p.gender===1?1:0,breed:Number.isInteger(p.breed)?p.breed:0};for(const k of FIELDS)q[k]=Number.isInteger(p[k])&&p[k]>=0&&p[k]<NAMES[k].length?p[k]:0;return q}
 function parts(seed,gender){const p={species:'human',gender:gender==='女'?1:gender==='男'?0:(seed>>>8)&1};FIELDS.forEach((k,i)=>p[k]=hash(seed,i)%NAMES[k].length);p.hair=seed&15;return p}
 function valid(p){if(!p||!SPECIES.some(s=>s.id===(p.species||'human')))return false;if(p.species==='cat'||p.species==='dog')return Number.isInteger(p.breed)&&p.breed>=0&&p.breed<BREEDS[p.species].length;return [0,1].includes(p.gender)&&FIELDS.every(k=>p[k]===undefined&&['brows','outfit'].includes(k)||Number.isInteger(p[k])&&p[k]>=0&&p[k]<NAMES[k].length)}
 function portrait(canvas,p){return root.IDPortrait.paint(canvas,p)}
 function person(c,x,y,scale,seed,portraitMode=false,pose={}){const p=typeof seed==='object'?normalize(seed):parts(seed,(seed>>>8)&1?'女':'男');return root.IDPortrait.person(c,x,y,scale,p,portraitMode?{}:pose)}
 const api={EMPLOYER,FIELDS,NAMES,BREEDS,SPECIES,normalize,parts,valid,portrait,person};root.IdentityArt=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
''',encoding='utf-8')
print('0.7 appearance schema:8 human fields,96 choices,12 cat and12 dog breeds; legacy humans accepted.')
