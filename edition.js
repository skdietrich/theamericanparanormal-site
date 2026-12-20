(()=>{
const q=(s,el=document)=>el.querySelector(s),all=(s,el=document)=>Array.from(el.querySelectorAll(s)),root=document.body.dataset.root
let index=0
const list=all('.scene'),panel=q('.carousel')
let eligible=list.map((_,i)=>i)
function flip(dx){
 if(!list.length)return
 list[index].hidden=true
 index=eligible[(eligible.indexOf(index)+dx+eligible.length)%eligible.length]
 list[index].hidden=false
 q('#num').textContent=String(eligible.indexOf(index)+1).padStart(2,'0')
 q('.progress span').style.width=((eligible.indexOf(index)+1)*100/eligible.length)+'%'
 q('#announce').textContent=catalog[list[index].dataset.key??index][1]+' · '+(eligible.indexOf(index)+1)+' of '+eligible.length
 all('[data-select]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
 if(list[index].classList.contains('scene0'))rain()

}
all('[data-go]').forEach(b=>b.onclick=()=>flip(Number(b.dataset.go)))
all('[data-select]').forEach((b,i)=>b.onclick=()=>{if(i!==index)flip(eligible.indexOf(i)-eligible.indexOf(index))})
if(panel){
 panel.addEventListener('select-preview',e=>{
  eligible=list.map((_,i)=>i).filter(i=>e.detail.keys.includes(list[i].dataset.key))
  if(!eligible.length)return
  const target=list.findIndex(el=>el.dataset.key===e.detail.key)
  if(!eligible.includes(index)){list[index].hidden=true;index=eligible[0]}
  all('[data-select]').forEach((b,i)=>b.hidden=!eligible.includes(i))
  list.forEach((el,i)=>{if(eligible.includes(i))el.setAttribute('aria-label',(eligible.indexOf(i)+1)+' of '+eligible.length+' · '+catalog[el.dataset.key][1])})
  q('.switch').hidden=eligible.length===1
  q('#total-previews').textContent=String(eligible.length).padStart(2,'0')
  flip(eligible.indexOf(target)-eligible.indexOf(index))
 })

 panel.onkeydown=e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return
 e.preventDefault();flip(e.key==='ArrowLeft'?-1:1)
 if(e.target.closest('[data-select]'))all('[data-select]')[index].focus({preventScroll:true})
 else if(e.target.closest('.scene'))q('.primary',list[index]).focus({preventScroll:true})}
 let start
 panel.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null}
 panel.ontouchend=e=>{if(!start)return;const t=e.changedTouches[0],dx=start.clientX-t.clientX;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(t.clientY-start.clientY)*1.5)flip(dx>0?1:-1);start=null}
}
function menu(show){q('#hamb').setAttribute('aria-expanded',String(show));q('#menu').classList.toggle('open',show)}
q('#hamb').onclick=()=>menu(!q('#menu').classList.contains('open'))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&q('#menu').classList.contains('open')){menu(false);q('#hamb').focus()}})
document.addEventListener('click',e=>{if(!e.target.closest('.mast'))menu(false)})
for(const type of ['category','case']){
 let choices=all('[data-'+type+']')
 for(let b of choices)b.onclick=()=>{
  choices.forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
  const val=b.dataset[type]
  if(type==='category'){
   all('[data-genre]').forEach(x=>x.hidden=val!=='All books'&&x.dataset.genre!==val)
   const n=all('[data-genre]:not([hidden])').length
   q('#result-count').textContent=n+(n===1?' book':' books')+' shown'
  }
  else {all('.event').forEach(x=>x.hidden=val!=='all'&&(val==='historical')!==(x.dataset.kind==='historical'));q('#case-count').textContent=all('.event:not([hidden])').length+' timeline entries shown'}
 }
}
const overlay=q('#overlay'),content=q('#contents'),lookup=q('#lookup')
for(const d of [overlay,lookup]){q('.x',d).onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()}}
overlay.onclose=()=>{let v=q('video',overlay);if(v)v.pause();content.replaceChildren()}
function silence(){window.dispatchEvent(new Event('stop-reading'));all('audio,video').forEach(x=>x.pause());if('speechSynthesis' in window)speechSynthesis.cancel()}
all('[data-film]').forEach(b=>b.onclick=()=>{
 silence()
 const [file,title]=clips[b.dataset.film],v=document.createElement('video')
 v.controls=true;v.playsInline=true;v.src=root+'film/'+file+'.mp4';v.setAttribute('aria-label',title);v.poster=root+'film/'+file+'.webp'
 content.replaceChildren(v);overlay.showModal();v.onerror=()=>{if(!v.isConnected)return; const help=document.createElement('p');help.textContent='Playback unavailable. ';const a=document.createElement('a');a.href=v.src;a.textContent='Open the video file';help.append(a);content.append(help)}
 v.play().catch(()=>{})
})
all('[data-buy]').forEach(b=>b.onclick=()=>{
 const [,title,,,,,links]=catalog[b.dataset.buy]
 content.innerHTML='<small>Bookshop</small><h2></h2><p>Check the edition and price on the retailer’s page.</p><div class="stores"></div>'
 q('h2',content).textContent=title
 for(const [label,url] of links){const a=document.createElement('a');a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener';q('.stores',content).append(a)}
 overlay.showModal()
})
const norm=x=>x.toLowerCase().replace(/\b(wwii|ww2|world war 2)\b/g,'world war ii').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
const matches=(x,y)=>norm(y).split(' ').every(k=>norm(x).includes(k))
const box=q('input',lookup),out=q('#matches')
function find(){
 out.replaceChildren()
 const term=norm(box.value)
 const found=term?[...results,...indexEntries].filter(([t,s,u,img,keywords])=>matches([t,s,u,keywords].join(' '),term)).sort((a,b)=>score(b)-score(a)):results
 function score(row){let t=norm(row[0]);return t===term?5:t.startsWith(term)?4:t.includes(term)?3:row[4]&&norm(row[4]).includes(term)?2:1}
 out.scrollTop=0
 q('#searchstatus').textContent=found.length+(found.length===1?' result':' results')
 found.forEach(([t,s,u,img])=>{
 const a=document.createElement('a'),span=document.createElement('span'),sm=document.createElement('small'),im=document.createElement('img')
 im.loading='lazy';im.src=root+(previews[img]||img);im.alt='';a.href=root+u;span.textContent=t;sm.textContent=s;span.append(sm);a.append(im,span);a.onclick=()=>lookup.close();out.append(a)
 })
 if(!out.children.length)out.textContent='No matches. Try a title, genre or topic.'
}
q('#find').onclick=()=>{menu(false);box.value='';find();lookup.showModal();lookup.scrollTop=0;box.focus()}
box.oninput=()=>{find();lookup.scrollTop=0}
const query=q('#query')
if(query)query.oninput=()=>{let n=0;all('main details').forEach(x=>{x.hidden=!matches(x.textContent,query.value);if(!x.hidden)n++});q('#count').textContent=n===0?'No terms found. Try a different spelling.':n+(n===1?' term':' terms')}

const topics=all('[data-study]')
function study(key){
 if(!topics.some(b=>b.dataset.study===key))return
 topics.forEach(b=>{
  const active=b.dataset.study===key
  b.setAttribute('aria-pressed',String(active))
  q('#desk-'+b.dataset.study).hidden=!active
 })
}
topics.forEach(b=>b.onclick=()=>{
 study(b.dataset.study)
 if(location.protocol!=='file:'&&location.hash.startsWith('#desk')){try{history.replaceState(null,'','#desk-'+b.dataset.study)}catch{}}
})
let reset=q('.resetPhoto')
if(reset){
 const photo=q('.inspection'),note=q('#desk-flight .observation'),original=note.textContent
 const words=[
 'A · Look along the long sheds on the right. One description identifies storage buildings here. Another places the rockets at A. The conflicting keys matter.',
 'B · Follow the marking to the narrow pale objects beside a dark shadow. Captions variously identify rockets, transporters or cranes here.',
 'C · Look beyond the isolated shapes to the curve of the earthwork. The aerial view places the objects in relation to one another. It cannot tell us who assembled them.'
 ]
 all('[data-zoom]').forEach((b,i)=>b.onclick=()=>{
  photo.dataset.region=String(i)
  note.textContent=words[i];reset.hidden=false;reset.focus({preventScroll:true})
  all('[data-zoom]').forEach(x=>{x.hidden=true;x.setAttribute('aria-pressed',String(x===b))})
 })
 reset.onclick=()=>{
  const i=photo.dataset.region
  delete photo.dataset.region;note.textContent=original;reset.hidden=true
  all('[data-zoom]').forEach(x=>{x.hidden=false;x.setAttribute('aria-pressed','false')})
  all('[data-zoom]')[i].focus({preventScroll:true})
 }
 const frame=q('#changeFrame'),img=q('#greeting')
 frame.onclick=()=>{
  const color=frame.dataset.color!=='1'
  img.src=root+(color?'photos/social-6.webp':'media/h7.webp')
  img.alt=color?'Color frame of the greeting with Wagner looking down toward the flowers':'Monochrome frame of Wagner smiling and holding flowers'
  frame.dataset.color=color?'1':'0'
  frame.textContent=color?'Show monochrome frame':'Show color frame'
 }
}
function jump(){
 const id=location.hash.slice(1),dest=document.getElementById(id)
 if(!dest)return
 if(id.startsWith('desk-'))study(id.slice(5))
 if(dest.tagName==='DETAILS'){
  if(query&&dest.hidden){query.value='';query.oninput()}
  dest.open=true
  dest.querySelector('summary').focus({preventScroll:true})
 }
 if(id.startsWith('desk-')||dest.tagName==='DETAILS')requestAnimationFrame(()=>(id.startsWith('desk-')?q('#desk'):dest).scrollIntoView({block:'start',behavior:'instant'}))
}
addEventListener('hashchange',jump)
addEventListener('pageshow',jump)
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(a&&a.hash&&a.href===location.href)setTimeout(jump,0)})
q('.mast').addEventListener('focusout',e=>{if(!e.currentTarget.contains(e.relatedTarget))menu(false)})
const weather=q('canvas.weather'),less=matchMedia('(prefers-reduced-motion: reduce)')
let running=false,onscreen=false
function rain(){
 if(!weather||running||!onscreen||!list[index].classList.contains('scene0')||document.hidden||less.matches)return
 const ctx=weather.getContext('2d')
 if(!ctx)return
 running=true
 const drops=Array.from({length:80},()=>[Math.random(),Math.random(),Math.random()*.55+.45])
 let prev=0
 function draw(t){
  if(document.hidden||!list[index].classList.contains('scene0')||less.matches||!onscreen){running=false;ctx.clearRect(0,0,weather.width,weather.height);return}
  if(t-prev>34){
   const dt=Math.min(65,t-prev);prev=t
   const w=weather.clientWidth,h=weather.clientHeight
   if(weather.width!==w||weather.height!==h){weather.width=w;weather.height=h}
   ctx.clearRect(0,0,w,h)
   for(const d of drops){
    const l=d[2];d[1]=(d[1]+dt*.0011*l)%1.1;d[0]=(d[0]-dt*.00009*l+1)%1
    const x=d[0]*w,y=d[1]*h
    ctx.strokeStyle='rgba(196,225,230,'+(l*.20)+')';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-3*l,y+16*l);ctx.stroke()
   }
  }
  requestAnimationFrame(draw)
 }
 requestAnimationFrame(draw)
}
if(weather&&window.IntersectionObserver){
 new IntersectionObserver(([e])=>{onscreen=e.isIntersecting;rain()}).observe(weather)
 document.addEventListener('visibilitychange',rain)
 less.addEventListener?.('change',rain)
}

})()
