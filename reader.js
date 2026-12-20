const $=s=>document.querySelector(s)
const eras=[...document.querySelectorAll('.era')]
function selectYear(scroll){
let active=eras.find(e=>'#'+e.id===location.hash)||eras[0]
eras.forEach(e=>{e.hidden=e!==active;let a=$('.tabs a[href="#'+e.id+'"]');a.setAttribute('aria-current',e===active?'true':'false')})
if(scroll&&location.hash.startsWith('#year-'))$('#timeline').scrollIntoView()
}
if(eras.length){
selectYear(false)
addEventListener('hashchange',()=>selectYear(true))
addEventListener('load',()=>selectYear(true))
}
if($('.share'))$('.share').onclick=async()=>{
let status=$('.status');status.textContent=''
try{if(navigator.share){await navigator.share({title:document.title,url:location.href});return}
await navigator.clipboard.writeText(location.href);status.textContent='Link copied'}
catch(e){if(e.name!=='AbortError'){let input=document.createElement('input');input.readOnly=true;input.value=location.href;input.setAttribute('aria-label','Page address');status.append(input);input.select()}}}
if($('#larger'))$('#larger').onclick=e=>{let big=$('.prose').classList.toggle('large');e.target.setAttribute('aria-pressed',big);e.target.textContent=big?'Standard text':'Larger text'}
if($('#speak')&&'speechSynthesis' in window&&'SpeechSynthesisUtterance' in window){
let btn=$('#speak'),current;btn.hidden=false
function stop(){current=null;speechSynthesis.cancel();btn.textContent='Listen · device voice'}
btn.onclick=()=>{if(current)return stop()
const u=new SpeechSynthesisUtterance($('.prose').innerText);u.lang='en-US';u.rate=.95;current=u
btn.textContent='Stop reading';u.onend=()=>{if(current===u)stop()};u.onerror=()=>{if(current===u){stop();btn.textContent='Voice unavailable · retry'}}
speechSynthesis.speak(u)}
document.querySelectorAll('audio').forEach(el=>el.addEventListener('play',stop));window.addEventListener('stop-reading',stop)
addEventListener('pagehide',stop)
}
const cards=[...document.querySelectorAll('.card')]
if(cards.length){
const viewer=$('#viewer'),full=$('#full')
let selected=0,originX
function openPlate(n){
selected=(n+cards.length)%cards.length
const card=cards[selected],a=card.querySelector('img')
full.classList.remove('zoomed');$('#zoom').textContent='Zoom';$('#zoom').setAttribute('aria-pressed','false');full.parentElement.scrollLeft=0;full.src=a.src;full.alt=a.alt
$('#counter').textContent=(selected+1)+' / '+cards.length
viewer.querySelector('figcaption').textContent=card.dataset.description+' · '+card.querySelector('small').textContent
if(!viewer.open){viewer.showModal();$('#dismiss').focus()}
viewer.scrollTop=0
}
cards.forEach((el,i)=>el.onclick=()=>openPlate(i))
$('#dismiss').onclick=()=>viewer.close()
$('#prev').onclick=()=>openPlate(selected-1)
$('#next').onclick=()=>openPlate(selected+1)
viewer.onkeydown=e=>{if(e.key==='ArrowLeft')openPlate(selected-1);if(e.key==='ArrowRight')openPlate(selected+1)}
viewer.ontouchstart=e=>{originX=e.touches.length===1?e.touches[0].clientX:null}
viewer.ontouchend=e=>{if(originX==null||full.classList.contains('zoomed'))return;let dx=e.changedTouches[0].clientX-originX;if(Math.abs(dx)>65)openPlate(selected+(dx<0?1:-1));originX=null}
viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
}
if(cards.length){
const zoom=$('#zoom'),pic=$('#full')
function enlarge(on){pic.classList.toggle('zoomed',on);zoom.textContent=on?'Fit':'Zoom';zoom.setAttribute('aria-pressed',String(on));pic.parentElement.scrollLeft=0}
zoom.onclick=()=>enlarge(!pic.classList.contains('zoomed'))
pic.onclick=zoom.onclick
}
if(location.protocol==='file:')document.querySelectorAll('.share').forEach(b=>b.hidden=true)
document.querySelectorAll('audio').forEach(a=>a.onplay=()=>{document.querySelectorAll('audio').forEach(b=>{if(a!==b)b.pause()});if('speechSynthesis' in window)speechSynthesis.cancel()})
document.querySelector('#speak')?.addEventListener('click',()=>document.querySelectorAll('audio').forEach(a=>a.pause()))
