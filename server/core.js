const R='23456789TJQKA',SG='♠♥♦♣';
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const r1=x=>Math.round(x*10)/10,rk=(k,p)=>`${kn(k)}: из 100 рук сильнее неё примерно ${Math.max(0,Math.round(p)-1)}`,pl=(n,a,b,c)=>{const m=n%10,h=n%100;return m===1&&h!==11?a:m>=2&&m<=4&&(h<12||h>14)?b:c;},fm=x=>String(r1(x)).replace('.',','),pc=x=>Math.round(x);
const rname=r=>r===8?'10':R[r];
const clone=o=>JSON.parse(JSON.stringify(o));
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const wpick=(l,w)=>{let t=w.reduce((a,b)=>a+b,0);if(t<=0)return pick(l);let x=Math.random()*t;for(let i=0;i<l.length;i++){x-=w[i];if(x<=0)return l[i];}return l[l.length-1];};
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>ymd(new Date());
const HANDS=[];
for(let i=12;i>=0;i--)for(let j=i;j>=0;j--){if(i===j)HANDS.push(R[i]+R[j]);else HANDS.push(R[i]+R[j]+'s',R[i]+R[j]+'o');}
const kInfo=k=>{const hi=R.indexOf(k[0]),lo=R.indexOf(k[1]);return{hi,lo,pair:hi===lo,su:k[2]==='s'};};
const nCombo=k=>k.length===2?6:k[2]==='s'?4:12;
const BASE=[30,32.3,33,33.8,34,35,37,39.5,42,44.5,47,50.2,55],STEP=[1.4,1.4,1.4,1.4,1.4,1.4,1.4,1.35,1.3,1.25,1.2,1.1,.94];
function eqS(k){const{hi,lo,pair,su}=kInfo(k);if(pair)return 50.3+2.9*hi;const gap=hi-lo-1;let c=gap===0?1.2:gap===1?.6:gap===2?.2:0;if(hi>=10)c*=.5;return BASE[hi]+STEP[hi]*lo+c+(su?2.8+(gap<=1?.4:0):0);}
function plS(k){const{hi,lo,pair,su}=kInfo(k);let v=eqS(k);if(pair)return v+3;const gap=hi-lo-1;if(su)v+=2.2;if(gap===0)v+=1.5;else if(gap===1)v+=.7;if(!su&&lo<=5&&hi>=9)v-=1.5;return v;}
function pctMap(f){const a=HANDS.map(k=>[k,f(k)]).sort((x,y)=>y[1]-x[1]),m={};let cum=0;for(const[k]of a){const n=nCombo(k);m[k]=(cum+n/2)/1326*100;cum+=n;}return m;}
const PA=pctMap(eqS),PP=pctMap(plS);
function combos(k){const{hi,lo,pair,su}=kInfo(k),o=[];for(let a=0;a<4;a++)for(let b=0;b<4;b++){if(pair){if(a<b)o.push([hi*4+a,lo*4+b]);}else if(su?a===b:a!==b)o.push([hi*4+a,lo*4+b]);}return o;}
const kOf=(a,b)=>{let x=a>>2,y=b>>2;if(x===y)return R[x]+R[y];const s=(a&3)===(b&3);if(x<y)[x,y]=[y,x];return R[x]+R[y]+(s?'s':'o');};
const deal=k=>{const c=pick(combos(k));return Math.random()<.5?c:[c[1],c[0]];};
const rCache={};
function rangeC(X){const key=Math.max(1,Math.round(X));if(rCache[key])return rCache[key];const o=[];for(const k of HANDS)if(PA[k]<=key)o.push(...combos(k));return rCache[key]=o;}
function kn(k){const i=kInfo(k);if(i.pair)return 'Пара '+rname(i.hi)+rname(i.hi);return rname(i.hi)+rname(i.lo)+(i.su?' одномастные':' разномастные');}
const cs=c=>rname(c>>2)+SG[c&3];
function sh(m){const mm=(m<<1)|((m>>12)&1);for(let t=13;t>=4;t--)if(((mm>>(t-4))&31)===31)return t-1;return -1;}
function ev(cards){const rc=new Array(13).fill(0),sc=[0,0,0,0],sm=[0,0,0,0];let all=0;
for(const c of cards){const r=c>>2,s=c&3;rc[r]++;sc[s]++;sm[s]|=1<<r;all|=1<<r;}
const enc=(cat,ks)=>{let k=0;for(let i=0;i<5;i++)k=k*13+(ks[i]||0);return cat*1e6+k;};
let f=-1;for(let s=0;s<4;s++)if(sc[s]>=5)f=s;
if(f>=0){const h=sh(sm[f]);if(h>=0)return enc(8,[h]);}
const q=[],t=[],p=[],sg=[];for(let r=12;r>=0;r--){if(rc[r]===4)q.push(r);else if(rc[r]===3)t.push(r);else if(rc[r]===2)p.push(r);else if(rc[r]===1)sg.push(r);}
if(q.length){const k=[...t,...p,...sg].sort((a,b)=>b-a)[0];return enc(7,[q[0],k||0]);}
if(t.length&&(t.length>1||p.length)){const pp=Math.max(t.length>1?t[1]:-1,p.length?p[0]:-1);return enc(6,[t[0],pp]);}
if(f>=0){const ks=[];for(let r=12;r>=0&&ks.length<5;r--)if(sm[f]>>r&1)ks.push(r);return enc(5,ks);}
const h=sh(all);if(h>=0)return enc(4,[h]);
if(t.length)return enc(3,[t[0],...sg.slice(0,2)]);
if(p.length>=2){const k=[...p.slice(2),...sg].sort((a,b)=>b-a)[0];return enc(2,[p[0],p[1],k||0]);}
if(p.length)return enc(1,[p[0],...sg.slice(0,3)]);
return enc(0,sg.slice(0,5));}
function equity(hand,range,board=[],it=2500){const used=new Set([...hand,...board]);const rc=range.filter(v=>!used.has(v[0])&&!used.has(v[1]));if(!rc.length)return 50;const deck=[];for(let c=0;c<52;c++)if(!used.has(c))deck.push(c);const need=5-board.length,pk=[];let w=0;
for(let i=0;i<it;i++){const v=rc[(Math.random()*rc.length)|0];pk.length=0;while(pk.length<need){const c=deck[(Math.random()*deck.length)|0];if(c===v[0]||c===v[1]||pk.includes(c))continue;pk.push(c);}const bb=board.concat(pk),a=ev(hand.concat(bb)),b=ev(v.concat(bb));w+=a>b?1:a===b?.5:0;}
return w/it*100;}
const fullDeck=()=>shuffle([...Array(52).keys()]);
const MON={2:'две пары',3:'сет или трипс',4:'стрит',5:'флеш',6:'фулл-хаус',7:'каре',8:'стрит-флеш'};
const CN={overpair:'оверпара (пара выше всех карт стола)',tpgk:'топ-пара с хорошим кикером',tpwk:'топ-пара со слабым кикером',mid:'средняя пара',low:'слабая пара',pairdraw:'пара плюс дро',combo:'комбо-дро (флеш-дро и стрит-дро)',fd:'флеш-дро',oesd:'двухстороннее стрит-дро',gut:'гатшот (стрит-дро в одну карту)',over:'нет пары, но есть карта выше стола',air:'ничего: ни пары, ни дро',ahigh:'нет пары, только туз'};
function classify(h,b){const all=h.concat(b),hc=Math.floor(ev(all)/1e6),bc=Math.floor(ev(b)/1e6);
const br=b.map(c=>c>>2),ub=[...new Set(br)].sort((x,y)=>y-x),top=ub[0],r=[h[0]>>2,h[1]>>2].sort((x,y)=>y-x),pk=r[0]===r[1],bs=new Set(br),river=b.length>=5;
let cat=null,pair=null;
if(hc>=4&&hc>bc)cat='monster';
else if(hc===3&&bc<3&&(pk?bs.has(r[0]):(bs.has(r[0])||bs.has(r[1]))))cat='monster';
else if(hc===2&&!pk&&bs.has(r[0])&&bs.has(r[1])&&bc===0)cat='monster';
if(!cat){if(pk){if(r[0]>top)pair='overpair';else if(ub.length>1&&r[0]>ub[1])pair='mid';else pair='low';}
else{const m=r.filter(x=>bs.has(x));if(m.length){const mr=m[0],o=r[0]===mr?r[1]:r[0];if(mr===top)pair=(o>=9)?'tpgk':'tpwk';else if(mr===ub[1])pair='mid';else pair='low';}}}
let fd=false,sd=null,outs=0;
if(!river){for(let s=0;s<4;s++){const a=h.filter(c=>(c&3)===s),bn=b.filter(c=>(c&3)===s).length;if(a.length+bn===4&&(a.length===2||(a.length===1&&(a[0]>>2)>=11)))fd=true;}
let am=0,bm=0;all.forEach(c=>am|=1<<(c>>2));b.forEach(c=>bm|=1<<(c>>2));
if(sh(am)<0){let n=0;for(let x=0;x<13;x++){if(am>>x&1)continue;if(sh(am|1<<x)>=0&&sh(bm|1<<x)<0)n++;}sd=n>=2?'oesd':n===1?'gut':null;}
outs=(fd?9:0)+(sd==='oesd'?8:sd==='gut'?4:0)-(fd&&sd?(sd==='oesd'?2:1):0);}
if(!cat){if(pair)cat=outs>=8?'pairdraw':pair;else if(outs>=12)cat='combo';else if(fd)cat='fd';else if(sd==='oesd')cat='oesd';else if(sd==='gut')cat='gut';else if(!river&&(r[1]>top||(r[0]===12&&r[0]>top)))cat='over';else if(river&&r[0]===12)cat='ahigh';else cat='air';}
return{cat,hc,outs,fd,sd,pair};}
function hdesc(c){if(c.cat==='monster')return 'очень сильная рука — '+MON[c.hc];let s=CN[c.cat];if(c.outs&&!['combo','fd','oesd','gut'].includes(c.cat))s+=` (${c.outs} аутов)`;if(['combo','fd','oesd','gut'].includes(c.cat))s+=` — ${c.outs} аутов`;return s;}
function texture(b){const sc=[0,0,0,0];b.forEach(c=>sc[c&3]++);const ms=Math.max(...sc),rs=b.map(c=>c>>2).sort((x,y)=>y-x),paired=new Set(rs).size<rs.length,spread=rs[0]-rs[rs.length-1];
if(ms===3)return 'wet';if(!paired&&ms===2&&spread<=5)return 'wet';if(!paired&&spread<=4&&rs[0]<=9)return 'wet';
if(ms===1&&rs[0]>=10&&(paired||(rs[0]-rs[1]>=3&&rs[1]-rs[2]>=2)))return 'dry';return 'mid';}
function scary(b){const sc=[0,0,0,0];b.forEach(c=>sc[c&3]++);if(Math.max(...sc)>=3)return 'flush';let m=0;b.forEach(c=>m|=1<<(c>>2));const mm=(m<<1)|((m>>12)&1);for(let t=4;t<=13;t++){let n=0;for(let j=0;j<5;j++)if(mm>>(t-j)&1)n++;if(n>=4)return 'straight';}return '';}
function dealPost(nb,cats,lim,chk){for(let t=0;t<6000;t++){const d=fullDeck(),hand=[d[0],d[1]];if(PP[kOf(hand[0],hand[1])]>lim)continue;const board=d.slice(2,2+nb);if(chk&&!chk(board))continue;const c=classify(hand,board);if(!cats.includes(c.cat))continue;return{hand,board,c};}return null;}
const bstr=b=>b.map(cs).join(' ');
const POS={6:['UTG','HJ','CO','BTN','SB','BB'],8:['UTG','UTG+1','MP','HJ','CO','BTN','SB','BB']};
const PD={UTG:'первый после блайндов','UTG+1':'второй после блайндов',MP:'середина стола',HJ:'за два места до кнопки',CO:'катофф, перед кнопкой',BTN:'кнопка, ходишь последним',SB:'малый блайнд',BB:'большой блайнд'};
const behind=(p,N)=>N-1-POS[N].indexOf(p);
const grp=n=>n>=4?'early':n===3?'mid':n===2?'late':'sb';
const PT={1:[85,65,55,48],2:[60,45,37,31],3:[45,33,27,22],4:[37,26,21,17],5:[30,21,17,14],6:[25,18,14,11],7:[22,16,12,10]},PS=[5,8,11,14];
function pushPct(n,s){const t=PT[Math.min(7,Math.max(1,n))];if(s<=5)return Math.min(100,t[0]+(5-s)*6);if(s>=14)return Math.max(t[3]*.6,t[3]-(s-14)*1.2);for(let i=0;i<3;i++)if(s<=PS[i+1]){const f=(s-PS[i])/(PS[i+1]-PS[i]);return t[i]+(t[i+1]-t[i])*f;}return t[3];}
const OP={1:45,2:48,3:30,4:22,5:17,6:14,7:12};
const openPct=n=>OP[Math.min(7,Math.max(1,n))];
const DEEP={hyper:[20,60],turbo:[25,90],classic:[30,150]};
const pot0=N=>N*.125;
function posByGrp(N,g,excl=[]){const P=POS[N].filter(p=>p!=='BB'&&!excl.includes(p)),c=P.filter(p=>grp(behind(p,N))===g);return pick(c.length?c:P);}
function mkSeats(N,hp,hs){return POS[N].map(p=>({p,s:p===hp?hs:Math.max(3,r1(hs*rnd(.5,1.7))),b:p==='SB'?.5:p==='BB'?1:0,f:false,ai:false}));}
const stg=hs=>hs>=40?'глубокий стек':hs>=25?'средний стек':hs>=15?'короткий стек':'олл-ин или пас';
const OPT={fold:['Пас',0],check:['Чек',0],limp:['Лимп',1],call:['Колл',1],raise:['Рейз',2],b33:['Ставка 1/3 банка',2],b75:['Ставка 3/4 банка',3],allin:['Олл-ин',3]};
const op=(id,l)=>({id,l:l||OPT[id][0],a:OPT[id][1]});
const ra=(inR,bd,yes,no='fold')=>({cor:[inR?yes:no],ok:bd?[inR?no:yes]:[]});
let QN=0;
const Qm=o=>Object.assign({id:Date.now().toString(36)+(QN++)+Math.random().toString(36).slice(2,5),N:S.set.max,board:[],ok:[],ex:[]},o);
const spr=sk=>Math.max(5,18-12*((S.sk[sk]&&S.sk[sk].m)||0));
function pickNear(m,X,sp,lim=100){if(Math.random()<.8){const c=HANDS.filter(k=>Math.abs(m[k]-X)<=sp&&m[k]<=lim);if(c.length)return pick(c);}for(let t=0;t<200;t++){const d=fullDeck(),k=kOf(d[0],d[1]);if(m[k]<=lim)return k;}return 'AKs';}
const sgn=x=>(x>=0?'+':'−')+fm(Math.abs(x));
function callRangePct(s,late,mult=1){const b=s<=5?30:s<=8?30-(s-5)*3.3:s<=11?20-(s-8)*2:s<=15?14-(s-11)*.75:11;return Math.min(65,b*(late?1.4:1)*mult);}
function pushEV(hand,n,s,posted,N,X,kf){if(kf===undefined)kf=n===1?1:.9;const C=Math.max(3,Math.min(70,X*kf)),pf=Math.pow(1-C/100,n),A=N*.125,potNow=A+1.5,eq=equity(hand,rangeC(C),[],1500)/100,fin=2*s+A+Math.max(0,1.5-posted-1);return pf*potNow+(1-pf)*(eq*fin-(s-posted));}
function evAgree(q,ev,yes){const inR=q.cor.includes(yes),other=inR?'fold':yes;q.ev={fold:0};q.ev[yes]=r1(ev);if((ev>0)!==inR){if(Math.abs(ev)<.5){if(!q.ok.includes(other))q.ok.push(other);q.ex.push('По расчёту ожидаемого выигрыша решение почти равное (разница меньше 0,5 бб), поэтому засчитаны оба варианта.');}else q.ev=null;}else q.ex.push(`${yes==='allin'?'Олл-ин':'Колл'} в среднем даёт ${sgn(ev)} бб по сравнению с пасом (с учётом того, как часто все сбрасывают и как часто ты выигрываешь при колле).`);return q;}
const VLINE=(inR,yes,no,bd)=>(inR?yes:no)+(bd?' Рука на границе диапазона, поэтому второй вариант тоже засчитан.':'');
function callSpot(sk,ctx,vp,sv,hs,X,prem,txt,N=S.set.max,bonus=0){const hp='BB',rng=rangeC(X),eff=Math.min(sv,hs),A=N*.125,dead=vp==='SB'?0:.5,pot=2*eff+A+dead,call=eff-1,needRaw=call/(pot+bonus)*100,need=needRaw+prem;
const want=Math.random()<.5;let k,hand,eq,best=null;for(let t=0;t<12;t++){k=pickNear(PA,Math.min(60,X*.7+4),20,80);hand=deal(k);eq=equity(hand,rng,[],1500);const d=Math.abs(eq-need);if((eq>=need)===want&&d<14){best=[k,hand];break;}if(!best||d<best[2])best=[k,hand,d];}k=best[0];hand=best[1];eq=equity(hand,rng,[],3000);
const seats=mkSeats(N,hp,hs);seats.forEach(x=>{if(x.p!==vp&&x.p!==hp)x.f=true;});const v=seats.find(x=>x.p===vp);v.s=sv;v.b=sv;v.ai=true;
const inR=eq>=need,bd=Math.abs(eq-need)<=2.5,ev=(eq-need)/100*(pot+bonus);
const ex=[txt,bonus?`Ты покрываешь его стек, поэтому при выигрыше заберёшь его баунти — это примерно ${fm(bonus)} бб к банку.`:'',`Он идёт в олл-ин примерно с ${pc(X)}% рук. Твои шансы против этих рук: ${pc(eq)}%.`,prem?`Без пузыря хватило бы ${pc(needRaw)}%. Но вылет сейчас стоит всего приза, поэтому добавляем запас около ${prem}%: нужно примерно ${pc(need)}%.`:`Для выгодного колла нужно ${pc(need)}%: доплачиваешь ${fm(call)} бб, чтобы разыграть банк ${fm(pot)} бб${bonus?` плюс баунти ${fm(bonus)} бб`:''}.`,VLINE(inR,'Шансов хватает — колл.','Шансов не хватает — пас.',bd),`Колл в среднем даёт ${sgn(ev)} бб по сравнению с пасом.`];
return Qm({N,ev:{call:r1(ev),fold:0},sk,ctx,seats,hero:hp,hs,hand,key:k,pot:A,...ra(inR,bd,'call'),nums:{eq:r1(eq),need:r1(need)},bub:sk==='bubble',
text:`${vp} (${PD[vp]}) поставил олл-ин на ${fm(sv)} бб, остальные сбросили. Ты в BB, у тебя ${hs} бб.`,opts:[op('fold'),op('call',`Колл ${fm(call)} бб`)],ex});}
const FR=['1/3 банка','половину банка','3/4 банка','размер банка','полтора банка'];
function flopRule(cat,bi){switch(cat){case'monster':return{cor:['raise'],ok:['call']};case'overpair':case'tpgk':return{cor:['call'],ok:['raise']};case'tpwk':return{cor:['call'],ok:[]};case'pairdraw':return{cor:['call'],ok:['raise']};
case'mid':return bi===0?{cor:['call'],ok:[]}:bi===1?{cor:['call'],ok:['fold']}:{cor:['fold'],ok:[]};case'low':return bi===0?{cor:['fold'],ok:['call']}:{cor:['fold'],ok:[]};
case'combo':return{cor:['raise','call'],ok:[]};case'fd':case'oesd':return{cor:['call'],ok:['raise']};case'gut':return bi===0?{cor:['call'],ok:['fold']}:{cor:['fold'],ok:[]};
case'over':return bi===0?{cor:['call'],ok:['fold']}:bi===1?{cor:['fold'],ok:['call']}:{cor:['fold'],ok:[]};default:return{cor:['fold'],ok:[]};}}
function flopWhy(cat,bi){return{monster:'Очень сильная рука: рейз, чтобы банк рос, пока соперник готов платить. Колл тоже нормален.',overpair:'Сильная пара — колл. Рейз выбивает слабые руки и оставляет только тех, кто тебя бьёт.',tpgk:'Сильная пара — колл. Рейз выбивает слабые руки и оставляет только тех, кто тебя бьёт.',
tpwk:'Топ-пара со слабым кикером — колл, без рейза. Если дальше соперник продолжит крупно, будь готов сбросить.',pairdraw:'Пара и дро — много шансов улучшиться. Колл, рейз тоже хорош.',
mid:['Средняя пара против маленькой ставки — колл: цена низкая.','Средняя пара против половины банка — на грани, колл или пас.','Против ставки 3/4 банка средней пары мало — пас.'][bi],low:bi===0?'Слабая пара почти всегда отстаёт. Против маленькой ставки можно и заколлировать, но пас надёжнее.':'Слабая пара против нормальной ставки — пас.',
combo:'Комбо-дро — почти как готовая рука: больше 50% собрать к риверу. Рейз или колл — оба хороши.',fd:'Сильное дро — колл: часто собираешь руку и выигрываешь крупный банк.',oesd:'Сильное дро — колл: часто собираешь руку и выигрываешь крупный банк.',
gut:bi===0?'Гатшот против маленькой ставки — колл допустим, особенно с картой выше стола.':'Гатшот (4 аута) против нормальной ставки — пас: шансов мало.',over:['С картой выше стола против маленькой ставки — колл: можешь поймать пару.','Против половины банка без пары — на грани, пас надёжнее.','Без пары против крупной ставки — пас.'][Math.min(bi,2)],air:'Ничего нет — пас. Не надо «посмотреть ещё одну карту».'}[cat];}
const RIVMAX={overpair:2,tpgk:2,tpwk:1,mid:0,low:-1,ahigh:-1,air:-2};
function riverRule(cat,bi,sc){if(cat==='monster')return{cor:['call'],ok:bi<=2?['raise']:[]};let m=RIVMAX[cat];if(m===undefined)m=-2;if(sc)m-=1;if(bi<=m)return{cor:['call'],ok:[]};if(bi===m+1)return{cor:['fold'],ok:['call']};return{cor:['fold'],ok:[]};}
const ALLC=['monster','overpair','tpgk','tpwk','mid','low','pairdraw','combo','fd','oesd','gut','over','air'];
function cbetRule(cat,wet){const strong=['monster','overpair','tpgk','tpwk','pairdraw'].includes(cat),draw=['combo','fd','oesd'].includes(cat);
if(!wet){if(cat==='monster')return{cor:['b33'],ok:['check','b75']};return{cor:['b33'],ok:['mid','low','air','over','gut'].includes(cat)?['check']:[]};}
if(strong)return{cor:['b75'],ok:['b33']};if(draw)return{cor:['b75'],ok:['check']};if(cat==='gut'||cat==='over')return{cor:['check'],ok:['b33']};return{cor:['check'],ok:[]};}
function multiRule(cat){if(['monster','overpair','tpgk'].includes(cat))return{cor:['b75'],ok:['b33']};if(cat==='tpwk'||cat==='pairdraw')return{cor:['check'],ok:['b33','b75']};if(cat==='combo')return{cor:['b75'],ok:['check']};if(cat==='fd'||cat==='oesd')return{cor:['check'],ok:['b75']};return{cor:['check'],ok:[]};}
POS[2]=['SB','BB'];
const PH=[[5,88],[8,72],[11,60],[14,50],[20,38]];
function huPush(s){if(s<=5)return Math.min(100,88+(5-s)*3);if(s>=20)return 38;for(let i=0;i<PH.length-1;i++)if(s<=PH[i+1][0]){const[a,x]=PH[i],[b,y]=PH[i+1];return x+(y-x)*(s-a)/(b-a);}return 38;}
function exactEq(h,v,b){const used=new Set([...h,...v,...b]),deck=[];for(let c=0;c<52;c++)if(!used.has(c))deck.push(c);let w=0,n=0;const need=5-b.length,go=bb=>{const x=ev(h.concat(bb)),y=ev(v.concat(bb));w+=x>y?1:x===y?.5:0;n++;};
if(need===2){for(let i=0;i<deck.length;i++)for(let j=i+1;j<deck.length;j++)go(b.concat([deck[i],deck[j]]));}else if(need===1){for(const c of deck)go(b.concat([c]));}else return equity(h,[v],b,6000);return w/n*100;}
function eqOpts(val){const c=Math.max(5,Math.min(95,Math.round(val/5)*5)),vals=[c];for(const o of shuffle([-30,-20,-15,-10,10,15,20,30])){const x=c+o;if(x<3||x>97)continue;if(vals.every(y=>Math.abs(y-x)>=10))vals.push(x);if(vals.length===4)break;}vals.sort((a,b)=>a-b);
return{opts:vals.map(x=>({id:'p'+x,l:'≈ '+x+'%',a:x})),cor:['p'+c],ok:vals.filter(x=>x!==c&&Math.abs(x-val)<=7).map(x=>'p'+x)};}
function muNote(h,v){const a=[h[0]>>2,h[1]>>2].sort((x,y)=>y-x),b=[v[0]>>2,v[1]>>2].sort((x,y)=>y-x),pa=a[0]===a[1],pb=b[0]===b[1];let t;
const pv=(p,o)=>{const over=o.filter(x=>x>p[0]).length;return [over===2?'двух старших карт':over===1?'одной старшей и одной младшей карты':'двух младших карт',over===2?'примерно 55 на 45 — почти «монетка»':over===1?'примерно 70 на 30':'примерно 85 на 15'];};
if(pa&&pb)t=a[0]>b[0]?'Пара против пары помладше — примерно 80 на 20.':'Пара против старшей пары — примерно 20 на 80.';
else if(pa){const[w,r]=pv(a,b);t=`Пара против ${w} — ${r} в пользу пары.`;}
else if(pb){const over=a.filter(x=>x>b[0]).length;t=`Пара у соперника, а у тебя ${over===2?'обе карты старше его пары':over===1?'одна карта старше его пары':'обе карты младше его пары'}: твои шансы ${over===2?'около 45% — почти «монетка»':over===1?'около 30%':'около 15%'}.`;}
else if(a.filter(x=>b.includes(x)).length===1)t='Общая карта: впереди тот, у кого вторая карта (кикер) старше, — примерно 70 на 30.';
else if(Math.min(...a)>Math.max(...b))t='Две старшие карты против двух младших — примерно 60–65 на 35–40.';
else if(Math.min(...b)>Math.max(...a))t='Две младшие карты против двух старших — примерно 35–40 на 60–65.';
else t='Карты вперемешку — обычно около 55 на 45 в пользу того, у кого старшая карта.';
if((h[0]&3)===(h[1]&3)||(v[0]&3)===(v[1]&3))t+=' Одномастность добавляет руке около 2–3%.';return t;}

