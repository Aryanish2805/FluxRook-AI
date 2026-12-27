const dialog=document.querySelector('dialog')
function show(){if(!dialog.open)dialog.showModal();input.focus()}
document.querySelector('#find').onclick=show
document.querySelector('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
dialog.onclose=()=>{input.value='';filter()}
const input=document.querySelector('#query'),links=[...document.querySelectorAll('#results a')]
let visible=links,current=0
function select(index){
 current=visible.length?(index+visible.length)%visible.length:0
 links.forEach(link=>link.classList.toggle('active',link===visible[current]))
}
function filter(){
 const key=input.value.trim().toLowerCase()
 visible=links.filter(link=>{
  link.hidden=!(link.textContent+' '+link.dataset.tags).toLowerCase().includes(key)
  return !link.hidden
 })
 document.querySelector('#empty').hidden=!!visible.length
 select(0)
}
input.addEventListener('input',filter)
links.forEach(link=>{
 for(const event of ['mouseenter','focus'])link.addEventListener(event,()=>select(visible.indexOf(link)))
})
const menu=document.querySelector('.menu')
function toggleMenu(open){
 menu.setAttribute('aria-expanded',String(open))
 document.querySelector('nav').classList.toggle('open',open)
}
menu.onclick=()=>toggleMenu(menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(!e.target.closest('nav'))toggleMenu(false)})
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return
 if(e.key==='Escape'){toggleMenu(false);input.value='';filter();dialog.close();return}
 if(e.target!==input&&/^[1-4]$/.test(e.key)&&!links[+e.key-1].hidden){links[+e.key-1].click();return}
 if(e.key==='/'&&e.target!==input){e.preventDefault();show();return}
 if(!dialog.open)return
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();input.focus();select(current+(e.key==='ArrowDown'?1:-1))
 }else if(e.key==='Enter'&&(e.target===input||e.target===document.body)){e.preventDefault();visible[current]?.click()}
})

