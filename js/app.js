
/* ===== MATCHIQ AUDIO ENGINE ===== */
const MQAudio = (() => {
  let ctx = null;
  let musicGain = null;
  let musicTimer = null;
  let musicOn = true;
  let started = false;
  let step = 0;
let musicVolume = Number(localStorage.getItem('mq_music_volume') ?? 0.65);

 function init(){
  if(!ctx){
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if(!AudioContext) return false;
    ctx = new AudioContext();
  }

  if(!musicGain){
    musicGain = ctx.createGain();
    musicGain.gain.value = musicVolume;
    musicGain.connect(ctx.destination);
  }

  if(ctx.state === 'suspended') ctx.resume();

  started = true;
  return true;
}

  function tone(freq, duration, type='sine', volume=0.08, delay=0){
    if(!init()) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime + delay;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
   gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  function startMusic(){
    if(!musicOn || musicTimer || !init()) return;
    const notes = [261.63,329.63,392,329.63,293.66,349.23,392,349.23];
    musicTimer = setInterval(() => {
      if(!musicOn || !ctx) return;
    const osc = ctx.createOscillator();
const gain = ctx.createGain();

osc.type = 'sine';
osc.frequency.value = notes[step % notes.length];

gain.gain.setValueAtTime(0.0001, ctx.currentTime);
gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.02);
gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.1);

osc.connect(gain);
gain.connect(musicGain);

osc.start();
osc.stop(ctx.currentTime + 1.13);

step++;
    }, 1100);
  }

  function stopMusic(){
    if(musicTimer){
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function toggle(){
    musicOn = !musicOn;
    if(musicOn) startMusic();
    else stopMusic();
    return musicOn;
  }

  function play(name){
    if(!init()) return;

    if(name === 'select'){
      tone(620,0.09,'sine',0.045);
    } else if(name === 'move'){
      tone(440,0.10,'triangle',0.055);
      tone(660,0.10,'triangle',0.035,0.07);
    } else if(name === 'hint'){
      tone(523,0.16,'sine',0.06);
      tone(784,0.22,'sine',0.05,0.14);
    } else if(name === 'win'){
      [523,659,784,1047].forEach((f,i)=>tone(f,0.35,'sine',0.07,i*0.13));
    } else if(name === 'lose'){
      [392,330,262].forEach((f,i)=>tone(f,0.28,'triangle',0.055,i*0.18));
    }
  }

  function unlock(){
    if(!init()) return;
    if(musicOn) startMusic();
  }

 function setVolume(value){
  musicVolume = Math.max(0, Math.min(1, Number(value) / 100));

  if(musicGain && ctx){
    musicGain.gain.setTargetAtTime(
      musicVolume,
      ctx.currentTime,
      0.03
    );
  }

  localStorage.setItem('mq_music_volume', musicVolume);
}

function getVolume(){
  return Math.round(musicVolume * 100);
}

return {play,toggle,unlock,startMusic,stopMusic,setVolume,getVolume};
})();

document.addEventListener('pointerdown', function(){
  MQAudio.unlock();
}, {once:true});
/* ===== END MATCHIQ AUDIO ENGINE ===== */

// ===== Sauvegarde =====
const DEF={name:'Joueur',country:'Togo',av:'🔥',pts:50,done:{},tries:0,streak:0,last:'',daily:{},chrono:{},vib:1};
let P;try{P={...DEF,...JSON.parse(localStorage.getItem('mq')||'{}')}}catch(e){P={...DEF}}
const sv=()=>{try{localStorage.setItem('mq',JSON.stringify(P))}catch(e){}};
const $=s=>document.querySelector(s),app=$('#app');let cur=null,sel=null,tm=null,hl=[],msg='';
const nextLv=()=>{for(let n=1;n<=300;n++)if(!P.done[n])return n;return 300};
const stars=()=>Object.values(P.done).reduce((a,b)=>a+b,0),nd=()=>Object.keys(P.done).length;
let atHome=0;const nav=()=>{clearInterval(tm);cur=null;sel=null;hl=[];msg='';atHome=0};
const mk=(seed,k,po)=>{for(let i=0;i<50;i++){const t=gen(seed+i*977,k,po);if(t)return t}return 0};
// ===== Écrans =====


function home(){
  nav();
  atHome=1;
  const n=nextLv();

  app.innerHTML=`
  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
    <div class=logo>MATCH<b>IQ</b></div>
    <button id=mqMusicToggle
      onclick="this.innerText=MQAudio.toggle()?'🔊':'🔇'"
      title="Activer ou couper la musique"
      style="width:46px;height:46px;border-radius:50%;padding:0;font-size:21px">
      🔊
    </button>
  </div>

  <div class=sub>LE DÉFI DES ALLUMETTES</div>
  <p class=tag>« 1 ALLUMETTE. 1 DÉFI. À TOI DE JOUER ! »</p>

  <div class=st>
    <div><b>${n}</b>Niveau</div>
    <div><b>${P.pts}</b>Points</div>
    <div><b>${nd()}</b>Terminés</div>
    <div><b>${stars()}★</b>Étoiles</div>
  </div>

  <div class=pg style="margin:10px 0">
    <i style="width:${nd()/3}%"></i>
  </div>

  <button class=big onclick="play(${n})">▶ JOUER · Niveau ${n}</button>

  <div class=grid>
    <button onclick=levels()>🗺 NIVEAUX</button>
    <button onclick=daily()>📅 DÉFI DU JOUR</button>
    <button onclick=chronoMenu()>⏱ CHRONO</button>
    <button onclick=board()>🏆 CLASSEMENT</button>
    <button onclick=profile()>${P.av} PROFIL</button>
    <button onclick=rewards()>🎖 RÉCOMPENSES</button>
        <button onclick=account()>👤 MON COMPTE</button>
    <button onclick=suggestions()>💡 SUGGESTIONS</button>
    <button onclick=settings() style="grid-column:span 2">⚙ PARAMÈTRES</button>
  </div>`;
}


function head(t){
  const hideBack = ['Créer mon compte','Connexion','Mode invité'].includes(t);
  return `<div class=bar>
    ${hideBack?'':'<button class=sm onclick=home()>←</button>'}
    <b>${t}</b><span></span>
  </div>`;
}

function levels(w=Math.min(4,(nextLv()-1)/60|0)){nav();let h=head('Niveaux')+`<div class=grid style="grid-template-columns:repeat(5,1fr);gap:4px;margin-bottom:10px">${WN.map((x,i)=>`<button class=sm style="padding:8px 0;${i==w?'background:var(--a);color:#241400':''}" onclick=levels(${i})>M${i+1}</button>`).join('')}</div><div class=card><b>Monde ${w+1} : ${WN[w]}</b><br><small>${KS[w]} déplacement(s) · niveaux ${w*60+1}-${w*60+60}</small></div><div class=lv>`;
for(let i=1;i<=60;i++){const n=w*60+i,d=P.done[n];h+=`<button class="${d?'d':n>nextLv()?'x':''}" ${n>nextLv()?'disabled':''} onclick=play(${n})>${n}${d?'<br>'+'★'.repeat(d):''}</button>`}app.innerHTML=h+'</div>'}
function start(o){
  nav();
  cur={
    hints:0,
    used:0,
    hist:[],
    moves:[],
    over:0,
    ...o
  };
  cur.s0=cur.s;
  draw();
}
function play(n){const c=cfg(n);P.tries++;sv();start({n,mode:'l',k:c.k,s:(window.MQ_LEVELS&&MQ_LEVELS[n-1])||mk(n*7919+13,c.k,c.po),title:`Niveau ${n} · ${WN[c.w]}`})}
const dkey=()=>new Date().toISOString().slice(0,10);
function daily(){nav();const k=dkey(),d=P.daily[k];let seed=0;for(const ch of k)seed=seed*31+ch.charCodeAt(0);
const left=86400000-Date.now()%86400000,hh=Math.floor(left/36e5),mm=Math.floor(left%36e5/6e4);
app.innerHTML=head('Défi du jour')+`<div class=card>Série : <b>🔥 ${P.streak} jour(s)</b><br>Prochain défi dans <b>${hh} h ${mm} min</b> <small>(heure UTC)</small></div>
<button class=big onclick="startDaily(${seed})">${d?'Rejouer le défi ('+'★'.repeat(d)+')':'Relever le défi'}</button>
<div class=card><b>Historique</b><br>${Object.keys(P.daily).sort().reverse().slice(0,7).map(x=>`${x} : ${'★'.repeat(P.daily[x])}`).join('<br>')||'<small>Aucun défi terminé.</small>'}</div>`}
function startDaily(seed){start({mode:'d',k:2,key:dkey(),s:mk(seed,2,false),title:'Défi du jour'})}
function chronoMenu(){nav();app.innerHTML=head('Mode chrono')+`<div class=card>Résous un maximum d'énigmes avant la fin du temps. Facultatif !</div><div class=grid style="grid-template-columns:1fr 1fr 1fr">${[30,60,120].map(s=>`<button onclick=startChrono(${s})>${s} s<br><small>Record : ${P.chrono[s]||0}</small></button>`).join('')}</div>`}
function startChrono(sec){start({mode:'c',k:1,score:0,sec,end:Date.now()+sec*1e3,title:'Chrono '+sec+' s',s:newC()});tm=setInterval(()=>{const l=Math.ceil((cur.end-Date.now())/1e3);if(l<=0){endChrono();return}const e=$('#tm');if(e)e.textContent='⏱ '+l+' s'},250)}
const newC=()=>mk(Math.random()*1e9|0,1,Math.random()<.5);
function endChrono(){MQAudio.play('lose');clearInterval(tm);const c=cur,b=P.chrono[c.sec]||0;if(c.score>b)P.chrono[c.sec]=c.score;P.pts+=c.score*5;sv();cur=null;
app.innerHTML=head('Temps écoulé !')+`<div class=card style="text-align:center"><div style="font-size:44px">${c.score}</div>énigme(s) résolue(s)<br>+${c.score*5} points${c.score>b?'<br>🏅 Nouveau record !':''}</div><button class=big onclick=startChrono(${c.sec})>Rejouer</button>`}
// ===== Plateau =====
function stick(i,on){const[a,b,c,d]=SL[i],cl=[sel==i?'sel':'',hl.includes(i)?'hl':'',cur.last==i?'pop':''].join(' ');
return on?`<g class="${cl}" onclick="tap(${i})"><line x1=${a+2} y1=${b+3} x2=${c+2} y2=${d+3} stroke="#0005" stroke-width=8 stroke-linecap=round /><line class=w x1=${a} y1=${b} x2=${c} y2=${d} /><circle cx=${a} cy=${b} r=6.5 fill="#e5483b" /><line x1=${a} y1=${b} x2=${c} y2=${d} stroke=transparent stroke-width=26 /></g>`
:`<g class="${sel!=null?'on':''}" onclick="tap(${i})"><line class="gh ${hl.includes(i)?'hl':''}" x1=${a} y1=${b} x2=${c} y2=${d} /><line x1=${a} y1=${b} x2=${c} y2=${d} stroke=transparent stroke-width=26 /></g>`}
function draw(){const c=cur;let s='';for(let i=0;i<23;i++)s+=stick(i,c.s>>i&1);
s+=`<line class="w fx" x1=256 y1=53 x2=304 y2=53 /><line class="w fx" x1=256 y1=77 x2=304 y2=77 />`;
app.innerHTML=`<div class=bar><button class=sm onclick=${c.mode=='c'?'endChrono()':c.mode=='d'?'daily()':'levels()'}>←</button><b>${c.title}</b><span id=tm>${c.mode=='c'?'⏱ '+Math.max(0,Math.ceil((c.end-Date.now())/1e3))+' s':''}</span></div>
<div class=bar><span>Déplacements : <b>${c.used}/${c.k}</b></span>${c.mode=='c'?`<span>Score : <b>${c.score}</b></span>`:`<span>💡 Indices : ${c.hints}</span>`}</div>
<svg viewBox="0 0 400 130">${s}</svg><div class=msg>${msg||'Touche une allumette, puis une place libre.'}</div>
<div class=grid style="grid-template-columns:repeat(3,1fr)"><button onclick=undo()>↶ Annuler</button><button onclick=reset()>⟲ Reset</button>${c.mode=='c'?'<button onclick=skip()>⏭ Passer</button>':'<button onclick=hint()>💡 Indice (3 max)</button>'}</div>`}
function say(m){msg=m;draw()}

function tap(i){
  const c=cur;
  if(!c||c.over)return;
  const on=c.s>>i&1;
  hl=[];

  if(on){
    sel=sel==i?null:i;
    msg='';
    MQAudio.play('select');
    return draw();
  }

  if(sel==null)return;

  if(c.used>=c.k){
    return say('Plus de déplacements : annule ou recommence.');
  }

  c.hist.push(c.s);
    if(!c.moves)c.moves=[];
  c.moves.push([sel,i]);
  c.s^=(1<<sel)|(1<<i);
  c.used++;
  c.last=i;
  sel=null;
  msg='';

  MQAudio.play('move');

  if(P.vib&&navigator.vibrate)
    try{navigator.vibrate(15)}catch(e){}

  if(ok(c.s))return win();

  if(c.used>=c.k)
    msg='Ce n\'est pas égal… annule un coup ou recommence.';

  draw();
}


function undo(){
  const c=cur;
  if(!c.hist.length)return;
  c.s=c.hist.pop();
  c.used--;
  if(c.moves)c.moves.pop();
  sel=null;
  hl=[];
  c.last=-1;
  say('');
}

function reset(){
  cur.s=cur.s0;
  cur.used=0;
  cur.hist=[];
  cur.moves=[];
  sel=null;
  hl=[];
  cur.last=-1;
  say('');
}

function skip(){
  cur.s=newC();
  cur.used=0;
  cur.hist=[];
  cur.moves=[];
  draw();
}




function hint(){
  const c=cur;
  if(c.over)return;

  const p=solve(c.s,c.k-c.used);
  if(!p)return say('Aucune solution depuis cette position : annule un coup.');

  if(c.hints>=3)return say('Tu as déjà utilisé les 3 indices.');

  if(P.pts<10)return say('Pas assez de points (10 requis).');

  P.pts-=10;
  sv();
  c.hints++;

  const [i,j]=p[0];
  const h=c.hints;

  const zone =
    i<7 ? 'le premier chiffre' :
    i<9 ? 'le signe de l’opération' :
    i<16 ? 'le deuxième chiffre' :
    'le résultat';

  hl=[];
  sel=null;

  MQAudio.play('hint');

  if(h==1){
    msg='Indice 1 : observe '+zone+'.';
  }else if(h==2){
    hl=[i];
    msg='Indice 2 : cette allumette doit être déplacée.';
  }else{
    hl=[i,j];
    msg='Indice 3 : retire l’allumette du premier emplacement et place-la au second emplacement indiqué.';
  }

  say(msg);
}

function win(){const c=cur;c.over=1;MQAudio.play('win');draw();if(c.mode=='c'){c.score++;setTimeout(()=>{if(cur!==c)return;c.s=newC();c.used=0;c.hist=[];c.over=0;c.last=-1;draw()},350);return}
const st=Math.max(1,3-c.hints);let gain=0,key=c.mode=='d'?null:c.n,old=key?P.done[key]||0:P.daily[c.key]||0;
if(st>old)gain=(st-old)*10;if(key)P.done[key]=Math.max(old,st);else{P.daily[c.key]=Math.max(old,st);if(!old){gain+=30;const y=new Date(Date.now()-864e5).toISOString().slice(0,10);P.streak=P.last==y?P.streak+1:1;P.last=c.key}}
P.pts+=gain;sv();const nx=key&&key<300?`<button class=big onclick="play(${key+1})">Niveau suivant ▶</button>`:'';
if(key && MQ.cloud && MQ.cloud.submitResult){
 MQ.cloud.submitResult({
  level:key,
  moves:c.moves,
  hints:c.hints
}).then(result=>{
    if(result.error){
      console.error('MATCHIQ score:',result.error);
    }else{
      console.log('MATCHIQ score enregistré:',result.data);
    }
  });
}
               const o=document.createElement('div');o.className='ov';o.innerHTML=`<div class=card><div style="font-size:42px">🎉</div><h2 style="margin:4px">Bravo !</h2><div style="font-size:34px;color:var(--a)">${'★'.repeat(st)}${'☆'.repeat(3-st)}</div><p>+${gain} points</p>${nx}<button style="width:100%" onclick="${key?'levels()':'daily()'}">${key?'Niveaux':'Défi du jour'}</button></div>`;document.body.appendChild(o);o.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>o.remove()))}
