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
