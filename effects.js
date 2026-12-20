let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
const panels=Array.from(document.querySelectorAll('.plate'),(el,i)=>{const c=el.querySelector('canvas'),ctx=c.getContext('2d'),particles=Array.from({length:[125,175,70][i]},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6.28])
let x=.5,y=.5,tx=x,ty=y
el.onpointermove=e=>{let r=el.getBoundingClientRect();tx=(e.clientX-r.left)/r.width;ty=(e.clientY-r.top)/r.height};el.onpointerleave=()=>{tx=ty=.5}
return t=>{
let r=c.getBoundingClientRect();if(!ctx||r.bottom<0||r.top>innerHeight)return
let w=Math.round(r.width),h=Math.round(r.height),d=Math.min(devicePixelRatio,1.6)
if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0)}
ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';x+=(tx-x)*.065;y+=(ty-y)*.065
function glow(a,b,size,color){let g=ctx.createRadialGradient(a,b,0,a,b,size);g.addColorStop(0,color);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(a-size,b-size,2*size,2*size)}
glow(x*w,y*h,w*.45,'rgba(255,219,164,0.09)')
if(i===0)glow(.52*w,.59*h,w*(.27+.035*Math.sin(t*7)+.02*Math.sin(t*19)),'rgba(255,74,5,.38)')
if(i===2)glow(.77*w,.29*h,w*.32,'rgba(255,181,90,'+(.15+.06*Math.sin(t*2))+')')
for(let [u,v,z,p] of particles){
let f=(v+t*(.016+z*z*.059)*(i===2?.28:1))%1,a=w*(u+.038*Math.sin(p+t*z)+(x-.5)*z*.095),b=h*(i===1?f:1-f),s=.45+z*z*1.6
ctx.globalAlpha=Math.sin(f*Math.PI)*(.42+.35*Math.sin(p+t*2));ctx.fillStyle=['#ff8e37','#d9eeff','#ffce82'][i]
if(!i){ctx.fillRect(a,b,s,s*2.2);if(z>.65)glow(a,b,6*s,'#eb4b1266')}else{ctx.beginPath();ctx.arc(a,b,s,0,Math.PI*2);ctx.fill()}
}ctx.globalAlpha=1}})
let last=0,time=0,id
function frame(t){if(paused)return;if(t-last>32){time+=Math.min(45,t-last)/1000;last=t;panels.forEach(draw=>draw(time))}id=requestAnimationFrame(frame)}
function toggle(){cancelAnimationFrame(id);document.body.classList.toggle('stop',paused);motion.textContent=paused?'Play motion':'Pause motion';if(!paused)id=requestAnimationFrame(frame)}
const motion=document.querySelector('#motion');try{paused=localStorage.getItem('motion')==='off'||paused}catch{};motion.onclick=()=>{paused=!paused;try{localStorage.setItem('motion',paused?'off':'on')}catch{};toggle()};toggle()