// ===== Profil, récompenses, classement, paramètres =====
// ===== Liste internationale des pays =====
const COUNTRY_CODES = `
AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ
BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ
CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ
DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR
GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY
HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP
KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY
MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ
NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY
QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ
TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ
VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW
`.trim().split(/\s+/);

const REGION_NAMES = new Intl.DisplayNames(['fr'], {type:'region'});

const COUNTRIES = COUNTRY_CODES
  .map(code => ({
    code,
    name: REGION_NAMES.of(code),
    flag: String.fromCodePoint(
      ...[...code].map(c => 127397 + c.charCodeAt(0))
    )
  }))
  .sort((a,b) => a.name.localeCompare(b.name,'fr'));

const countryFlag = name =>
  COUNTRIES.find(c => c.name === name)?.flag || '🌍';
function profile(){
  nav();
  app.innerHTML=head('Profil')+`
  <div class="card">
    <div style="font-size:48px;text-align:center">${P.av}</div>
    <input id="nm" value="${P.name.replace(/"/g,'')}" maxlength="16"
      onchange="P.name=this.value||'Joueur';sv()">
    ${countryPicker('profileCountry',P.country,'onchange="if(COUNTRIES.some(c=>c.name===this.value)){P.country=this.value;sv()}else{this.value=P.country}"')}
    <div class="av" style="text-align:center">
      ${['🔥','🧠','⭐','🦁','🐯','🚀','🎯','👑'].map(a=>`<button onclick="P.av='${a}';sv();profile()">${a}</button>`).join('')}
    </div>
    <button onclick="account()">👤 COMPTE EN LIGNE</button>
  </div>
  <div class="card">
    Points : <b>${P.pts}</b><br>
    Niveaux réussis : <b>${nd()}</b><br>
    Étoiles : <b>${stars()}</b><br>
    Taux de réussite : <b>${P.tries?Math.round(100*nd()/P.tries):0}%</b>
  </div>`;
}
const BADGES=[
  ['Premier pas','1 niveau',()=>nd()>=1],
  ['Débutant','10 niveaux',()=>nd()>=10],
  ['Explorateur','50 niveaux',()=>nd()>=50],
  ['Maître','100 niveaux',()=>nd()>=100],
  ['Étoilé','30 étoiles',()=>stars()>=30],
  ['Constellation','100 étoiles',()=>stars()>=100],
  ['Série de 3','3 jours de défi',()=>P.streak>=3],
  ['Série de 7','7 jours de défi',()=>P.streak>=7],
  ['Éclair','5 énigmes en chrono',()=>Math.max(0,...Object.values(P.chrono))>=5]
];
function rewards(){nav();app.innerHTML=head('Récompenses')+BADGES.map(b=>`<div class="card bd ${b[2]()?'u':''}">${b[2]()?'🏅':'🔒'} <b>${b[0]}</b> · <small>${b[1]}</small></div>`).join('')}
function board(){nav();app.innerHTML=head('Classement')+`<div class=card>#1 ${P.av} <b>${P.name}</b> · ${P.country}<br>${P.pts} points · ${stars()}★</div><div class=card><small>Les classements mondial, par pays, quotidien et hebdomadaire exigent un serveur (Supabase/Firebase) avec validation des scores. Il n'est pas connecté à cette version : seul ton score local est affiché.</small></div>`}
let rs=0;function settings(){
  nav();
  rs=0;
  const volume=MQAudio.getVolume();

  app.innerHTML=head('Paramètres')+`
  <div class=card>
    <h3>🔊 Son et musique</h3>
    <label>
      <input type=checkbox style="width:auto"
        ${volume>0?'checked':''}
        onchange="MQAudio.toggle();settings()">
      Musique activée
    </label>

    <div style="margin-top:18px">
      <div style="display:flex;justify-content:space-between">
        <b>Volume</b>
        <b id=mqVolumeValue>${volume}%</b>
      </div>
      <input type=range min=0 max=100 value=${volume}
        style="width:100%;margin-top:12px"
        oninput="MQAudio.setVolume(this.value);document.getElementById('mqVolumeValue').innerText=this.value+'%'">
    </div>
  </div>

  <div class=card>
    <label>
      <input type=checkbox style="width:auto"
        ${P.vib?'checked':''}
        onchange="P.vib=this.checked?1:0;sv()">
      Vibrations
    </label>
  </div>

  <div class=card>
    <small>Mode sans pression : pas de limite de temps hors chrono ; annuler et recommencer sont toujours possibles.</small>
  </div>

  <button id=rb style="width:100%" onclick=resetAll()>Réinitialiser la progression</button>`;
}
function resetAll(){if(!rs){rs=1;$('#rb').textContent='Touche encore pour confirmer';return}P={...DEF,done:{},daily:{},chrono:{}};sv();home()}
// ===== Android : bouton retour, sauvegarde en quittant =====
function back(){const o=document.querySelector('.ov');if(o){o.remove();return}
if(atHome){const A=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.App;if(A&&A.exitApp)A.exitApp();return}
if(cur&&cur.mode=='c')return endChrono();if(cur&&cur.mode=='d')return daily();if(cur&&cur.mode=='l')return levels();home()}
try{const A=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.App;if(A&&A.addListener)A.addListener('backButton',back)}catch(e){}
addEventListener('pagehide',sv);document.addEventListener('visibilitychange',()=>{if(document.hidden)sv()});

