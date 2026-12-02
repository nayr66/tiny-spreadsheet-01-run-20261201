import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const E=c=>({e:c}),isE=v=>!!v?.e,isN=v=>v===+v,isS=v=>v===v+'',isB=v=>v===!!v;
const DV=E('#DIV/0!'),VA=E('#VALUE!'),RF=E('#REF!'),NM=E('#NAME?'),NA=E('#N/A'),NU=E('#NUM!'),CI=E('#CIRC!');
const cr=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
function parse(src){const ts=[];let m,i=0;TOK.lastIndex=0;while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m);
const op=v=>ts[i]?.[5]===v,bin=(nx,ops)=>()=>{let a=nx();while(ts[i]&&ops.includes(ts[i][5]))a=['b',ts[i++][5],a,nx()];return a};
const prim=()=>{const t=ts[i++];if(t[1]!=null)return['l',+t[1]];
if(t[2]!=null)return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]!=null){const p=t[3].replaceAll('$','').split(':').map(cr),a=p[0],b=p[1]??a;
return['g',[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])],!p[1]]}
if(t[4]!=null){const w=t[4].toUpperCase();if(!op('('))return w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['w'];
const args=[];for(i++;!op(')');op(',')&&i++)args.push(cmp());i++;return['f',w,args]}
const e=cmp();i++;return e};
const un=()=>(op('-')||op('+')?['n',ts[i++][5],un()]:prim()),pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a};
const cmp=bin(bin(bin(bin(bin(pct,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);return cmp()}
const EP=Date.UTC(1899,11,30);
function workbook(text){const cells=new Map(),forms=[];
for(const line of text.split('\n')){if(!line)continue;
const[ref,s]=line.split('\t'),[c,r]=cr(ref),x={c,r,ref};
if(s[0]==='=')(x.a=parse(s.slice(1))),forms.push(x);
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells.set(r*32+c,x)}
const names=(n,o)=>n[0]==='g'?o.push(n[1]):n[0]==='p'?names(n[1],o):n[0]==='f'?n[2].forEach(a=>names(a,o)):n[0]==='b'||n[0]==='n'?(names(n[2],o),n[3]&&names(n[3],o)):0;
const deps=new Map(forms.map(f=>{const o=[];names(f.a,o);return[f,forms.filter(g=>o.some(q=>g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3]))]}));
const circ=new Set(forms.filter(f=>{const s=new Set(),go=g=>g===f||(!s.has(g)&&(s.add(g),deps.get(g).some(go)));return deps.get(f).some(go)}));
const get=(c,r)=>{const x=cells.get(r*32+c);if(!x)return null;
if(!x.a)return x.v;if(circ.has(x))return CI;
if(x.v===undefined)x.v=ev(x.a)??0;return x.v};
const fi=x=>x==x&&x<1/0&&x>-1/0?x:NU,NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/,
N=v=>{if(isN(v)||v===null||isE(v))return v===null?0:v;
if(isB(v))return v?1:0;const m=NT.exec(v);return m===null?VA:m[2]==='%'?+m[1]/100:+m[1]},
S=v=>isS(v)?v:v===null?'':isE(v)?v:isB(v)?(v?'TRUE':'FALSE'):v===0?'0':String(Number(v.toPrecision(15))),
B=v=>{if(isB(v)||isE(v))return v;if(v===null)return false;
if(isN(v))return v!==0;const u=v.toUpperCase();return u==='TRUE'?true:u==='FALSE'?false:VA},
R=v=>isN(v)?0:isS(v)?1:2,
ord=(a,b)=>{if(a===null&&b===null)return 0;
if(a===null)a=isN(b)?0:isS(b)?'':false;
if(b===null)b=isN(a)?0:isS(a)?'':false;
const x=R(a),y=R(b);if(x!==y)return x<y?-1:1;
if(x===1){const p=a.toLowerCase(),q=b.toLowerCase();return p<q?-1:p>q?1:0}
const p=+a,q=+b;return p<q?-1:p>q?1:0},
Q=n=>n[0]==='g'?n[1]:null,A=q=>{const out=[];
for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)out.push(get(c,r));return out},
U=args=>{const out=[];
for(const a of args){const q=Q(a);
if(q){for(const v of A(q)){if(isE(v))return v;if(isN(v))out.push(v)}}
else{const v=N(ev(a));if(isE(v))return v;out.push(v)}}return out},
L=(v,list,t)=>{let f=-1;
for(let k=0;k<list.length;k++){const x=list[k];
if(x===null||isE(x)||R(x)!==R(v))continue;const o=ord(x,v);
if(t===0){if(o===0)return k}else if(t===1?o<=0:o>=0)f=k;else break}return f},
W=v=>isE(v)?v:Math.trunc(v),C=(a,lo,hi)=>a.length>=lo&&a.length<=hi,
ag=(a,f)=>{const x=U(a);return isE(x)?x:f(x)},
hd=a=>{const v=ev(a[0]);if(isE(v))return[v];if(v===null)return[NA];const q=Q(a[1]);return q?[v,q]:[VA]},
D=(a,left)=>{if(!C(a,1,2))return VA;const t=S(ev(a[0]));if(isE(t))return t;
const n=a.length===2?W(N(ev(a[1]))):1;if(isE(n))return n;
return n<0?VA:left?t.slice(0,n):n===0?'':t.slice(-n)},
P=(a,k)=>{if(!C(a,1,1))return VA;let n=N(ev(a[0]));if(isE(n))return n;
n=Math.floor(n);if(n<61||n>2958465)return NU;const d=new Date(EP+n*864e5);
return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]};
const F={
SUM:a=>ag(a,x=>fi(x.reduce((s,y)=>s+y,0))),
AVERAGE:a=>ag(a,x=>x.length===0?DV:fi(x.reduce((s,y)=>s+y,0)/x.length)),
MIN:a=>ag(a,x=>x.length===0?0:Math.min(...x)),
MAX:a=>ag(a,x=>x.length===0?0:Math.max(...x)),
COUNT:a=>{let n=0;for(const x of a){const q=Q(x);
if(q){for(const v of A(q))if(isN(v))n++;continue}
const v=ev(x);if(isN(v)||isB(v)||(isS(v)&&!isE(N(v))))n++}return n},
IF:a=>{if(!C(a,2,3))return VA;const c=B(ev(a[0]));
return isE(c)?c:c?ev(a[1]):a.length===3?ev(a[2]):false},
VLOOKUP:a=>{if(!C(a,3,4))return VA;const h=hd(a);if(h.length===1)return h[0];
const[v,q]=h,col=W(N(ev(a[2])));if(isE(col))return col;
const ap=a.length===4?B(ev(a[3])):true;if(isE(ap))return ap;
if(col<1)return VA;if(col>q[2]-q[0]+1)return RF;
const k=L(v,A([q[0],q[1],q[0],q[3]]),ap?1:0);return k<0?NA:get(q[0]+col-1,q[1]+k)},
INDEX:a=>{if(!C(a,2,3))return VA;const q=Q(a[0]);if(!q)return VA;
let row=W(N(ev(a[1])));if(isE(row))return row;let col=1;
if(a.length===3){col=W(N(ev(a[2])));if(isE(col))return col}
else if(q[1]===q[3]&&q[2]>q[0]){col=row;row=1}
if(row<1||col<1)return VA;
return row>q[3]-q[1]+1||col>q[2]-q[0]+1?RF:get(q[0]+col-1,q[1]+row-1)},
MATCH:a=>{if(!C(a,2,3))return VA;const h=hd(a);if(h.length===1)return h[0];
const[v,q]=h;let t=1;
if(a.length===3){t=W(N(ev(a[2])));if(isE(t))return t;t=Math.sign(t)}
if(q[1]!==q[3]&&q[0]!==q[2])return NA;const k=L(v,A(q),t);return k<0?NA:k+1},
CONCAT:a=>{let s='';for(const x of a)for(const v of Q(x)?A(Q(x)):[ev(x)]){const t=S(v);if(isE(t))return t;s+=t}return s},
LEFT:a=>D(a,1),RIGHT:a=>D(a,0),
LEN:a=>{if(!C(a,1,1))return VA;const t=S(ev(a[0]));return isE(t)?t:t.length},
DATE:a=>{if(!C(a,3,3))return VA;const p=a.map(x=>W(N(ev(x)))),e=p.find(isE);
if(e)return e;if(p[0]<1900||p[0]>9999)return NU;
const s=(Date.UTC(p[0],p[1]-1,p[2])-EP)/864e5;return s<61||s>2958465?NU:s},
YEAR:a=>P(a,0),MONTH:a=>P(a,1),DAY:a=>P(a,2)};
const binop=(op,a,b)=>{
if(op==='&'){const s=S(a);if(isE(s))return s;const t=S(b);return isE(t)?t:s+t}
if('=<>'.includes(op[0])){if(isE(a))return a;if(isE(b))return b;const o=ord(a,b);
return[o===0,o!==0,o<0,o>0,o<=0,o>=0][['=','<>','<','>','<=','>='].indexOf(op)]}
const x=N(a);if(isE(x))return x;const y=N(b);if(isE(y))return y;
return op==='+'?fi(x+y):op==='-'?fi(x-y):op==='*'?fi(x*y):op==='/'?(y===0?DV:fi(x/y)):x===0&&y===0?NU:x===0&&y<0?DV:fi(Math.pow(x,y))};
function ev(n){const k=n[0];
if(k==='l')return n[1];
if(k==='g')return n[2]?get(n[1][0],n[1][1]):VA;
if(k==='w')return NM;
if(k==='n')return n[1]==='+'?ev(n[2]):(x=>isE(x)?x:x===0?0:-x)(N(ev(n[2])));
if(k==='p')return(x=>isE(x)?x:x/100)(N(ev(n[1])));
if(k==='f')return Object.hasOwn(F,n[1])?F[n[1]](n[2]):NM;
return binop(n[1],ev(n[2]),ev(n[3]))}
const fmt=v=>isE(v)?v.e:isB(v)?(v?'TRUE':'FALSE'):isS(v)?JSON.stringify(v):v===null?'0':String(v===0?0:v);
return forms.map(f=>`${f.ref}\t${fmt(get(f.c,f.r))}\n`).join('')}
for(const id of readdirSync(I)){mkdirSync(`${O}/${id}`,{recursive:true});
writeFileSync(`${O}/${id}/values.txt`,workbook(readFileSync(`${I}/${id}/workbook.txt`,'utf8')))}
