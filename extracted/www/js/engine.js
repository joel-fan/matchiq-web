// MATCHIQ – moteur pur (sans DOM) : partagé par le jeu et les outils Node.

// ===== Moteur d'allumettes : 7 segments par chiffre, 23 emplacements au total =====
const D=[63,6,91,79,102,109,125,7,127,111];
const SEG=[[6,0,54,0],[60,6,60,44],[60,56,60,94],[6,100,54,100],[0,56,0,94],[0,6,0,44],[6,50,54,50]];
const OPS=[[6,50,54,50],[30,26,30,74]],XS=[10,90,170,330],SL=[];
const add=(x,a)=>SL.push([a[0]+x,a[1]+15,a[2]+x,a[3]+15]);
SEG.forEach(a=>add(10,a));OPS.forEach(a=>add(90,a));SEG.forEach(a=>add(170,a));SEG.forEach(a=>add(330,a));
const dec=t=>[D.indexOf(t&127),t>>7&3,D.indexOf(t>>9&127),D.indexOf(t>>16&127)];
const shown=t=>{const[a,o,b,c]=dec(t);return a>=0&&b>=0&&c>=0&&(o==3||o==1)};
const ok=t=>{const[a,o,b,c]=dec(t);return a>=0&&b>=0&&c>=0&&(o==3?a+b==c:o==1?a-b==c:false)};
function solve(t,r){if(r<1)return null;const L=[];for(let i=0;i<23;i++)if(t>>i&1)for(let j=0;j<23;j++)if(!(t>>j&1)){const u=t^(1<<i)^(1<<j);if(ok(u))return[[i,j]];L.push([i,j,u])}
if(r>1)for(const[i,j,u]of L){const p=solve(u,r-1);if(p)return[[i,j],...p]}return null}
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// Chaque niveau est construit à l'envers depuis une égalité vraie, puis vérifié par le solveur
function gen(seed,k,plusOnly,seen){const R=rng(seed);for(let it=0;it<5000;it++){const a=R()*10|0,b=R()*10|0,pl=plusOnly||R()<.5,c=pl?a+b:a-b;if(c<0||c>9)continue;
const s=D[a]|((pl?3:1)<<7)|D[b]<<9|D[c]<<16;let t=s;for(let m=0;m<k;m++){let i,j;do i=R()*23|0;while(!(t>>i&1));do j=R()*23|0;while(t>>j&1);t^=(1<<i)|(1<<j)}
if(t===s||ok(t)||!shown(t)||!solve(t,k)||(k>1&&solve(t,k-1))||(seen&&seen.has(t)))continue;return t}return null}
const WN=['DÉBUTANT','APPRENTI','INTELLIGENT','EXPERT','GÉNIE'],KS=[1,1,2,2,3],cfg=n=>{const w=(n-1)/60|0;return{w,k:KS[w],po:w==0}};
if(typeof module!=='undefined')module.exports={D,SL,dec,ok,shown,solve,gen,rng,cfg,KS,WN};