// ===== ACCUEIL, INSCRIPTION ET CONNEXION MATCHIQ =====

function welcome(){
  nav();
  app.innerHTML=`
    <section class="welcome">
      <div class="welcome-glow"></div>
      <div class="logo">MATCH<b>IQ</b></div>
      <div class="sub">LE DÉFI DES ALLUMETTES</div>
      <div class="welcome-icon">🔥</div>
      <h2>Prêt à relever le défi ?</h2>
      <p class="welcome-text">Teste ta logique, résous 300 niveaux et deviens un véritable maître des allumettes.</p>
      <div class="welcome-actions">
        <button class="big" onclick="registerForm()">✨ CRÉER UN COMPTE</button>
        <button class="welcome-secondary" onclick="guestForm()">🎮 CONTINUER SANS COMPTE</button>
        <button class="welcome-login" onclick="loginForm()">👤 J'AI DÉJÀ UN COMPTE</button>
      </div>
      <div class="welcome-footer">300 NIVEAUX · 5 MONDES · DES DÉFIS À L'INFINI</div>
    </section>`;
}

function countryOptions(selected='Togo'){
  return COUNTRIES.map(c=>
    `<option value="${c.name}" ${c.name===selected?'selected':''}>${c.flag} ${c.name}</option>`
  ).join('');
}


