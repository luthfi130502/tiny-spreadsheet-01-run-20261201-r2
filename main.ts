import fs from'node:fs';
const[V1,V2,V3,V4,V5,V6,V7]=['#VALUE!','#N/A','#REF!','#NUM!','#DIV/0!','#CIRC!','#NAME?'].map(c=>({e:c}));
const e=v=>v?.e;
const T=/\s*(?:(\d+(?:\.\d+)?)|("[^"]*")|(\$?[A-Z]\$?[1-9]\d?\d?(?::\$?[A-Z]\$?[1-9]\d?\d?)?)|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/g;
let RS,GS;
const TF=[0,Number,v=>v.slice(1,-1),v=>v.replaceAll('$',''),v=>v.toUpperCase(),v=>v];
const C=s=>({c:s.charCodeAt(0)-64,r:+s.slice(1)});
function P(f){const t=[...f.matchAll(T)].map(m=>{let g=1;while(m[g]===undefined)g++;return[g,TF[g](m[g])]});let i=0;RS=[];GS=[];const o=v=>t[i]?.[0]==5&&t[i][1]==v;
const B=(n,w)=>()=>{let a=n();while(t[i]?.[0]==5&&w.includes(t[i][1])){const q=t[i++][1];a={k:2,o:q,a,b:n()}}return a};
const A=()=>{const x=t[i++];if(x[0]<3)return{k:0,v:x[1]};if(x[0]==3){const[q,w]=x[1].split(':');if(w===undefined){const n={k:1,...C(q)};RS.push(n);return n}const a=C(q),b=C(w),n={k:3,c1:a.c,r1:a.r,c2:b.c,r2:b.r};GS.push(n);return n}if(x[0]==4){if(o('(')){i++;const a=[];while(!o(')')){a.push(M());if(!o(','))break;i++}i++;return{k:5,n:x[1],a}}if(x[1]=='TRUE'||x[1]=='FALSE')return{k:0,v:x[1]=='TRUE'};return{k:4,v:x[1]}}if(x[1]=='('){const z=M();i++;return z}};
const U=()=>{let a;if(o('-')||o('+')){const q=t[i++][1];a={k:6,o:q,a:U()}}else a=A();while(o('%')){i++;a={k:7,a}}return a};
const M=B(B(B(B(B(U,'^'),'*/'),'+-'),'&'),['=','<>','<','>','<=','>=']);
return M()}
function H(t){
const A={},F=[];
for(const l of t.split('\n')){if(!l)continue;const[w,d]=l.split('\t');const ff=d[0]=='=';const s=ff?P(d.slice(1)):null;const c={ref:w,c:w.charCodeAt(0)-64,r:+w.slice(1),f:ff,s,rs:RS,gs:GS,v:ff?undefined:d[0]=="'"?d.slice(1):d=='TRUE'?true:d=='FALSE'?false:d!==''&&d==+d?+d:d};A[c.r*32+c.c]=c;if(ff)F.push(c)}
const sc=x=>{const o=[];for(const r of x.rs){const y=A[r.r*32+r.c];y&&y.f&&o.push(y)}for(const g of x.gs)for(const y of F)y.c>=g.c1&&y.c<=g.c2&&y.r>=g.r1&&y.r<=g.r2&&o.push(y);return o};
const R2=(x,t,s)=>{for(const d of sc(x)){if(d===t)return 1;if(!s.has(d)){s.add(d);if(R2(d,t,s))return 1}}return 0};
for(const x of F)if(R2(x,x,new Set([x])))x.circ=1;
const J=x=>isFinite(x)?x:V4;
const V=(c,r)=>{const x=A[r*32+c];if(!x)return null;if(x.v!==undefined)return x.v;if(x.circ)return x.v=V6;try{x.v=E(x.s)??0}catch(v){x.v=v}return x.v};
const j=v=>{if(typeof v=='number')return v;if(v===null)return 0;if(e(v))throw v;if(typeof v=='boolean')return v?1:0;const m=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)$/.exec(v);if(!m)throw V1;return+m[1]/(m[2]?100:1)};
const k=v=>{if(typeof v=='string')return v;if(v===null)return'';if(e(v))throw v;if(typeof v=='boolean')return v?'TRUE':'FALSE';return''+ +v.toPrecision(15)};
const b=v=>{if(typeof v=='boolean')return v;if(e(v))throw v;if(v===null)return false;if(typeof v=='number')return v!=0;const u=v.toUpperCase();if(u=='TRUE'||u=='FALSE')return u=='TRUE';throw V1};
const r=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const z=v=>[0,'',false][r(v)];
const o=(a,b)=>{a??=z(b);b??=z(a);const x=r(a),y=r(b);return x-y||(x==1?(a=a.toLowerCase(),b=b.toLowerCase(),0):0)||(a>b)-(a<b)};
const g=n=>n.k==3?n:n.k==1?{c1:n.c,r1:n.r,c2:n.c,r2:n.r}:null;
const l=t=>{const o=[];for(let a=t.r1;a<=t.r2;a++)for(let c=t.c1;c<=t.c2;c++)o.push(V(c,a));return o};
const m=a=>{const o=[];for(const n of a){const t=g(n);if(t)for(const v of l(t)){if(e(v))throw v;typeof v=='number'&&o.push(v)}else o.push(j(E(n)))}return o};
const h=v=>{if(e(v))throw v;if(v===null)throw V2};
const G=v=>Math.trunc(v);
const U={
SUM:a=>J(m(a).reduce((x,y)=>x+y,0)),
AVERAGE:a=>{const x=m(a);if(!x.length)throw V5;return J(x.reduce((x,y)=>x+y,0)/x.length)},
MIN:a=>{const x=m(a);return x.length?Math.min(...x):0},
MAX:a=>{const x=m(a);return x.length?Math.max(...x):0},
COUNT:a=>{let n=0;for(const y of a){const q=g(y);if(q)for(const v of l(q))typeof v=='number'&&n++;else try{const v=E(y);if(typeof v=='number'||typeof v=='boolean')n++;else if(typeof v=='string'){j(v);n++}}catch{}}return n},
IF:a=>b(E(a[0]))?E(a[1]):a[2]?E(a[2]):false,
VLOOKUP:a=>{const v=E(a[0]);h(v);const q=g(a[1]);if(!q)throw V1;const c=G(j(E(a[2])));const p=a[3]?b(E(a[3])):true;if(c<1)throw V1;if(c>q.c2-q.c1+1)throw V3;const t=U.MATCH([{k:0,v},{...q,c2:q.c1},{k:0,v:p?1:0}]);return V(q.c1+c-1,q.r1+t-1)},
INDEX:a=>{const q=g(a[0]);if(!q)throw V1;let r=G(j(E(a[1])));let c=a[2]?G(j(E(a[2]))):1;if(r<1||c<1)throw V1;if(r>q.r2-q.r1+1||c>q.c2-q.c1+1)throw V3;return V(q.c1+c-1,q.r1+r-1)},
MATCH:a=>{const v=E(a[0]);h(v);const q=g(a[1]);if(!q)throw V1;const t=Math.sign(a[2]?G(j(E(a[2]))):1);if(q.r1!=q.r2&&q.c1!=q.c2)throw V2;const y=l(q),w=r(v);let n=-1;for(let i=0;i<y.length;i++){const x=y[i];if(x===null||e(x)||r(x)!=w)continue;const d=o(x,v);if(t==0){if(!d)return i+1}else if(t==1?d<=0:d>=0)n=i;else break}if(n<0)throw V2;return n+1},
CONCAT:a=>{let s='';for(const y of a){const q=g(y);for(const v of q?l(q):[E(y)])s+=k(v)}return s},
LEFT:a=>S(a,1),RIGHT:a=>S(a,0),
LEN:a=>k(E(a[0])).length,
DATE:a=>{const p=a.map(n=>G(j(E(n))));if(p[0]<1900||p[0]>9999)throw V4;const s=Math.round(Date.UTC(p[0],p[1]-1,p[2])/864e5)+25569;if(s<61||s>2958465)throw V4;return s},
YEAR:a=>I(a,0),MONTH:a=>I(a,1),DAY:a=>I(a,2)};
function S(a,L){const t=k(E(a[0]));const n=a[1]?G(j(E(a[1]))):1;if(n<0)throw V1;return L?t.slice(0,n):t.slice(t.length-n)}
function I(a,h){const n=Math.floor(j(E(a[0])));if(n<61||n>2958465)throw V4;const t=new Date((n-25569)*864e5);return[t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate()][h]}
function E(n){switch(n.k){case 0:return n.v;case 1:return V(n.c,n.r);case 3:throw V1;case 4:throw V7;case 6:return n.o=='+'?E(n.a):-j(E(n.a))||0;case 7:return j(E(n.a))/100;case 5:return(U[n.n]||(()=>{throw V7})())(n.a);case 2:return B(n.o,E(n.a),E(n.b))}}
function B(p,a,b){if(p=='&')return k(a)+k(b);if('=<>'.includes(p[0])){if(e(a))throw a;if(e(b))throw b;const q=o(a,b);return[q==0,q!=0,q<0,q>0,q<=0,q>=0][['=','<>','<','>','<=','>='].indexOf(p)]}const x=j(a),y=j(b);if(p=='/'){if(!y)throw V5;return J(x/y)}if(p!='^')return J(p=='+'?x+y:p=='-'?x-y:x*y);if(!x){if(!y)throw V4;if(y<0)throw V5}const z=x**y;if(z!=z)throw V4;return J(z)}
const y=v=>e(v)?v.e:typeof v=='boolean'?v?'TRUE':'FALSE':JSON.stringify(v);
return F.map(x=>[x.ref,y(V(x.c,x.r))])}
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
for(const id of fs.readdirSync(I)){let o;try{o=H(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8'))}catch{o=[]}const d=O+'/'+id;fs.mkdirSync(d,{recursive:true});fs.writeFileSync(d+'/values.txt',o.map(x=>x.join('\t')+'\n').join(''))}
