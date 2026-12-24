const PG={home:'SNF - Stories Never Fade',services:'Services',production:'Media production',hire:'Kit hire',filming:'Filming and photography',editing:'Video editing',websites:'Websites',work:'Example projects',process:'How it works',contact:'Contact',privacy:'Privacy notice',terms:'Hire terms'};
const NEED={production:0,hire:1,filming:2,editing:3,websites:4};let at='';
function go(){let p=location.hash.slice(1);if(!PG[p])p='home';if(p===at)return;const first=!at;if(p==='contact'&&at in NEED)$('need').selectedIndex=NEED[at];at=p;if($('out').hidden===false){$('out').hidden=true;$('form').hidden=false}
 for(const k in PG)$('p-'+k).hidden=k!==p;$('cta').hidden=['contact','privacy','terms'].includes(p);document.title=p==='home'?PG.home:PG[p]+' | SNF';shut();
 document.querySelectorAll('nav>a,.has>a').forEach(a=>{const h=a.hash.slice(1);h===p||(h==='services'&&['production','filming','editing','websites'].includes(p))?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 if(!first){scrollTo({top:0,behavior:'instant'});const h=$('p-'+p).querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true})}}
document.querySelector('.sum .btn').addEventListener('click',()=>{if(chosen().length)setTimeout(()=>$('need').value='Camera and equipment hire')});
addEventListener('hashchange',go);go();
const start=d=>{if(d?.f){Object.assign(n,d.n);days=d.days||1;F.forEach((i,j)=>{if(d.f[j])$(i).value=d.f[j]})}rows()};
if(hot?.ready)hot.ready(start);else start(hot?.data);