function countryPicker(id, selected='Togo', extra=''){
  const current = COUNTRIES.find(c => c.name === selected)
    || COUNTRIES.find(c => c.code === 'TG');

  return `
    <div class="country-picker" id="${id}Picker">
      <input
        id="${id}"
        value="${current.name}"
        placeholder="Rechercher un pays..."
        autocomplete="off"
        ${extra}
        onfocus="showCountries('${id}')"
        oninput="filterCountries('${id}')"
      >
      <div class="country-results" id="${id}Results" style="display:none">
        ${COUNTRIES.map(c => `
          <div class="country-option"
            data-name="${c.name}"
            onclick="selectCountry('${id}', '${c.name.replace(/'/g, "\\'")}')">
            <span>${c.flag}</span> ${c.name}
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function showCountries(id){
  const results=document.getElementById(id+'Results');
  if(results) results.style.display='block';
  filterCountries(id);
}

function filterCountries(id){
  const input=document.getElementById(id);
  const results=document.getElementById(id+'Results');
  if(!input || !results) return;

  const value=input.value.toLowerCase();

  results.style.display='block';

  results.querySelectorAll('.country-option').forEach(option=>{
    option.style.display=option.dataset.name.toLowerCase().includes(value)
      ? 'block' : 'none';
  });
}

