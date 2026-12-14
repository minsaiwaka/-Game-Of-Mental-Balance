(function(root){
 'use strict';
 const palette=[
  ['#c45043','#692a3b','#f19372'],['#7961b4','#3b2d70','#a995d5'],
  ['#117d84','#1b434f','#75c4b8'],['#bc7d25','#795014','#e9bd58'],
  ['#3f80ac','#28487c','#83beda'],['#517941','#314d2e','#a4bd6e'],
  ['#ba547e','#6a3d64','#e895b1'],['#b76138','#813820','#efa76a'],
  ['#6076bd','#313f81','#a1b8ea'],['#338a6b','#255549','#7fd0a1']
 ];
 const cache=new Map();
 function material(p){
  const hash=[...String(p.strengthFamily||p.inn)].reduce((n,c)=>Math.imul(n^c.codePointAt(0),16777619)>>>0,2166136261);
  const variant=p.sku!==p.inn?Math.round((Number(p.strengthValue)||0)*2)%7:0;
  return palette[(hash+variant)%palette.length];
 }
 function render(c,p,locale){
  const [base,shadow,highlight]=material(p);
  const poly=(pts,color)=>{c.beginPath();pts.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x,y));c.closePath();c.fillStyle=color;c.fill()};
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  const ellipse=(x,y,rx,ry,color)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*Math.PI);c.fillStyle=color;c.fill()};
  const write=(s,x,y,w,size,color)=>{
   c.font=size+'px BestTenDOT,ArkPixel,FusionPixel,monospace';c.fillStyle=color;
   c.fillText(String(s??''),x,y,w);
  };
  const english=p.enLabel||p.inn,translated=root.L10n?.text(p.name,locale)||p.name;
  function label(x,y,w,h){
   rect(x,y,w,h,'#ecead8');
   rect(x,y,w,8,base);
   rect(x+w-6,y,6,h,highlight);
   const name=locale==='en'?english:translated;
   write(name,x+6,y+25,w-16,14,'#17272a');
   const strengthY=locale==='en'?y+44:y+52;
   if(locale!=='en')write(english,x+6,y+39,w-16,11,'#33464a');
   write(root.L10n?.text(p.strengthLabel,locale)||p.strengthLabel,x+6,strengthY,w-16,11,'#17272a');
  }
  ellipse(123,147,81,15,'rgba(19,36,42,0.12)');
  ellipse(123,146,68,10,'rgba(19,36,42,0.19)');
  if(p.form==='bottle'||p.form==='oral-vial'){
   const vial=p.form==='oral-vial',left=vial?81:71,right=vial?157:166,top=vial?45:49;
   poly([[left+10,top],[right-10,top],[right,top+18],[right,131],[right-13,145],[left+12,145],[left,130],[left,top+18]],shadow);
   poly([[left+10,top+5],[right-17,top+5],[right-10,top+20],[right-10,133],[left+14,136],[left+7,130],[left+7,top+20]],base);
   poly([[left+12,top+13],[left+21,top+7],[left+22,133],[left+13,135]],highlight);
   ellipse(119,top,34,6,base);
   rect(93,top-17,52,16,shadow);ellipse(119,top-16,26,5,highlight);
   for(let i=96;i<145;i+=5)rect(i,top-15,1,12,base);
   label(left+8,72,right-left-17,59);
  }else if(p.form==='blister'){
   poly([[33,44],[155,30],[201,56],[191,122],[58,134],[22,112]],'#64767b');
   poly([[34,41],[154,26],[197,52],[185,117],[56,130],[20,107]],'#c7d1cb');
   poly([[34,41],[154,26],[197,52],[68,67]],'#e2e7de');
   for(let y=0;y<2;y++)for(let x=0;x<4;x++){
    const px=47+x*31+y*8,py=60-x*2+y*26;
    ellipse(px+2,py+3,11,9,'#85999b');ellipse(px,py,11,8,'#e7e9dc');ellipse(px,py,8,5,base);ellipse(px-2,py-2,5,2,highlight);
   }
   poly([[51,105],[203,97],[216,105],[216,146],[51,154]],shadow);
   label(51,95,153,58);
  }else{
   const long=p.form==='capsule',left=long?37:46,right=long?189:178,top=long?67:53,bottom=long?134:145;
   poly([[left,top],[left+26,top-19],[right+25,top-19],[right,top]],highlight);
   poly([[right,top],[right+25,top-19],[right+25,bottom-19],[right,bottom]],shadow);
   rect(left,top,right-left,bottom-top,base);
   poly([[right+3,top+10],[right+20,top-3],[right+20,top+13],[right+3,top+27]],base);
   if(long){rect(left+7,top+3,right-left-14,3,highlight)}
   label(left+4,top+7,right-left-8,bottom-top-11);
   if(!long)rect(left+5,bottom-8,26,4,highlight);
  }
 }
 function url(p){
  if(!p)return '';
  const locale=root.L10n?.locale||'zh-Hant',key=p.sku+'/'+locale;
  if(cache.has(key))return cache.get(key);
  const canvas=root.document.createElement('canvas');canvas.width=240;canvas.height=168;
  render(canvas.getContext('2d'),p,locale);
  const result=canvas.toDataURL('image/png');
  if(cache.size>=210)cache.clear();
  cache.set(key,result);
  return result;
 }
 const api={url,material,render};
 root.PackageArt=api;
 if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