const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const root=document.documentElement
root.classList.add('js')
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
$('nav div').addEventListener('click',()=>toggleMenu(false))
const clamp=x=>Math.min(1,Math.max(0,x))
const stages=all('.stage'),steps=all('.steps>div'),flow=$('#flow'),counts=new Map()
let last=-1,raf=0,plasma=null,paintAt=0
function refresh(time){
 raf=0
 if(reduced.matches)return
 const h=innerHeight,doc=document.documentElement
 const positions=stages.map(s=>clamp(-s.getBoundingClientRect().top/Math.max(1,s.offsetHeight-s.firstElementChild.offsetHeight)))
 const box=flow.getBoundingClientRect()
 const progress=clamp((h-box.top)/(h+box.height))
 root.style.setProperty('--read',clamp(scrollY/(doc.scrollHeight-h)))
 stages.forEach((s,i)=>s.style.setProperty('--p',positions[i]))
 const n=Math.floor(positions[2]*4)
 if(n!==last){last=n;steps.forEach((r,i)=>r.classList.toggle('lit',i<n))}
 flow.style.setProperty('--grow',.25+.75*clamp((progress-.13)*3))
 flow.style.setProperty('--line',clamp((progress-.27)*4.5))
 for(const [el,info] of counts){
  const q=clamp((time-info.t)/1450)
  el.textContent=(info.value*(1-(1-q)**3)).toFixed(2)+'%'
  if(q===1)counts.delete(el)
 }
 if(plasma&&box.top<h&&box.bottom>0&&!document.hidden){
  if(time-paintAt>64){plasma(time);paintAt=time}
  schedule()
 }else if(counts.size)schedule()
}
function schedule(){if(!raf)raf=requestAnimationFrame(refresh)}
addEventListener('scroll',schedule,{passive:true})
addEventListener('resize',schedule)
document.addEventListener('visibilitychange',schedule)
const marked=(node,delay)=>{
 node.dataset.rev=''
 node.style.setProperty('--d',delay+'ms')
}
function split(el){
 const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
 const nodes=[]
 while(walker.nextNode())nodes.push(walker.currentNode)
 let i=0
 for(const text of nodes){
  const parts=text.data.split(/(\s+)/).map(w=>{
   if(!w.trim())return w
   const span=document.createElement('span')
   span.className='word';span.textContent=w;marked(span,38*i++)
   return span
  })
  text.replaceWith(...parts)
 }
}
if(!reduced.matches&&'IntersectionObserver' in window){
 all('main h1,main h2,main h3,main p,.caption small').forEach(split)
 for(const sel of ['nav a','.columns>div','.metrics>div','.metrics>div>*','.steps>div','summary','.straps>*','.btn','.gallery>a','.flowing>a','.foot>*','main small','.hand']){
  all(sel).forEach((e,i)=>{if(!e.hasAttribute('data-rev'))marked(e,(i%5)*65)})
 }
 const watcher=new IntersectionObserver(entries=>{
  for(const {target:e,isIntersecting} of entries){
   if(!isIntersecting)continue
   e.classList.add('seen')
   if(e.hasAttribute('data-count')){counts.set(e,{value:parseFloat(e.textContent),t:performance.now()});schedule()}
   watcher.unobserve(e)
  }
 },{threshold:.12})
 root.classList.add('motion')
 all('[data-rev]').forEach(e=>watcher.observe(e))
 schedule()
}
reduced.addEventListener('change',()=>location.reload())
const deck=$('#deck'),cards=all('#deck article')
let index=0,paused=false,busy=false,drag=null
function stack(){
 cards.forEach((c,i)=>{
  const n=(i-index+cards.length)%cards.length
  c.inert=!!n
  c.style.zIndex=3-n
  c.style.transform='translate3d('+n*6+'%,'+n*(-10)+'%,'+(-n*55)+'px) rotate('+n*2+'deg)'
 })
}
async function swap(dir=1){
 if(busy||drag)return
 busy=true
 const c=cards[index]
 if(!reduced.matches)await c.animate([{transform:c.style.transform},{transform:'translate3d('+dir*100+'%,24%,50px) rotate('+dir*14+'deg)',opacity:0}],{duration:390,easing:'cubic-bezier(.6,0,.85,.4)'}).finished
 index=(index+dir+cards.length)%cards.length
 c.style.transition='none';stack();void c.offsetHeight;c.style.transition=''
 busy=false
}
stack()
$('#next').onclick=()=>swap()
$('#pause').onclick=e=>{paused=!paused;e.target.textContent=paused?'Resume':'Pause'}
deck.onkeydown=e=>{if(['ArrowRight','ArrowLeft','Enter'].includes(e.key)){e.preventDefault();swap(e.key==='ArrowLeft'?-1:1)}}
deck.onpointerdown=e=>{
 if(busy||drag||e.button!==0)return
 drag={x:e.clientX,id:e.pointerId}
 deck.setPointerCapture(e.pointerId);cards[index].style.transition='none'
}
deck.onpointermove=e=>{
 if(drag?.id!==e.pointerId||reduced.matches)return
 const dx=e.clientX-drag.x
 cards[index].style.transform='translateX('+dx+'px) rotate('+dx*.04+'deg)'
}
deck.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 const dx=e.clientX-drag.x
 drag=null;cards[index].style.transition=''
 if(Math.abs(dx)>deck.offsetWidth*.1||Math.abs(dx)<5)swap(dx< -5?-1:1)
 else stack()
}
deck.onpointercancel=deck.onlostpointercapture=()=>{if(drag){drag=null;cards[index].style.transition='';stack()}}
if(!reduced.matches)setInterval(()=>{
 const r=deck.getBoundingClientRect()
 if(!paused&&!document.hidden&&r.top<innerHeight&&r.bottom>0&&!$('.samples').matches(':hover,:focus-within'))swap()
},5000)
else $('#pause').hidden=true
all('.flowing a').forEach((a,i)=>{
 const m=document.createElement('span'),t=document.createElement('span')
 m.className='marquee';m.setAttribute('aria-hidden','true')
 for(let k=0;k<6;k++){
  const copy=document.createElement('i'),img=new Image()
  img.src=['folio.webp','edges.webp','lens.webp'][i];img.alt=''
  copy.append(a.textContent,img);t.append(copy)
 }
 m.append(t);a.append(m)
 function move(e,enter){
  if(reduced.matches||e.pointerType==='touch')return
  const rect=a.getBoundingClientRect()
  const edge=e.clientY<rect.top+rect.height/2?'-101%':'101%'
  const far='translateY('+edge+')',near='translateY(0)'
  m.getAnimations().forEach(x=>x.cancel())
  m.animate([{transform:enter?far:near},{transform:enter?near:far}],{duration:550,easing:'cubic-bezier(.16,1,.3,1)',fill:'forwards'})
 }
 a.onpointerenter=e=>move(e,true);a.onpointerleave=e=>move(e,false)
})

