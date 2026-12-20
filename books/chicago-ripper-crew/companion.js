(()=>{

const excerpts={"1": {"title": "The City That Bleeds", "text": ["The wind off Lake Michigan howled through Chicago’s streets in the spring of 1981, a cold, bitter gust that carried the stench of rust and despair. The city was a paradox, a sprawling beast of ambition and decay. Downtown, the Sears Tower, tallest building in the world since ’73, gleamed like a middle finger to the heavens, its glass facade reflecting the dreams of bankers, ad men, and politicians. The Loop pulsed with life: commuters in three-piece suits dodging cabbies, jazz clubs spilling saxophone riffs into the night, and the El trains screeching overhead, their sparks lighting up the darkness like fleeting stars. But beyond the skyscrapers, in the shadows of the city’s sprawl, Chicago was bleeding. Factories shuttered, their smokestacks silent, leaving entire neighborhoods to rot. The steel mills of South Chicago, once the backbone of the city’s economy, were now husks, their workers jobless, drunk, or desperate. Unemployment hovered near 10%, and the Rust Belt’s grip tightened, squeezing hope from the working class like blood from a stone."]}, "9": {"title": "The Net Closes", "text": ["In the cold rain of October 20, 1982, the break came without a SWAT team or a cinematic fucking raid. Chicago Detective Thomas Flynn stopped the red van Edward Spreitzer was driving. Spreitzer told him the van belonged to his employer, Robin Gecht, and led Flynn to Gecht. Both men were taken to Area Five Police Headquarters, questioned, and released. The moment was maddeningly ordinary: the van was in police hands, the names were finally on paper, and the whole bloody case still refused to crack open."]}, "10": {"title": "The Trials", "text": ["Justice did not arrive in one spring 1983 courtroom. It came in pieces, across Cook and DuPage Counties, over years. Robin Gecht, Edward Spreitzer, Andrew Kokoraleis, and Thomas Kokoraleis did not sit shoulder to shoulder while one jury decided the whole bloody story. Their prosecutions split apart the way the crimes had: different victims, different counties, different charges, different outcomes. For Sarah, watching from the edges of those proceedings, that made justice feel less like a thunderclap and more like a fucking grindstone."]}};
const dlg=document.querySelector('#excerpt-dialog');let lastExcerptButton;
function closeExcerpt(){dlg.close()}
document.querySelector('#close-excerpt').addEventListener('click',closeExcerpt);document.querySelector('#excerpt-book').addEventListener('click',closeExcerpt);
dlg.addEventListener('close',()=>{document.body.classList.remove('modal-open');lastExcerptButton?.focus({preventScroll:true})});
dlg.addEventListener('click',e=>{const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeExcerpt()});
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));let count=0;document.querySelectorAll('.event').forEach(x=>{x.hidden=b.dataset.filter!=='all'&&x.dataset.kind!==b.dataset.filter;if(!x.hidden)count++});document.querySelector('#timeline-count').textContent=count+' '+(count===1?'entry':'entries')}));
const tabs=[...document.querySelectorAll('[role=tab]')];function selectTab(t,focus=false){tabs.forEach(x=>{const selected=x===t;x.setAttribute('aria-selected',String(selected));x.tabIndex=selected?0:-1;document.getElementById(x.getAttribute('aria-controls')).hidden=!selected});if(focus)t.focus()}
tabs.forEach((t,i)=>{t.addEventListener('click',()=>selectTab(t));t.addEventListener('keydown',e=>{let n;if(e.key==='ArrowRight'||e.key==='ArrowDown')n=(i+1)%tabs.length;else if(e.key==='ArrowLeft'||e.key==='ArrowUp')n=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=tabs.length-1;if(n!==undefined){e.preventDefault();selectTab(tabs[n],true)}})});
const one=s=>document.querySelector(s),every=s=>Array.from(document.querySelectorAll(s))
const nav=one('#case-nav'),switcher=one('.jump-case')
function fold(on){
 nav.classList.toggle('expanded',on)
 switcher.setAttribute('aria-expanded',String(on))
 switcher.textContent=on?'Close menu ×':'Case menu +'
}
switcher.onclick=()=>fold(!nav.classList.contains('expanded'))
document.addEventListener('click',e=>{if(!switcher.contains(e.target))fold(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('expanded')){fold(false);switcher.focus()}})
one('.compass').addEventListener('focusout',e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))fold(false)})
const sections=every('#case-nav a').map(a=>[a,one(a.hash)])
let queued=false
function where(){
 queued=false
 const current=sections.filter(([,el])=>el.getBoundingClientRect().top<=130).pop()
 sections.forEach(([a])=>{if(current&&current[0]===a)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
window.addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(where)}},{passive:true});where()
const choices=Object.keys(excerpts)
let num=0
function openRead(number,button){
 if(button)lastExcerptButton=button
 num=choices.indexOf(String(number))
 const x=excerpts[number]
 one('#excerpt-title').textContent=x.title
 one('#excerpt-label').textContent='Chapter '+number+' / Selected passage'
 one('#excerpt-text').replaceChildren(...x.text.map(t=>{const p=document.createElement('p');p.textContent=t;return p}))
 if(!dlg.open){dlg.showModal();one('#close-excerpt').focus()}
 dlg.scrollTop=0
}
every('[data-excerpt]').forEach(b=>{b.setAttribute('aria-haspopup','dialog');b.onclick=()=>openRead(b.dataset.excerpt,b)})
one('#previous-passage').onclick=()=>openRead(choices[(num+choices.length-1)%choices.length])
one('#next-passage').onclick=()=>openRead(choices[(num+1)%choices.length])
one('#change-size').onclick=e=>{const big=one('#excerpt-text').classList.toggle('big');e.target.setAttribute('aria-pressed',String(big));e.target.textContent=big?'Standard type':'Larger type'}
const cues=every('[data-cue]'),status=one('#cue-status')
let current='van'
function choose(k){
 if(!cues.some(b=>b.dataset.cue===k))return
 current=k;status.replaceChildren()
 cues.forEach(b=>{const show=b.dataset.cue===k;b.setAttribute('aria-pressed',String(show));one('#cue-'+b.dataset.cue).hidden=!show})
}
cues.forEach(b=>b.onclick=()=>{
 choose(b.dataset.cue)
 if(location.protocol!=='file:'){try{history.replaceState(null,'','#cue-'+current)}catch{}}
 if(matchMedia('(max-width:760px)').matches)one('.listener-notes').scrollIntoView({block:'nearest'})
})
const cp=one('#cue-copy')
if(location.protocol==='file:')cp.hidden=true
cp.onclick=async()=>{
 const path=new URL(location.href);path.hash='cue-'+current
 try{await navigator.clipboard.writeText(path.href);status.textContent='Copied'}
 catch{const text=document.createElement('input');text.readOnly=true;text.value=path.href;text.setAttribute('aria-label','Topic address');status.replaceChildren(text);text.select()}
}
const input=one('#case-query'),resultsBox=one('#case-results')
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,' ').trim()
const records=indexEntries.filter(r=>r[2].startsWith('books/chicago-ripper-crew/')).map(([t,s,u,,words])=>{
 const dest=u.split('#')[1],el=document.getElementById(dest)
 return [t,s.replace('Chicago · ',''),dest,normalize([t,s,words,el?.querySelector('p')?.textContent,el?.querySelector('.chapter-topic')?.textContent].join(' '))]
})
input.oninput=()=>{
 const term=normalize(input.value)
 resultsBox.replaceChildren()
 if(!term)return
 const found=records.filter(r=>term.split(' ').every(part=>r[3].includes(part))).sort((a,b)=>Number(normalize(b[0]).includes(term))-Number(normalize(a[0]).includes(term)))
 if(!found.length)resultsBox.textContent='No entry found. Try a surname or a chapter number.'
 for(const [t,s,id] of found){
 const link=document.createElement('a'),small=document.createElement('small')
 link.href='#'+id;link.textContent=t;small.textContent=s;link.append(small);resultsBox.append(link)
 }
}
input.onkeydown=e=>{if(e.key==='Enter'&&resultsBox.firstElementChild){e.preventDefault();resultsBox.firstElementChild.click()}}
function goCase(){
 const id=location.hash.slice(1)
 let dest=document.getElementById(id)
 if(!dest)return
 if(id.startsWith('cue-')){choose(id.slice(4));dest=matchMedia('(max-width:760px)').matches?one('.listener-notes'):one('.listen-grid')}
 if(id==='focus-fiction'){one('[data-filter=novel]').click();dest=one('#timeline')}
 if(id==='navigation'&&switcher.offsetWidth>0)fold(true)
 if(id==='detective')dest=one('#panel-novak')
 if(dest.classList.contains('anchor-point'))dest=dest.nextElementSibling
 if(dest.matches('.terminal-panel')){selectTab(one('#'+dest.getAttribute('aria-labelledby')));dest=one('.terminal')}
 if(dest.matches('.event')&&dest.hidden)one('[data-filter=all]').click()
 if(dest.tagName==='DETAILS'){
  dest.open=true
  dest.querySelector('summary').focus({preventScroll:true})
  if(dest.closest('.dossier'))dest=dest.closest('.dossier')
 }
 requestAnimationFrame(()=>dest.scrollIntoView({block:'start',behavior:'instant'}))
}
addEventListener('pageshow',goCase);addEventListener('hashchange',goCase)
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(a&&a.hash&&a.href===location.href)setTimeout(goCase,0)})
const media=every('main video')
media.forEach(v=>v.addEventListener('play',()=>media.forEach(other=>{if(other!==v)other.pause()})))
every('[data-film],[data-excerpt]').forEach(b=>b.addEventListener('click',()=>media.forEach(v=>v.pause())))

})()
