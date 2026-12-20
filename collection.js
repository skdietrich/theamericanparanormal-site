(()=>{
const get=selector=>document.querySelector(selector)
const room=get('.study'),reader=get('#sample-case'),panel=get('#sample-case .carousel')
const preview=get('#preview-range'),single=get('.genre-copy'),singleBuy=get('#selected-buy')
const available=()=>[...room.querySelectorAll('article[data-order]:not([hidden])')].map(el=>el.dataset.order)
let last
function start(key,trigger){
 const keys=available()
 if(!keys.includes(key))return
 last=trigger
 panel.dispatchEvent(new CustomEvent('select-preview',{detail:{keys,key}}))
 reader.showModal()
 reader.scrollTop=0
}
function selectGenre(button){
 const keys=available()
 const solo=keys.length===1
 room.dataset.count=keys.length
 single.hidden=!solo
 singleBuy.hidden=!solo
 get('.learn-author').hidden=solo
 if(solo){
  const [slug,title,,,,blurb]=catalog[keys[0]]
  single.querySelector('h2').textContent=title
  single.querySelector('p').textContent=blurb
  single.querySelector('a').href=room.querySelector('article:not([hidden]) .book-jacket').href
  singleBuy.setAttribute('aria-label','Where to buy '+title)
  get('#result-count').textContent=button.dataset.category+' · '+title
 }else get('#result-count').textContent=keys.length+' books shown'
 preview.querySelector('span').textContent=solo?'Preview book':keys.length===3?'Preview WWII books':'Preview the books'
}
room.querySelectorAll('[data-category]').forEach(b=>b.addEventListener('click',()=>selectGenre(b)))
room.querySelectorAll('[data-quick]').forEach(b=>b.onclick=()=>start(b.dataset.quick,b))
preview.onclick=()=>start(available()[0],preview)
singleBuy.onclick=()=>{
 const button=get('#sample-case [data-buy="'+available()[0]+'"]')
 if(button)button.click()
}
get('#close-samples').onclick=()=>reader.close()
reader.addEventListener('close',()=>{if(last?.isConnected)last.focus({preventScroll:true})})
reader.onclick=e=>{if(e.target===reader)reader.close()}
room.classList.add('ready')
})()
