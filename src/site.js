// SITE and PREVIEW are set by build.mjs. Runs on every page, so each part checks its elements exist.
const KIT=SITE.kit,$=i=>document.getElementById(i),F=['name','email','phone','need','date','about'],n={};let cat='All',days=1;
const gbp=v=>'£'+v.toLocaleString('en-GB'),billed=d=>Math.floor(d/7)*4+Math.min(d%7,4),pl=(v,w)=>v+' '+w+(v===1?'':'s');
const chosen=()=>KIT.map((k,i)=>[k,n[i]||0]).filter(x=>x[1]),OP=SITE.operator||0,total=()=>{const c=chosen();return c.length?c.reduce((s,[k,q])=>s+k[3]*q,0)*billed(days)+OP*days:0};
const est=()=>!SITE.priced?'':OP?`Website estimate, including operator: ${gbp(total())}`:`Kit estimate: ${gbp(total())}, plus operator fee`;
const hot=window.claude?.hot,keep=()=>{try{localStorage.setItem('snf-kit',JSON.stringify({days,items:chosen().map(([k,q])=>[k[0],q])}))}catch{}hot?.snapshot?.(()=>({n,days,f:F.map(i=>$(i).value)}))};
function load(){try{const d=JSON.parse(localStorage.getItem('snf-kit'));days=Math.max(1,Math.min(60,d.days|0));for(const [name,q] of d.items){const i=KIT.findIndex(k=>k[0]===name);if(i>=0)n[i]=Math.max(0,Math.min(9,q|0))}}catch{}}
function rows(){
 if(!$('kit'))return sum();
 $('days').value=days;
 $('fil').innerHTML=['All',...new Set(KIT.map(k=>k[2]))].map(c=>`<button type="button" data-c="${c}" aria-pressed="${c===cat}">${c}</button>`).join('');
 $('kit').innerHTML=KIT.map((k,i)=>cat==='All'||k[2]===cat?`<div class="k"><svg viewBox="0 0 52 52" aria-hidden="true"><use href="#i-${k[2]}"/></svg><div><b>${k[0]}</b><small>${k[1]}</small></div>${SITE.priced?`<span class="p">${gbp(k[3])} a day</span>`:''}<div class="q"><button type="button" data-i="${i}" data-d="-1" aria-label="Remove ${k[0]}">−</button><output id="q${i}"></output><button type="button" data-i="${i}" data-d="1" aria-label="Add ${k[0]}">+</button></div></div>`:'').join('');sum()}
function sum(){
 const c=chosen();
 if($('kit')){KIT.forEach((k,i)=>{const o=$('q'+i);if(o){o.textContent=n[i]||0;o.previousElementSibling.disabled=!n[i]}});
 $('list').innerHTML=c.map(([k,q])=>`<li><span>${q} × ${k[0]}</span>${SITE.priced?`<span>${gbp(k[3]*q)} a day</span>`:''}</li>`).join('')+(c.length?`<li><span>SNF operator on site</span><span>${OP?gbp(OP)+' a day':'Separate daily fee'}</span></li>`:'')||'<li>Nothing added yet</li>';
 if($('tot'))$('tot').textContent=gbp(total());$('note').textContent=!SITE.priced?'This is an enquiry, not a booking. We’ll reply with availability and one full price, including the operator.':`${OP?'Includes the operator for':'Kit only. The operator fee will be added for'} ${pl(days,'day')}. Kit is charged for ${pl(billed(days),'day')}: a full week counts as four.`}
 if($('inc')){$('inc').hidden=!c.length;$('inc').textContent=`Kit list included: ${c.map(([k,q])=>q+' × '+k[0]).join(', ')}, with an operator, for ${pl(days,'day')}.`}}
if($('kit')){
$('fil').onclick=e=>{const c=e.target.dataset.c;if(c){cat=c;rows();$('fil').querySelector(`[data-c="${c}"]`).focus()}};
$('kit').onclick=e=>{const b=e.target.closest('[data-d]');if(b){const i=b.dataset.i;n[i]=Math.max(0,Math.min(9,(n[i]||0)+ +b.dataset.d));sum();keep()}};
$('days').oninput=e=>{days=Math.max(1,Math.min(60,Math.floor(+e.target.value)||1));sum();keep()};$('days').onblur=e=>e.target.value=days;
}
if($('mix'))$('mix').oninput=e=>$('cmp').style.setProperty('--x',e.target.value+'%');
if($('reel')){const reel=$('reel'),slide=d=>reel.scrollBy({left:d*(reel.firstElementChild.offsetWidth+10),behavior:'smooth'});$('fp').onclick=()=>slide(-1);$('fn').onclick=()=>slide(1)}
// ---- enquiry form ----
if($('form')){
 const v=i=>$(i).value.trim(),opened=Date.now();
 const kitText=()=>{const c=chosen();return c.length?`Kit list for ${pl(days,'day')}:\n${c.map(([k,q])=>`${q} × ${k[0]}`).join('\n')}\n${est()}`.trim():''};
 const text=()=>[`Interested in: ${v('need')}`,v('date')&&`Date needed: ${v('date').split('-').reverse().join('/')}`,'',v('about'),kitText()&&'\n'+kitText(),'',v('name'),v('email'),v('phone')].filter(x=>x||x==='').join('\n').trim();
 const done=(h,p,msg)=>{$('outh').textContent=h;$('how').textContent=p;$('msg').textContent=msg;$('form').hidden=true;$('out').hidden=false;$('out').focus()};
 $('form').onsubmit=async e=>{e.preventDefault();const b=$('send'),msg=text();$('err').hidden=true;
  if(PREVIEW)return done('Preview only, nothing was sent','On the live site this goes straight to your inbox. This is the message you’d receive:',msg);
  b.disabled=true;b.textContent='Sending…';
  try{const r=await fetch('/api/enquiry',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:v('name'),email:v('email'),phone:v('phone'),need:v('need'),date:v('date'),about:v('about'),kit:kitText(),website:$('website').value,elapsed:Date.now()-opened})});
   const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'');
   done('Your enquiry has been sent','Thank you. We’ll reply to '+v('email')+'. Here’s a copy for your records:',msg);$('form').reset();for(const k in n)delete n[k];days=1;keep();sum()
  }catch(x){$('err').textContent=(x.message||'Your enquiry wasn’t sent. Check your connection and try again.')+(SITE.email?` You can also email ${SITE.email}.`:'');$('err').hidden=false}
  b.disabled=false;b.textContent='Send enquiry'};
 $('form').oninput=keep;
 const w=new URLSearchParams(location.search).get('for');if(w)for(const o of $('need').options)if(o.value===w)$('need').value=w;
 $('copy').onclick=async e=>{try{await navigator.clipboard.writeText($('msg').textContent);e.target.textContent='Copied'}catch{getSelection().selectAllChildren($('msg'));e.target.textContent='Selected, now copy'}setTimeout(()=>$('copy').textContent='Copy text',2500)};
}
// ---- menu ----
function shut(){$('hd').classList.remove('open');$('menu').setAttribute('aria-expanded',false)}
$('menu').onclick=()=>$('menu').setAttribute('aria-expanded',$('hd').classList.toggle('open'));$('nav').onclick=e=>{if(e.target.closest('a')){shut();document.activeElement?.blur()}};addEventListener('keydown',e=>e.key==='Escape'&&shut());
load();
/*PREVIEW*/
rows();