function selectCountry(id,name){
  const input=document.getElementById(id);
  const results=document.getElementById(id+'Results');

  if(input){
    input.value=name;
    input.dispatchEvent(new Event('change',{bubbles:true}));
  }

  if(results) results.style.display='none';
}

function passwordField(id,placeholder){
  return `
    <div class="password-wrap">
      <input id="${id}" type="password" placeholder="${placeholder}" autocomplete="current-password">
      <button type="button" class="eye-btn" onclick="togglePassword('${id}',this)">👁️</button>
    </div>`;
}

function togglePassword(id,btn){
  const field=document.getElementById(id);
  if(!field)return;
  field.type=field.type==='password'?'text':'password';
  btn.textContent=field.type==='password'?'👁️':'🙈';
}


function registerForm(){
  nav();
  app.innerHTML=head('Créer mon compte')+`
    <button class="welcome-login" onclick="welcome()">← Retour aux choix</button>
    <div class="auth-intro">
      <div class="auth-icon">✨</div>
      <h2>Rejoins MATCHIQ !</h2>
      <p>Crée ton compte pour retrouver ton profil et préparer les classements en ligne.</p>
    </div>
    <div class="card auth-card">
      <label>Ton pseudo</label>
      <input id="authPseudo" placeholder="Ex : Génie des allumettes" maxlength="16" autocomplete="nickname">
      <label>Ton adresse e-mail</label>
      <input id="authEmail" type="email" placeholder="exemple@email.com" autocomplete="email">
      <label>Ton pays</label>
      ${countryPicker('authCountry',P.country)}
      <label>Ton mot de passe</label>
      ${passwordField('authPassword','6 caractères minimum')}
      <button class="big" onclick="registerAccount()">CRÉER MON COMPTE</button>
      <p id="authMessage" class="auth-message"></p>
    </div>
    <button class="welcome-login" onclick="loginForm()">Déjà inscrit ? Se connecter</button>`;
}