function plasmaEffect(){
 const canvas=$('#flow canvas')
 const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:false})
 if(!gl)return null
 canvas.width=260;canvas.height=160
 const program=gl.createProgram()
 function shader(type,src){
  const s=gl.createShader(type)
  gl.shaderSource(s,src);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,`#version 300 es
 void main(){vec2 xy=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(xy*2.-1.,0.,1.);}`)
 shader(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;
uniform vec2 iResolution;
uniform float iTime;
uniform vec3 uCustomColor;
uniform float uUseCustomColor;
uniform float uSpeed;
uniform float uDirection;
uniform float uScale;
uniform float uOpacity;
uniform vec2 uMouse;
uniform float uMouseInteractive;
out vec4 fragColor;

void mainImage(out vec4 o, vec2 C) {
  vec2 center = iResolution.xy * 0.5;
  C = (C - center) / uScale + center;
  
  vec2 mouseOffset = (uMouse - center) * 0.0002;
  C += mouseOffset * length(C - center) * step(0.5, uMouseInteractive);
  
  float i=0., d=0., z=0., T = iTime * uSpeed * uDirection;
  vec3 O=vec3(0.), p, S;
  for (vec2 r = iResolution.xy, Q; ++i < 36.; O += o.w/d*o.xyz) {
    p = z*normalize(vec3(C-.5*r,r.y)); 
    p.z -= 4.; 
    S = p;
    d = p.y-T;
    
    p.x += .4*(1.+p.y)*sin(d + p.x*0.1)*cos(.34*d + p.x*0.05); 
    Q = p.xz *= mat2(cos(p.y+vec4(0,11,33,0)-T)); 
    z+= d = abs(sqrt(length(Q*Q)) - .25*(5.+S.y))/3.+8e-4; 
    o = 1.+sin(S.y+p.z*.5+S.z-length(S-p)+vec4(2,1,0,8));
  }
  
  o.xyz = tanh(O/1e4);
}

bool finite1(float x){ return !(isnan(x) || isinf(x)); }
vec3 sanitize(vec3 c){
  return vec3(
    finite1(c.r) ? c.r : 0.0,
    finite1(c.g) ? c.g : 0.0,
    finite1(c.b) ? c.b : 0.0
  );
}

void main() {
  vec4 o = vec4(0.0);
  mainImage(o, gl_FragCoord.xy);
  vec3 rgb = sanitize(o.rgb);
  
  float intensity = (rgb.r + rgb.g + rgb.b) / 3.0;
  vec3 customColor = intensity * uCustomColor;
  vec3 finalColor = mix(rgb, customColor, step(0.5, uUseCustomColor));
  
  float alpha = length(rgb) * uOpacity;
  fragColor = vec4(finalColor, min(1.,alpha));
}`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null
 gl.useProgram(program)
 const u=k=>gl.getUniformLocation(program,k)
 gl.uniform2f(u('iResolution'),260,160)
 gl.uniform3f(u('uCustomColor'),.48,.55,.37)
 gl.uniform2f(u('uMouse'),130,80)
 for(const [k,v] of Object.entries({uSpeed:.26,uDirection:1,uScale:1.3,uOpacity:.67,uUseCustomColor:1,uMouseInteractive:1}))gl.uniform1f(u(k),v)
 flow.addEventListener('pointermove',e=>{
  const b=flow.getBoundingClientRect()
  gl.uniform2f(u('uMouse'),(e.clientX-b.left)*260/b.width,(b.bottom-e.clientY)*160/b.height)
 })
 const t=u('iTime')
 return time=>{gl.uniform1f(t,time/1000);gl.drawArrays(gl.TRIANGLES,0,3)}
}
if(!reduced.matches){try{plasma=plasmaEffect()}catch(error){console.warn(error)}}
