const fs=require('fs');const src=fs.readFileSync('core_src.js','utf8')+fs.readFileSync('driver.js','utf8')+fs.readFileSync('mirror.js','utf8');
const E=new Function(src+';return {tNew,tJoin,tAddBot,tStart,tAct,tTick,tSave,tLoad,tPub,hLegal,mFromPub,mApply,hLive};')();
let bad=0,games=0,hands=0;
for(let g=0;g<40;g++){const now0=1e12;let now=now0;
 let T=E.tNew('AB'+g,'u0','Макс',{mode:g%4===0?'pf':'full',n:2+g%7,st:[15,25,50,100][g%4],lv:5,bots:g%3!==0});
 const U=['u0','u1','u2'].slice(0,Math.min(3,T.cfg.n));U.slice(1).forEach((u,i)=>E.tJoin(T,u,'Друг'+i));
 if(E.tStart(T,now)!=='ok'){continue;}
 // зеркала
 const myC=u=>T.holes[u];
 let pub=E.tPub(T);const M={};U.forEach(u=>M[u]=E.mFromPub({...pub,H:null,seq:0},u,null));
 const total=T.seats.length*T.cfg.st*100;
 for(let step=0;step<20000&&T.status==='play';step++){
   T=E.tLoad(JSON.parse(JSON.stringify(E.tSave(T))));
   const H=T.Hx,x=H&&H.toAct;
   if(!T.nextAt&&x&&!x.pl.bot&&Math.random()<.93){const L=E.hLegal(H,x),r=Math.random();const a=r<.25&&L.fold?'fold':r<.6?(L.call?'call':'check'):r<.85&&L.canRaise?'raise':r<.9?'allin':'check';
     const res=E.tAct(T,x.pl.uid,a,L.minTo+Math.random()*(L.maxTo-L.minTo),now);if(res!=='ok'){bad++;console.log('act',res);}}
   else{now+=31000;E.tTick(T,now);}
   // зеркала применяют новые события
   for(const u of U){const m=M[u];for(const e of T.ev){if(e.s<=m.seq)continue;if(e.t==='hand')hands++;E.mApply(m,e,u,T.holes[u]);}
     // сверка
     if(T.Hx&&m.H){const a=T.Hx.S.map(s=>[s.id,s.stack,s.bet,s.f,s.ai].join()),b=m.H.S.map(s=>[s.id,s.stack,s.bet,s.f,s.ai].join());if(a.join('|')!==b.join('|')&&!T.Hx.over&&!T.nextAt){bad++;if(bad<5)console.log('mismatch',g,u,a,b);}
       const ta=T.Hx.toAct&&T.Hx.toAct.id,tb=m.H.toAct&&m.H.toAct.id;if(!T.nextAt&&!T.Hx.over&&ta!==tb&&!(T.Hx.toAct&&false)){bad++;if(bad<5)console.log('toAct',g,ta,tb,T.Hx.street,m.H.street);}}
     // карты на руках у зеркала не видны чужие
     if(m.H){m.H.S.forEach(s=>{if(!s.pl.hero&&!s.show&&s.cards[0]!==-1){bad++;console.log('leak');}});}
   }
   const sum=T.seats.reduce((a,p)=>a+(T.Hx&&!T.nextAt&&T.Hx.S.find(s=>s.pl===p)?0:p.stack),0)+(T.Hx&&!T.nextAt?T.Hx.S.reduce((a,s)=>a+s.stack+s.tot,0)+T.Hx.dead:0);
   if(sum!==total&&!(T.Hx&&T.Hx.over)){bad++;if(bad<8)console.log('chips',g,sum,total);}
   const pb=JSON.stringify(E.tPub(T));if(T.Hx)T.Hx.S.forEach(s=>{if(!s.show&&pb.includes('"cards":['+s.cards.join(',')+']')){bad++;console.log('publeak');}});
 }
 if(T.status!=='over'){bad++;console.log('notover',g,T.hn);}else games++;
 // финальные стеки зеркала совпадают
 for(const u of U){const a=T.seats.map(p=>p.stack).join(),b=M[u].seats.map(p=>p.stack).join();if(a!==b){bad++;console.log('final',g,a,b);}}
}
console.log({games,hands,bad});