function guestForm(){
  nav();
  app.innerHTML=head('Mode invité')+`
    <button class="welcome-login" onclick="welcome()">← Retour aux choix</button>
    <div class="auth-intro">
      <div class="auth-icon">🎮</div>
      <h2>Jouons sans compte !</h2>
      <p>Tu peux commencer immédiatement. Ta progression sera enregistrée sur cet appareil.</p>
    </div>
    <div class="card auth-card">
      <label>Choisis ton pseudo</label>
      <input id="guestPseudo" maxlength="16" placeholder="Ton pseudo" value="${P.name==='Joueur'?'':P.name}">
      <label>Choisis ton pays</label>
      ${countryPicker('guestCountry',P.country)}
      <button class="big" onclick="continueGuest()">COMMENCER À JOUER ▶</button>
      <p class="auth-note">Tu pourras créer un compte plus tard depuis ton profil.</p>
    </div>`;
}



function loginForm(){
  nav();
  app.innerHTML=head('Connexion')+`
    <button class="welcome-login" onclick="welcome()">← Retour aux choix</button>
    <div class="auth-intro">
      <div class="auth-icon">👋</div>
      <h2>Heureux de te revoir !</h2>
      <p>Connecte-toi pour retrouver ton compte MATCHIQ.</p>
    </div>
    <div class="card auth-card">
      <label>Adresse e-mail</label>
      <input id="loginEmail" type="email" placeholder="Ton adresse e-mail" autocomplete="email">
      <label>Mot de passe</label>
      ${passwordField('loginPassword','Ton mot de passe')}
      <button class="welcome-login" onclick="forgotPassword()">Mot de passe oublié ?</button>
      <button class="big" onclick="loginAccount()">SE CONNECTER</button>
      <p id="authMessage" class="auth-message"></p>
    </div>
    <button class="welcome-login" onclick="registerForm()">Pas encore de compte ? Créer un compte</button>`;
}

function continueGuest(){
  const pseudo=document.getElementById('guestPseudo').value.trim();
  const country=document.getElementById('guestCountry').value;
  if(!pseudo){
    alert('Choisis un pseudo pour continuer.');
    return;
  }
  P.name=pseudo;
  P.country=country;
  sv();
  try{localStorage.setItem('mq_guest','1')}catch(e){}
  home();
}

// Gestion du compte depuis le profil

async function account(){
  nav();

  const user = MQ.cloud.enabled
    ? await MQ.cloud.getUser()
    : null;

  if(user){
    app.innerHTML=head('Mon compte')+`
      <div class="auth-intro">
        <div class="auth-icon">👤</div>
        <h2>Compte connecté</h2>
        <p>Ton compte MATCHIQ est actuellement connecté.</p>
      </div>
      <div class="card auth-card">
        <p><small>Adresse e-mail</small></p>
        <b>${user.email||'Compte connecté'}</b>
        <p><small>Pseudo</small></p>
        <b>${P.name}</b>
        <p><small>Pays</small></p>
        <b>${P.country}</b>
        <button class="big" onclick="logoutAccount()">SE DÉCONNECTER</button>
      </div>`;
  }else{
    app.innerHTML=head('Mon compte')+`
      <div class="auth-intro">
        <div class="auth-icon">🎮</div>
        <h2>Mode invité</h2>
        <p>Tu joues actuellement sans compte en ligne.</p>
      </div>
      <div class="card auth-card">
        <button class="big" onclick="loginForm()">SE CONNECTER</button>
        <button onclick="registerForm()">CRÉER UN COMPTE</button>
        <button onclick="exitGuestMode()">QUITTER LE MODE INVITÉ</button>
      </div>`;
  }
}

