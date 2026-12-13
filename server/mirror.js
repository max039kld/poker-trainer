/* ===== клиентское зеркало стола: применяет события сервера тем же движком ===== */
function mFromPub(pub,myUid,myCards){const seats=pub.seats.map(p=>({...p,hero:p.uid===myUid}));let H=null;
  if(pub.H){H=hDes(JSON.parse(JSON.stringify(pub.H)),seats);H.deck=[];const me=H.S.find(x=>x.pl.hero);if(me&&myCards)me.cards=myCards.slice();}
  return {seats,H,seq:pub.seq,hn:pub.hn,lvl:pub.lvl,btnId:pub.btnId,status:pub.status};}
/* возвращает описание анимации */
function mApply(M,e,myUid,myCards){const H=M.H;
  if(e.t==='hand'){M.seats.forEach(p=>{const q=e.pl.find(y=>y.id===p.id);if(q)p.stack=q.stack;});const al=e.pl.map(q=>M.seats.find(p=>p.id===q.id));
    const nH=hNew(al,e.btn,e.BB,e.ante,e.pf,[...Array(52).keys()]);nH.S.forEach(x=>{x.cards=x.pl.hero&&myCards?myCards.slice():[-1,-1];});nH.deck=[];M.H=nH;M.hn=e.hn;M.lvl=e.lvl;M.btnId=e.btn;M.seq=e.s;return {k:'hand'};}
  if(!H){M.seq=e.s;return {k:'skip'};}
  if(e.t==='act'){const x=H.S.find(y=>y.id===e.id);if(H.roundDone){hCollect(H);}hAct(H,x,e.a,e.to);M.seq=e.s;return {k:'act',x};}
  if(e.t==='show'){for(const id in e.c){const x=H.S.find(y=>y.id===+id);x.cards=e.c[id].slice();x.show=true;}H.shown=true;M.seq=e.s;return {k:'show'};}
  if(e.t==='deal'){let col=null;if(H.S.some(x=>x.bet)||H.roundDone)col=hCollect(H);H.deck=e.c.slice();hDeal(H);H.roundDone=false;if(!H.shown){H.toAct=hNext(H,-1);}else H.toAct=null;M.seq=e.s;return {k:'deal',col,b0:H.board.length-e.c.length};}
  if(e.t==='end'){let col=null;if(H.S.some(x=>x.bet))col=hCollect(H);H.toAct=null;H.over=true;H.S.forEach(x=>{x.won=e.w[x.id]||0;x.pl.stack=x.stack+x.won;});
    (e.out||[]).forEach(o=>{const p=M.seats.find(p=>p.id===o.id);p.out=true;p.place=o.place;});M.seq=e.s;return {k:'end',col};}
  if(e.t==='over'){M.status='over';M.seq=e.s;return {k:'over'};}
  M.seq=e.s;return {k:'skip'};}
