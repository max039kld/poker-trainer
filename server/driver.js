/* ===== серверная логика стола (общая для сервера и тестов) ===== */
const TURN_MS=30000,AWAY_MS=4000,EVKEEP=80;
function hSer(H){const idx=x=>x?H.S.indexOf(x):-1;return {...H,S:H.S.map(x=>{const {pl,...r}=x;return r;}),pre:H.pre.map(idx),toAct:idx(H.toAct),aggr:idx(H.aggr)};}
function hDes(o,seats){const S=o.S.map(x=>({...x,pl:seats.find(p=>p.id===x.id)}));return {...o,S,pre:o.pre.map(i=>S[i]),toAct:o.toAct>=0?S[o.toAct]:null,aggr:o.aggr>=0?S[o.aggr]:null};}
function tNew(code,host,hostName,cfg){
  cfg={mode:cfg.mode==='pf'?'pf':'full',n:Math.max(2,Math.min(8,cfg.n|0||6)),st:[15,25,50,100].includes(+cfg.st)?+cfg.st:50,lv:[5,10,15,20].includes(+cfg.lv)?+cfg.lv:10,bots:cfg.bots!==false};
  return {code,host,cfg,status:'lobby',seats:[{id:0,uid:host,nm:hostName,bot:false,stack:0,out:false,away:0}],btnId:0,hn:0,lvl:0,H:null,ev:[],seq:0,deadline:0,nextAt:0,places:[],holes:{}};}
function emit(T,e){T.seq++;e.s=T.seq;T.ev.push(e);if(T.ev.length>EVKEEP)T.ev=T.ev.slice(-EVKEEP);T.batch=(T.batch||0)+1;if(e.t!=='act'||e.bot)T.animMs=(T.animMs||0)+(e.t==='deal'?900:e.t==='show'?1500:e.t==='end'?2000:e.t==='hand'?900:550);}
function tJoin(T,uid,nm){if(T.seats.some(p=>p.uid===uid))return 'ok';if(T.status!=='lobby')return 'Игра уже идёт';if(T.seats.length>=T.cfg.n)return 'Стол заполнен';
  const id=Math.max(-1,...T.seats.map(p=>p.id))+1;T.seats.push({id,uid,nm,bot:false,stack:0,out:false,away:0});return 'ok';}
function tAddBot(T){if(T.status!=='lobby'||T.seats.length>=T.cfg.n)return 'Нет места';const used=new Set(T.seats.map(p=>p.nm)),b=BOTS.find(b=>!used.has(b[0]))||BOTS[0];
  const id=Math.max(-1,...T.seats.map(p=>p.id))+1;T.seats.push({id,uid:null,nm:b[0],sty:b[1],bot:true,stack:0,out:false,away:0});return 'ok';}
function tRemove(T,id){if(T.status!=='lobby')return 'Игра уже идёт';const p=T.seats.find(p=>p.id===id);if(!p||p.uid===T.host)return 'Нельзя';T.seats=T.seats.filter(q=>q!==p);return 'ok';}
function tLeave(T,uid){const p=T.seats.find(p=>p.uid===uid);if(!p)return 'ok';if(T.status==='lobby'){if(uid===T.host)return 'host';T.seats=T.seats.filter(q=>q!==p);return 'ok';}p.left=true;p.away=9;return 'ok';}
function tStart(T,now){if(T.status!=='lobby')return 'Уже начато';if(T.cfg.bots)while(T.seats.length<T.cfg.n)tAddBot(T);if(T.seats.length<2)return 'Нужно хотя бы 2 игрока';
  T.seats.forEach(p=>{p.stack=T.cfg.st*100;p.out=false;});T.status='play';T.btnId=T.seats[rU(T.seats.length)].id;T.hn=0;T.lvl=0;tHand(T,now);return 'ok';}
function tAlive(T){return T.seats.filter(p=>!p.out);}
function tHand(T,now){T.hn++;if(T.hn>1&&(T.hn-1)%T.cfg.lv===0)T.lvl++;const sl=T.seats;let i=sl.findIndex(p=>p.id===T.btnId);do{i=(i+1)%sl.length;}while(sl[i].out);T.btnId=sl[i].id;
  const al=tAlive(T),BB=BLV[Math.min(BLV.length-1,T.lvl)],ante=Math.round(BB*.125*al.length/10)*10;
  const H=hNew(al,T.btnId,BB,ante,T.cfg.mode==='pf',cshuffle([...Array(52).keys()]));T.Hx=H;T.holes={};
  H.S.forEach(x=>{if(x.pl.uid)T.holes[x.pl.uid]=x.cards.slice();});
  emit(T,{t:'hand',hn:T.hn,btn:T.btnId,BB,ante,pf:H.pf,lvl:T.lvl,pl:al.map(p=>({id:p.id,stack:p.stack}))});T.nextAt=0;tAdvance(T,now);}