function exitGuestMode(){
  try{
    localStorage.removeItem('mq_guest');
  }catch(e){}
  welcome();
}

 
async function registerAccount(){
  const pseudo=document.getElementById('authPseudo').value.trim();
  const email=document.getElementById('authEmail').value.trim();
  const password=document.getElementById('authPassword').value;
  const country=document.getElementById('authCountry').value;
  const msg=document.getElementById('authMessage');

  if(!MQ.cloud.enabled){
    msg.textContent='Connexion en ligne indisponible. Vérifie la configuration.';
    return;
  }

  if(!pseudo||!email||password.length<6){
    msg.textContent='Remplis tous les champs. Le mot de passe doit contenir au moins 6 caractères.';
    return;
  }

  msg.textContent='Création de ton compte...';

  const r=await MQ.cloud.signUp(email,password,pseudo,country);

  if(r.error){
    msg.textContent=r.error.message||r.error;
    return;
  }

  P.name=pseudo;
  P.country=country;
  sv();

  if(r.data&&r.data.session){
    try{localStorage.removeItem('mq_guest')}catch(e){}
    msg.textContent='Compte créé ! Bienvenue sur MATCHIQ.';
    home();
  }else{
    msg.textContent='Compte créé ! Consulte ta boîte e-mail pour confirmer ton adresse, puis connecte-toi.';
  }
}

async function loginAccount(){
  const email=document.getElementById('loginEmail').value.trim();
  const password=document.getElementById('loginPassword').value;
  const msg=document.getElementById('authMessage');

  if(!email||!password){
    msg.textContent='Entre ton adresse e-mail et ton mot de passe.';
    return;
  }

  if(!MQ.cloud.enabled){
    msg.textContent='Connexion en ligne indisponible. Vérifie la configuration.';
    return;
  }

  msg.textContent='Connexion en cours...';

  const r=await MQ.cloud.signIn(email,password);

  if(r.error){
    msg.textContent=r.error.message||r.error;
    return;
  }

  const result=await MQ.cloud.getProfile();
  const profile=result.data;

  if(profile){
    P.name=profile.pseudo||profile.name||P.name;
    P.av=profile.avatar||P.av;
    P.country=profile.country||P.country;
    sv();
  }

  try{localStorage.removeItem('mq_guest')}catch(e){}
  home();
}

async function forgotPassword(){
  const email=document.getElementById('loginEmail').value.trim();
  const msg=document.getElementById('authMessage');

  if(!email){
    msg.textContent='Entre ton adresse e-mail pour recevoir le lien.';
    return;
  }

  if(!MQ.cloud.enabled){
    msg.textContent='Service de récupération indisponible.';
    return;
  }

  msg.textContent='Envoi du lien en cours...';

  const r=await MQ.cloud.resetPasswordEmail(email);

  if(r.error){
    msg.textContent=r.error.message||r.error;
    return;
  }

  msg.textContent='Un lien de récupération vient de t’être envoyé par e-mail. Vérifie ta boîte de réception.';
}

function resetPasswordForm(){
  nav();
  app.innerHTML=head('Nouveau mot de passe')+`
    <div class="auth-intro">
      <div class="auth-icon">🔐</div>
      <h2>Choisis un nouveau mot de passe</h2>
      <p>Ton nouveau mot de passe protégera ton compte MATCHIQ.</p>
    </div>
    <div class="card auth-card">
      <label>Nouveau mot de passe</label>
      ${passwordField('newPassword','Nouveau mot de passe')}
      <label>Confirmer le mot de passe</label>
      ${passwordField('confirmPassword','Confirme ton mot de passe')}
      <button class="big" onclick="saveNewPassword()">ENREGISTRER</button>
      <p id="resetMessage" class="auth-message"></p>
    </div>`;
}

async function saveNewPassword(){
  const password=document.getElementById('newPassword').value;
  const confirm=document.getElementById('confirmPassword').value;
  const msg=document.getElementById('resetMessage');

  if(!password || !confirm){
    msg.textContent='Remplis les deux champs.';
    return;
  }

  if(password.length<6){
    msg.textContent='Le mot de passe doit contenir au moins 6 caractères.';
    return;
  }

  if(password!==confirm){
    msg.textContent='Les deux mots de passe ne correspondent pas.';
    return;
  }

  msg.textContent='Enregistrement en cours...';

  const r=await MQ.cloud.updatePassword(password);

  if(r.error){
    msg.textContent=r.error.message||r.error;
    return;
  }

  msg.innerHTML='Mot de passe modifié avec succès ! <button class="big" onclick="loginForm()">SE CONNECTER</button>';
}

async function logoutAccount(){
  const r=await MQ.cloud.signOut();
  if(r&&r.error){
    alert(r.error.message||r.error);
    return;
  }
  welcome();
}

// ===== SUGGESTIONS DES JOUEURS =====