/* ---------- игра с ботами: турбо-SNG (олл-ин или пас) ---------- */
POS[3]=['BTN','SB','BB'];POS[4]=['CO','BTN','SB','BB'];POS[5]=['HJ','CO','BTN','SB','BB'];POS[7]=['UTG','MP','HJ','CO','BTN','SB','BB'];
/* честное перемешивание: криптогенератор браузера, без смещения */
const rU=n=>{const a=new Uint32Array(1),lim=Math.floor(4294967296/n)*n;let x;do{crypto.getRandomValues(a);x=a[0];}while(x>=lim);return x%n;};
const cshuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rU(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
/* быстрый подсчёт силы руки (даёт те же значения, что ev) */
const RC_=new Int8Array(13);
function evf(c,n){RC_.fill(0);let s0=0,s1=0,s2=0,s3=0,all=0,n0=0,n1=0,n2=0,n3=0;
for(let i=0;i<n;i++){const x=c[i],r=x>>2,s=x&3;RC_[r]++;all|=1<<r;if(s===0){s0|=1<<r;n0++;}else if(s===1){s1|=1<<r;n1++;}else if(s===2){s2|=1<<r;n2++;}else{s3|=1<<r;n3++;}}
const fmk=n0>=5?s0:n1>=5?s1:n2>=5?s2:n3>=5?s3:0;if(fmk){const h=sh(fmk);if(h>=0)return 8e6+h*28561;}
let q=-1,t1=-1,t2=-1,p1=-1,p2=-1,p3=-1,k0=-1,k1=-1,k2=-1,k3=-1,k4=-1;
for(let r=12;r>=0;r--){const v=RC_[r];if(v===4)q=r;else if(v===3){if(t1<0)t1=r;else if(t2<0)t2=r;}else if(v===2){if(p1<0)p1=r;else if(p2<0)p2=r;else if(p3<0)p3=r;}else if(v===1){if(k0<0)k0=r;else if(k1<0)k1=r;else if(k2<0)k2=r;else if(k3<0)k3=r;else if(k4<0)k4=r;}}
const E=(cat,a,b,c_,d,e)=>cat*1e6+(((((a>0?a:0)*13+(b>0?b:0))*13+(c_>0?c_:0))*13+(d>0?d:0))*13+(e>0?e:0));
if(q>=0)return E(7,q,Math.max(t1,p1,k0),0,0,0);if(t1>=0&&(t2>=0||p1>=0))return E(6,t1,Math.max(t2,p1),0,0,0);
if(fmk){const ks=[];for(let r=12;r>=0&&ks.length<5;r--)if(fmk>>r&1)ks.push(r);return E(5,ks[0],ks[1],ks[2],ks[3],ks[4]);}
const h=sh(all);if(h>=0)return E(4,h,0,0,0,0);if(t1>=0)return E(3,t1,k0,k1,0,0);if(p2>=0)return E(2,p1,p2,Math.max(p3,k0),0,0);if(p1>=0)return E(1,p1,k0,k1,k2,0);return E(0,k0,k1,k2,k3,k4);}
/* точные шансы: перебор всех возможных досок, по частям, чтобы не подвешивать экран */
function exactJob(hands,board,done,tok){const used=new Set([...hands.flat(),...board]),deck=[];for(let i=0;i<52;i++)if(!used.has(i))deck.push(i);
const need=5-board.length,k=hands.length,eq=new Float64Array(k),buf=new Int8Array(7),sc=new Float64Array(k),b=board.slice(),D=deck.length;let tot=0;
if(need===0){run1();return done([...eq].map(x=>x*100));}
const idx=[];for(let i=0;i<need;i++)idx.push(i);let fin=false;
function run1(){for(let p=0;p<k;p++){buf[0]=hands[p][0];buf[1]=hands[p][1];for(let j=0;j<5;j++)buf[2+j]=b[j];sc[p]=evf(buf,7);}let m=-1,w=0;for(let p=0;p<k;p++)if(sc[p]>m){m=sc[p];w=1;}else if(sc[p]===m)w++;for(let p=0;p<k;p++)if(sc[p]===m)eq[p]+=1/w;tot++;}
function step(){if(tok&&tok!==GM)return;let n=0;while(!fin&&n<120000){for(let j=0;j<need;j++)b[board.length+j]=deck[idx[j]];run1();n++;let j=need-1;while(j>=0&&idx[j]===D-need+j)j--;if(j<0){fin=true;break;}idx[j]++;for(let t=j+1;t<need;t++)idx[t]=idx[t-1]+1;}
if(fin)done([...eq].map(x=>x/tot*100));else setTimeout(step,0);}step();}
function mcEq(hands,board,it){const used=new Set([...hands.flat(),...board]),deck=[];for(let i=0;i<52;i++)if(!used.has(i))deck.push(i);const k=hands.length,eq=new Float64Array(k),buf=new Int8Array(7),sc=new Float64Array(k),need=5-board.length,b=board.slice(),pk=[];
for(let t=0;t<it;t++){pk.length=0;while(pk.length<need){const c=deck[(Math.random()*deck.length)|0];if(!pk.includes(c))pk.push(c);}for(let j=0;j<need;j++)b[board.length+j]=pk[j];for(let p=0;p<k;p++){buf[0]=hands[p][0];buf[1]=hands[p][1];for(let j=0;j<5;j++)buf[2+j]=b[j];sc[p]=evf(buf,7);}let m=-1,w=0;for(let p=0;p<k;p++)if(sc[p]>m){m=sc[p];w=1;}else if(sc[p]===m)w++;for(let p=0;p<k;p++)if(sc[p]===m)eq[p]+=1/w;}
return [...eq].map(x=>x/it*100);}
function eqVsRanges(hand,ranges,it){const k=ranges.length,buf=new Int8Array(7);let w=0,n=0;for(let t=0;t<it;t++){const used=new Set(hand),hs=[];let okk=true;for(const r of ranges){let v,g=0;do{v=r[(Math.random()*r.length)|0];g++;}while((used.has(v[0])||used.has(v[1]))&&g<30);if(g>=30){okk=false;break;}used.add(v[0]);used.add(v[1]);hs.push(v);}if(!okk)continue;
const bd=[];while(bd.length<5){const c=(Math.random()*52)|0;if(!used.has(c)){used.add(c);bd.push(c);}}const sc=x=>{buf[0]=x[0];buf[1]=x[1];for(let j=0;j<5;j++)buf[2+j]=bd[j];return evf(buf,7);};const me=sc(hand);let best=me,cnt=1,lose=false;for(const v of hs){const s=sc(v);if(s>me){lose=true;break;}if(s===me)cnt++;}n++;if(!lose)w+=1/cnt;}return n?w/n*100:50;}


const BOTS=[['Тихий_Петя','tight','тайтовый: играет только сильные руки'],['Марина_Олл-ин','loose','агрессивная: часто ставит и рейзит'],['Колл_Колыч','station','любит коллировать'],['Грайндер_Саня','std','играет по учебнику'],['Бешеный_Дэн','maniac','маньяк: давит ставками'],['Осторожная_Ира','tight','тайтовая'],['Акула_Вадим','std','играет по учебнику'],['Рыба_Гоша','station','любит коллировать'],['Лёха_Пуш','loose','агрессивный']];
const STY={tight:{pm:.72,ca:5,op:.75,ag:.3,cl:-.04},std:{pm:1,ca:0,op:1,ag:.5,cl:0},loose:{pm:1.35,ca:-3,op:1.3,ag:.7,cl:.03},station:{pm:.9,ca:-11,op:1.25,ag:.2,cl:.12},maniac:{pm:1.8,ca:-7,op:1.7,ag:.9,cl:.06}};
const BLV=[100,150,200,250,300,400,500,600,800,1000,1200,1500,2000,2500,3000,4000,5000,6000,8000,10000,12000,15000,20000,25000,30000,40000,50000,60000,80000,100000,120000,150000,200000];
const PAY={2:[100],3:[100],6:[65,35],8:[50,30,20]};
let GM=null,GSET={mode:'full',n:6,st:50,lv:10,tips:false};
let GSPD=1;const sleep=ms=>new Promise(r=>setTimeout(r,ms*GSPD));
const r10=x=>Math.max(10,Math.round(x/10)*10);

/* ================= ДВИЖОК ХОЛДЕМА =================
   Чистые функции над состоянием раздачи H (без интерфейса), чтобы тот же код
   можно было запускать на сервере для игры с друзьями. */
function hNew(players,btnId,BB,ante,pf,deck){
  // players: живые игроки по кругу стола [{id,stack,...}]; btnId — id игрока на кнопке
  const n=players.length,bi=players.findIndex(p=>p.id===btnId),al=[];for(let i=1;i<=n;i++)al.push(players[(bi+i)%n]);
  const S=al.map(p=>({pl:p,id:p.id,stack:p.stack,bet:0,tot:0,f:false,ai:false,acted:false,noRe:false,cards:[],la:'',lt:'',pfa:'',pos:''}));
  let pre;if(n===2){const bt=S[1];pre=[bt,S[0]];bt.pos='SB';S[0].pos='BB';}else{pre=S.slice(2).concat([S[0],S[1]]);pre.forEach((x,i)=>x.pos=POS[n][i]);}
  const H={S,pre,street:0,board:[],deck:deck.slice(),BB,dead:0,curBet:0,minR:BB,toAct:null,over:false,pf:!!pf,nR:0,aggr:null,log:[]};
  for(let r=0;r<2;r++)for(const x of S)x.cards.push(H.deck.shift());
  const sbS=n===2?pre[0]:S[0],bbS=n===2?pre[1]:S[1];
  hPut(H,sbS,Math.min(sbS.stack,BB/2));hPut(H,bbS,Math.min(bbS.stack,BB));const an=Math.min(bbS.stack,ante);bbS.stack-=an;H.dead=an;if(bbS.stack===0)bbS.ai=true;
  H.curBet=Math.max(...S.map(x=>x.bet));H.toAct=hNext(H,-1);if(!H.toAct)hStreetDone(H);return H;}
function hPut(H,x,a){a=Math.min(a,x.stack);x.stack-=a;x.bet+=a;x.tot+=a;if(x.stack===0)x.ai=true;return a;}
const hOrder=H=>H.street?H.S:H.pre;
const hLive=H=>H.S.filter(x=>!x.f);
const hCanAct=H=>H.S.filter(x=>!x.f&&!x.ai);
function hNeeds(H,x){if(x.f||x.ai)return false;const others=hCanAct(H).filter(y=>y!==x).length;if(others===0&&x.bet>=H.curBet)return false;return !x.acted||x.bet<H.curBet;}
function hNext(H,from){const o=hOrder(H),n=o.length;for(let i=1;i<=n;i++){const x=o[((from<0?-1:from)+i+n)%n];if(hNeeds(H,x))return x;}return null;}
function hLegal(H,x){const toCall=Math.max(0,H.curBet-x.bet),others=hCanAct(H).filter(y=>y!==x).length,maxTo=x.bet+x.stack;
  const L={toCall,fold:toCall>0,check:toCall===0,call:toCall>0?Math.min(toCall,x.stack):0,maxTo,canRaise:!x.noRe&&others>0&&maxTo>H.curBet,minTo:0};
  L.minTo=Math.min(maxTo,H.curBet===0?H.BB:H.curBet+H.minR);
  if(H.pf){if(H.street>0){L.canRaise=false;L.fold=false;L.check=true;L.call=0;}else{L.minTo=maxTo;if(toCall>0&&H.curBet<=H.BB&&!H.S.some(y=>y!==x&&y.ai&&y.bet>x.bet&&(y.pfa==='s'||y.bet<H.BB))){if(L.call<x.stack)L.call=0;}}}
  return L;}
function hAct(H,x,type,to){const L=hLegal(H,x),bb=v=>fm(v/H.BB);let moved=0;
  if(type==='fold'&&!L.fold)type=L.check?'check':'fold';
  if(type==='check'&&!L.check)type=L.call?'call':'fold';
  if(type==='call'&&!L.call)type=L.check?'check':'fold';
  if((type==='raise'||type==='allin')&&!L.canRaise){type=L.call?'call':L.check?'check':'fold';}
  if(type==='fold'){x.f=true;x.la='Пас';x.lt='fold';}
  else if(type==='check'){x.la='Чек';x.lt='check';}
  else if(type==='call'){moved=hPut(H,x,L.call);x.la=x.ai?`Олл-ин ${bb(x.bet)}`:`Колл ${bb(x.bet)}`;x.lt=x.ai?'allin':'call';if(!H.street&&!x.pfa)x.pfa=H.nR?'c':'l';}
  else{if(type==='allin')to=L.maxTo;to=Math.max(L.minTo,Math.min(L.maxTo,Math.round(to)));const wasBet=H.curBet>0;moved=hPut(H,x,to-x.bet);const inc=x.bet-H.curBet;
    if(inc>0){if(inc>=H.minR){H.minR=inc;H.S.forEach(y=>{if(y!==x){y.acted=false;y.noRe=false;}});}else{H.S.forEach(y=>{if(y!==x&&y.acted)y.noRe=true;});}H.curBet=x.bet;H.nR++;H.aggr=x;if(!H.street)x.pfa=H.pf?'s':H.nR>=2?'3':'r';}
    x.la=x.ai?`Олл-ин ${bb(x.bet)}`:wasBet?`Рейз ${bb(x.bet)}`:`Ставка ${bb(x.bet)}`;x.lt=x.ai?'allin':wasBet?'raise':'bet';}
  x.acted=true;H.log.push([H.street,x.pos,x.la]);
  if(hLive(H).length===1){H.toAct=null;H.over=true;return moved;}
  const o=hOrder(H);H.toAct=hNext(H,o.indexOf(x));if(!H.toAct)hStreetDone(H);return moved;}
function hStreetDone(H){H.toAct=null;if(hLive(H).length===1){H.over=true;return;}H.roundDone=true;}
/* собрать ставки и перейти на следующую улицу. Возвращает собранные суммы по игрокам */
function hReturn(H){const bs=H.S.filter(x=>x.bet>0).sort((a,b)=>b.bet-a.bet);if(!bs.length)return null;const top=bs[0],sec=bs[1]?bs[1].bet:0,ex=top.bet-sec;if(ex<=0)return null;
  top.bet-=ex;top.tot-=ex;top.stack+=ex;if(top.stack>0)top.ai=false;if(!top.f)top.la=`Возврат ${fm(ex/H.BB)} бб`;top.ret=(top.ret||0)+ex;return {x:top,ex};}
function hPotList(H){/* банк по слоям: основной + побочные, только собранные фишки */const live=hLive(H),c=x=>x.tot-x.bet;const lv=[...new Set(live.filter(x=>x.ai||x.stack===0).map(c))].concat([Math.max(0,...live.map(c))]).sort((a,b)=>a-b);const out=[];let prev=0,dead=H.dead;
  for(const L of [...new Set(lv)]){if(L<=prev)continue;const amt=H.S.reduce((a,x)=>a+Math.max(0,Math.min(c(x),L)-prev),0)+dead;dead=0;if(amt>0)out.push(amt);prev=L;}const rest=H.S.reduce((a,x)=>a+Math.max(0,c(x)-prev),0);if(rest&&out.length)out[out.length-1]+=rest;return out;}
function hCollect(H){hReturn(H);const col=new Map();H.S.forEach(x=>{if(x.bet)col.set(x,x.bet);x.bet=0;x.acted=false;x.noRe=false;if(!x.f&&!x.ret)x.la='';x.ret=0;});H.curBet=0;H.minR=H.BB;H.nR=H.street?H.nR:H.nR;H.roundDone=false;return col;}
function hDeal(H){const n=H.street===0?3:1;for(let i=0;i<n;i++)H.board.push(H.deck.shift());H.street++;H.nR=0;}
const hRunout=H=>hLive(H).length>=2&&hCanAct(H).length<=1;
function hPots(H){/* делим банк: основной и побочные; возвращает {id: выигрыш} */
  hReturn(H);const live=hLive(H),sc=new Map(),win=new Map();if(live.length===1){win.set(live[0],H.S.reduce((a,x)=>a+x.tot,0)+H.dead);return {win,sc};}
  live.forEach(p=>{const b=new Int8Array(7);b[0]=p.cards[0];b[1]=p.cards[1];for(let j=0;j<5;j++)b[2+j]=H.board[j];sc.set(p,evf(b,7));});
  const lv=[...new Set(live.map(p=>p.tot))].sort((a,b)=>a-b);let prev=0,dead=H.dead;
  for(const L of lv){const amt=H.S.reduce((a,x)=>a+Math.max(0,Math.min(x.tot,L)-prev),0)+dead;dead=0;const el=live.filter(p=>p.tot>=L),best=Math.max(...el.map(p=>sc.get(p))),ws=el.filter(p=>sc.get(p)===best),each=Math.floor(amt/ws.length/10)*10;ws.forEach((w,i)=>win.set(w,(win.get(w)||0)+(i===0?amt-each*(ws.length-1):each)));prev=L;}
  const rest=H.S.filter(x=>x.f).reduce((a,x)=>a+Math.max(0,x.tot-prev),0);if(rest){const top=live.filter(p=>p.tot===prev).sort((a,b)=>sc.get(b)-sc.get(a))[0];win.set(top,(win.get(top)||0)+rest);}
  return {win,sc};}

/* ================= БОТЫ ================= */
function eqBoard(hand,ranges,board,it){const buf=new Int8Array(7);let w=0,n=0;for(let t=0;t<it;t++){const used=new Set([...hand,...board]),hs=[];let ok=true;for(const r of ranges){let v,g=0;do{v=r[(Math.random()*r.length)|0];g++;}while((used.has(v[0])||used.has(v[1]))&&g<40);if(g>=40){ok=false;break;}used.add(v[0]);used.add(v[1]);hs.push(v);}if(!ok)continue;
  const bd=board.slice();while(bd.length<5){const c=(Math.random()*52)|0;if(!used.has(c)){used.add(c);bd.push(c);}}const sc=x=>{buf[0]=x[0];buf[1]=x[1];for(let j=0;j<5;j++)buf[2+j]=bd[j];return evf(buf,7);};const me=sc(hand);let cnt=1,lose=false;for(const v of hs){const s=sc(v);if(s>me){lose=true;break;}if(s===me)cnt++;}n++;if(!lose)w+=1/cnt;}return n?w/n*100:50;}
const PFW={r:20,'3':7,c:32,l:55,s:30,'':70};
function oppRanges(H,x){return hLive(H).filter(y=>y!==x).map(y=>rangeC(PFW[y.pfa]||(y.pos==='BB'?70:40)));}
function behindOf(H,x){const o=H.pre;return o.slice(o.indexOf(x)+1).filter(y=>!y.f);}
function effBB(H,x){const opp=hLive(H).filter(y=>y!==x);return Math.min(x.stack+x.bet,Math.max(...opp.map(y=>y.stack+y.bet),1))/H.BB;}
function shoveX(H,y){const n=H.pre.length,beh=n-1-H.pre.indexOf(y),e=Math.max(1,(y.stack+y.tot)/H.BB);return n===2?huPush(e):pushPct(Math.max(1,beh),e);}
function facingAllin(H,x){return H.S.some(y=>y!==x&&!y.f&&y.ai&&y.bet>x.bet);}
function callEV(H,x,eqp){const L=hLegal(H,x),call=L.call,heroTot=x.tot+call,FP=H.S.reduce((a,y)=>a+Math.min(y.tot,heroTot),0)-x.tot+heroTot+H.dead;return {need:call/FP*100,ev:(eqp/100*FP-call)/H.BB,FP,call};}
function botDecide(H,x){const L=hLegal(H,x),k=kOf(x.cards[0],x.cards[1]),sty=STY[x.pl.sty]||STY.std,BB=H.BB,pot=H.S.reduce((a,y)=>a+y.tot,0)+H.dead,e=effBB(H,x);
  const R=(t,to)=>({type:t,to});
  if(H.street===0){const shovers=H.S.filter(y=>y!==x&&!y.f&&(y.ai||y.pfa==='s')&&y.bet>BB);
    if(L.toCall>0&&(facingAllin(H,x)||H.pf&&shovers.length)){const sh=H.S.filter(y=>y!==x&&!y.f&&y.bet>x.bet);const rs=sh.map((y,i)=>rangeC(Math.max(3,Math.min(100,(y.pfa==='3'?8:shoveX(H,y))*(i?0.55:1)))));const eq=eqVsRanges(x.cards,rs,500),c=callEV(H,x,eq);
      if(eq>=c.need+sty.ca+rnd(-2,2))return R(L.call?'call':'check');return R(L.fold?'fold':'check');}
    const nb=behindOf(H,x).length;
    if(H.pf||(H.nR===0&&e<=15)){if(H.nR===0){const X=Math.min(100,(H.pre.length===2?huPush(e):pushPct(Math.max(1,nb),e))*sty.pm*rnd(.9,1.1));if(PA[k]<=X)return R('allin');return R(L.check?'check':'fold');}}
    if(H.nR===0){const limp=H.S.filter(y=>y!==x&&!y.f&&y.pfa==='l').length,W=Math.min(90,(H.pre.length===2?75:openPct(Math.max(1,nb)))*sty.op*(limp?.7:1)*rnd(.9,1.1));
      if(PP[k]<=W){const to=(H.pre.length===2?2.2:x.pos==='SB'?3:2.2+limp)*BB;return R('raise',r10(to));}
      if(L.check)return R('check');if(x.pl.sty==='station'&&PP[k]<=W+18&&L.toCall<=BB)return R('call');return R('fold');}
    const opener=H.S.find(y=>y.pfa==='r'),bbm=x.pos==='BB',ip=opener&&H.S.indexOf(x)>H.S.indexOf(opener);
    if(H.nR===1){const ow=opener?openPct(Math.max(1,H.pre.length-1-H.pre.indexOf(opener))):30,T=ow*.22*sty.pm,C=ow*(bbm?1.5:ip?.85:.45)*(1+sty.cl*3);
      if(e<=25){const X=Math.min(70,ow*.45+(25-e))*sty.pm;if(PA[k]<=X)return R('allin');if(bbm&&e>18&&PP[k]<=C*.6)return R('call');return R('fold');}
      if(PP[k]<=T)return R('raise',r10(H.curBet*(ip?3:3.6)));if(PP[k]<=C)return R('call');return R('fold');}
    if(PP[k]<=3*sty.pm||k==='AKs'||k==='AKo'&&sty.pm>=1)return e<=40?R('allin'):R('raise',r10(H.curBet*2.3));if(PP[k]<=6&&L.toCall<.25*(x.stack+x.bet))return R('call');return R('fold');}
  /* после флопа */
  if(H.pf)return R('check');
  const eq=eqBoard(x.cards,oppRanges(H,x),H.board,320)/100,opps=hLive(H).length-1,ag=sty.ag,sz=f=>R('raise',r10(Math.min(x.stack+x.bet,f*pot)));
  if(L.toCall===0){if(eq>.72)return Math.random()<.85?sz(rnd(.55,.8)):R('check');if(eq>.55&&Math.random()<.65)return sz(rnd(.33,.55));
    if(H.aggr===x&&opps===1&&H.street===1&&Math.random()<ag*.9)return sz(.33);if(eq<.3&&Math.random()<ag*.18)return sz(.5);return R('check');}
  const need=L.toCall/(pot+L.toCall),drawB=H.street<3?.03:0,hb=H.aggr&&H.aggr.pl&&H.aggr.pl.hero?Math.max(0,Math.min(.12,((H.heroAF==null?.45:H.heroAF)-.45)*.35)):0;
  if(eq>.8&&L.canRaise&&Math.random()<.45+ag*.35)return R('raise',r10(Math.min(x.stack+x.bet,H.curBet*2.7)));
  if(L.canRaise&&H.street<3&&eq>.3&&eq<.5&&Math.random()<ag*.16)return R('raise',r10(Math.min(x.stack+x.bet,H.curBet*2.7)));
  if(L.canRaise&&eq<.22&&L.toCall<pot*.6&&Math.random()<ag*.04+hb*.3)return R('raise',r10(Math.min(x.stack+x.bet,H.curBet*2.8)));
  if(eq>=need-sty.cl-drawB-hb)return R(L.call?'call':'check');if(Math.random()<ag*.05&&L.toCall<pot*.4)return R('call');return R('fold');}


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

export {tNew,tJoin,tAddBot,tRemove,tLeave,tStart,tAct,tTick,tSave,tLoad,tPub};