function tShow(T,H){H.shown=true;const c={};hLive(H).forEach(x=>{x.show=true;c[x.id]=x.cards.slice();});emit(T,{t:'show',c});}
function tAdvance(T,now){const H=T.Hx;
  for(let guard=0;guard<400;guard++){
    if(H.over)return tSettle(T,now);
    if(H.roundDone){hCollect(H);if(hRunout(H)&&!H.shown)tShow(T,H);if(H.street===3){H.over=true;continue;}const b0=H.board.length;hDeal(H);emit(T,{t:'deal',c:H.board.slice(b0)});
      if(H.shown)H.roundDone=true;else{H.toAct=hNext(H,-1);if(!H.toAct)H.roundDone=true;}continue;}
    const x=H.toAct;if(!x){H.roundDone=true;continue;}
    if(H.pf&&H.street>0){hAct(H,x,'check');emit(T,{t:'act',id:x.id,a:'check',bot:1});continue;}
    if(x.pl.bot){const d=botDecide(H,x);hAct(H,x,d.type,d.to);emit(T,{t:'act',id:x.id,a:d.type,to:d.to,bot:1});continue;}
    T.deadline=now+(T.animMs||0)+(x.pl.away>=2?AWAY_MS:TURN_MS);return;}
  throw new Error('loop');}
function tSettle(T,now){const H=T.Hx;if(H.S.some(x=>x.bet))hCollect(H);const live=hLive(H);
  if(live.length>1){while(H.board.length<5){const b0=H.board.length;hDeal(H);emit(T,{t:'deal',c:H.board.slice(b0)});}if(!H.shown)tShow(T,H);}
  const {win}=hPots(H),w={};H.S.forEach(x=>{const v=win.get(x)||0;x.won=v;if(v)w[x.id]=v;x.pl.stack=x.stack+v;});
  const busted=T.seats.filter(p=>!p.out&&p.stack<=0),left=tAlive(T).length;
  busted.sort((a,b)=>{const sa=H.S.find(x=>x.pl===a),sb=H.S.find(x=>x.pl===b);return (sb?sb.tot:0)-(sa?sa.tot:0);}).forEach((p,i)=>{p.out=true;p.place=left-i;T.places.push({id:p.id,place:p.place});});
  const al=tAlive(T),humans=al.filter(p=>!p.bot&&!p.left);
  emit(T,{t:'end',w,out:busted.map(p=>({id:p.id,place:p.place}))});T.deadline=0;
  if(al.length===1||humans.length===0){al.slice().sort((a,b)=>b.stack-a.stack).forEach((p,i)=>{p.place=i+1;T.places.push({id:p.id,place:i+1});});T.status='over';emit(T,{t:'over'});return;}
  T.nextAt=now+(T.animMs||0)+2500;}
/* действие игрока */
function tAct(T,uid,type,to,now){if(T.status!=='play'||!T.Hx||T.Hx.over||T.nextAt)return 'Сейчас не твой ход';const x=T.Hx.toAct;if(!x||x.pl.uid!==uid)return 'Сейчас не твой ход';
  if(!['fold','check','call','raise','allin'].includes(type))return 'Неверное действие';x.pl.away=0;hAct(T.Hx,x,type,to);emit(T,{t:'act',id:x.id,a:type,to});tAdvance(T,now);return 'ok';}
/* таймер: автоход или следующая раздача */
function tTick(T,now){if(T.status!=='play')return 'idle';
  if(T.nextAt){if(now<T.nextAt)return 'wait';tHand(T,now);return 'ok';}
  const H=T.Hx,x=H&&H.toAct;if(x&&!x.pl.bot&&now>=T.deadline){const L=hLegal(H,x),a=L.check?'check':'fold';x.pl.away=(x.pl.away||0)+1;hAct(H,x,a);emit(T,{t:'act',id:x.id,a,auto:1});tAdvance(T,now);return 'ok';}
  return 'wait';}
/* сохранение */
function tSave(T){const o={...T};delete o.Hx;delete o.batch;delete o.animMs;o.H=T.Hx?hSer(T.Hx):null;return o;}
function tLoad(o){const T={...o};T.Hx=o.H?hDes(o.H,T.seats):null;delete T.H;return T;}
/* публичная часть: без колоды и без закрытых карт */
function tPub(T){let H=null;if(T.Hx){const h=hSer(T.Hx);delete h.deck;h.S=h.S.map(x=>({...x,cards:x.show?x.cards:[-1,-1],eq:undefined}));H=h;}
  const toActUid=T.Hx&&T.Hx.toAct?T.Hx.toAct.pl.uid:null;
  return {code:T.code,host:T.host,cfg:T.cfg,status:T.status,seats:T.seats.map(p=>({id:p.id,uid:p.uid,nm:p.nm,bot:p.bot,sty:p.sty,stack:p.stack,out:p.out,place:p.place,away:p.away,left:!!p.left})),btnId:T.btnId,hn:T.hn,lvl:T.lvl,H,ev:T.ev,seq:T.seq,deadline:T.deadline,nextAt:T.nextAt,places:T.places,toActUid,now:Date.now()};}