function suggestions(){
  nav();

  app.innerHTML=`
    <div class="bar">
      <button class="sm" onclick="home()">⬅ RETOUR</button>
      <b>💡 SUGGESTIONS</b>
    </div>

    <div class="card">
      <h2 style="text-align:center;color:var(--a)">
        AIDE-NOUS À AMÉLIORER MATCHIQ !
      </h2>

      <p style="text-align:center;color:var(--m)">
        Une idée, une amélioration ou un problème à signaler ?
        Ton avis nous intéresse !
      </p>

      <p><b>👤 Joueur :</b> <span id="suggestionPlayer"></span></p>
      <p><b>🌍 Pays :</b> <span id="suggestionCountry"></span></p>

      <label for="suggestionType">Type de suggestion</label>
      <select id="suggestionType">
        <option value="Idée d'amélioration">💡 Idée d'amélioration</option>
        <option value="Nouveau niveau ou fonctionnalité">🎮 Nouveau niveau ou fonctionnalité</option>
        <option value="Problème technique">⚠️ Problème technique</option>
        <option value="Autre">📝 Autre</option>
      </select>

      <label for="suggestionMessage">Ton message</label>
      <textarea id="suggestionMessage"
        maxlength="1500"
        rows="6"
        placeholder="Écris ta suggestion ici..."
        style="width:100%;box-sizing:border-box;padding:12px;border-radius:10px;margin-top:8px;font:inherit">
      </textarea>

      <div id="suggestionStatus" class="msg"></div>

      <button class="big" id="suggestionSendButton"
        onclick="sendSuggestion()">
        📩 ENVOYER MA SUGGESTION
      </button>
    </div>
  `;

  document.getElementById('suggestionPlayer').textContent=P.name||'Joueur';
  document.getElementById('suggestionCountry').textContent=P.country||'Non renseigné';
}

// Envoyer la suggestion par e-mail
async function sendSuggestion(){
  const type=document.getElementById('suggestionType').value;
  const message=document.getElementById('suggestionMessage').value.trim();
  const status=document.getElementById('suggestionStatus');
  const button=document.getElementById('suggestionSendButton');

  if(!message){
    status.textContent="Écris d'abord ta suggestion.";
    return;
  }

  if(!MQ.email || !MQ.email.enabled){
    status.textContent="Le service d'envoi est indisponible.";
    return;
  }

  button.disabled=true;
  button.textContent="ENVOI EN COURS...";
  status.textContent="Envoi de ta suggestion...";

  const result=await MQ.email.sendSuggestion({
    player_name:P.name||'Joueur',
    player_country:P.country||'Non renseigné',
    suggestion_type:type,
    message:message,
    time:new Date().toLocaleString('fr-FR')
  });

  button.disabled=false;
  button.textContent="📩 ENVOYER MA SUGGESTION";

 if(result.error){
  const detail = result.error.text || result.error.message || String(result.error);

  status.textContent="Erreur EmailJS : "+detail;

  console.error("Suggestion MATCHIQ :",result.error);
  return;
}

  status.textContent="✅ Merci ! Ta suggestion a bien été envoyée.";
  document.getElementById('suggestionMessage').value='';
}

// ===== DÉMARRAGE AUTOMATIQUE =====


async function bootMatchiq(){
   if(passwordRecoveryMode){
    resetPasswordForm();
    return;
  }
  if(MQ.cloud.enabled){
    const user=await MQ.cloud.getUser();

    if(user){
      // Récupérer le profil
      const result=await MQ.cloud.getProfile();
      const profile=result.data;

      if(profile){
        P.name=profile.pseudo||profile.name||P.name;
        P.av=profile.avatar||P.av;
        P.country=profile.country||P.country;
      }

      // Récupérer la progression depuis Supabase
      const progress=await MQ.cloud.getProgress();
if(!progress.error && Array.isArray(progress.data)){
  P.pts = progress.data.reduce((total,row)=>{
    return total + (Number(row.points)||0);
  },0);
}
      if(!progress.error && Array.isArray(progress.data)){
        const cloudDone={};

        progress.data.forEach(row=>{
          if(row.level>=1 && row.level<=300){
            cloudDone[row.level]=row.stars;
          }
        });

        // Fusionner les résultats locaux et ceux du serveur
        Object.keys(cloudDone).forEach(level=>{
          P.done[level]=Math.max(
            P.done[level]||0,
            cloudDone[level]||0
          );
        });
      }else if(progress.error){
        console.error('Synchronisation MATCHIQ:',progress.error);
      }

           if(passwordRecoveryMode){
        resetPasswordForm();
        return;
      }

      sv();
      home();
      return;
    }
  }

  let guest=false;
  try{
    guest=localStorage.getItem('mq_guest')==='1';
  }catch(e){}

  if(guest){
    home();
  }else{
    welcome();
  }
}
let passwordRecoveryMode = false;

if(MQ.cloud.enabled && MQ.cloud.onAuthStateChange){
  MQ.cloud.onAuthStateChange((event)=>{
    if(event==='PASSWORD_RECOVERY'){
      passwordRecoveryMode=true;
      resetPasswordForm();
    }
  });
}
bootMatchiq();
