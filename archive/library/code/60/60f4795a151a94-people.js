(function(){
 'use strict';
 const pools={
  CN:{region:'中國',names:['王偉','李娜','張強','劉敏','陳軍','楊靜','趙磊','黃婷','周勇','吳麗','徐明','孫芳','馬超','胡霞','郭斌','何娟','林健','高玲','梁平','鄭萍','羅強','宋梅','謝華','唐燕']},
  JP:{region:'日本',names:['佐藤健一','鈴木美咲','高橋直樹','田中裕子','渡邊浩','伊藤真由美','山本大輔','中村惠子','小林正人','加藤由美','吉田誠','山田智子']},
  KR:{region:'韓國',names:['金民俊','李智恩','樸正浩','崔秀珍','鄭俊浩','姜敏智','趙英洙','尹惠珍','張成民','林素英','韓智勳','吳美京']},
  EN:{region:'英國 / 美國',names:['James Miller','Sarah Wilson','Michael Brown','Emily Davis','Daniel Taylor','Laura Thompson','David Clark','Anna Harris','Robert Martin','Emma White','John Walker','Olivia Lewis']},
  EU:{region:'法國 / 德國',names:['Thomas Müller','Anna Schmidt','Lukas Weber','Julia Fischer','Marc Dubois','Claire Martin','Pierre Bernard','Sophie Laurent','Paul Schneider','Marie Keller','Nicolas Petit','Lisa Wagner']},
  RU:{region:'俄羅斯',names:['Алексей Иванов','Анна Смирнова','Дмитрий Петров','Елена Соколова','Сергей Кузнецов','Ольга Попова','Иван Волков','Мария Павлова','Михаил Орлов','Ирина Морозова','Николай Васильев','Татьяна Лебедева']}
 };
 const key='night-dispensary-people-v3';let saved;try{saved=JSON.parse(localStorage.getItem(key))}catch{}
 if(!Array.isArray(saved)||saved.length!==window.CASES.length){const used=new Set(),regions=Object.keys(pools);saved=window.CASES.map((c,i)=>{const region=regions[i%regions.length],p=pools[region],names=p.names.filter((_,j)=>j%2===(c.gender==='女'?1:0));let name=names[Math.floor(Math.random()*names.length)];while(used.has(name))name=names[Math.floor(Math.random()*names.length)];used.add(name);return{name,region:p.region,avatar:Math.floor(Math.random()*100000)}});try{localStorage.setItem(key,JSON.stringify(saved))}catch{}}
 window.CASES.forEach((c,i)=>{const p=saved[i];if(!p||typeof p.name!=='string')return;c.name=p.name;c.region=p.region;c.avatar=p.avatar;c.rxName=c.issue==='identity'?saved[(i+1)%saved.length].name:undefined;if(c.issue==='identity'){c.extra='檔案姓名：'+c.name+'；單據姓名：'+c.rxName;c.note='調配單姓名：'+c.rxName+'。請與檔案核對。';c.quote='單據上的名字，好像不是我的。';c.reply='我的名字是'+c.name+'，請幫我核對檔案。'}});
 window.PATIENT_NAME_POOLS=pools;
})();
