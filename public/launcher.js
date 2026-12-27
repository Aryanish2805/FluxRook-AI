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
if(!reduced.matches&&'IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.add('in');observer.unobserve(entry.target)}
 }))
 document.querySelectorAll('.reveal').forEach(el=>observer.observe(el))
 root.classList.add('motion')
}
const deck=document.querySelector('#deck'),cards=[...deck.children],openTool=document.querySelector('#open')
let index=0,drag=null,busy=false,blockClick=false
function stack(){
 cards.forEach((card,i)=>{
  const n=(i-index+cards.length)%cards.length
  card.inert=!!n
  card.classList.toggle("front",!n)
  card.style.zIndex=3-n
  card.style.transform='translate('+n*4+'%,'+(-n*3)+'%) rotate('+n*4+'deg) scale('+(1-n*.035)+')'
 })
 const link=cards[index].querySelector('a')
 openTool.href=link.href
 openTool.textContent=link.textContent
 document.querySelector('output').textContent=cards.map((_,i)=>i===index?'●':'○').join(' ')
}
stack()
async function flip(dir){
 if(busy||drag)return
 busy=true
 const card=cards[index]
 if(card.contains(document.activeElement))deck.focus()
 if(!reduced.matches)await card.animate([{transform:card.style.transform},{transform:'translate('+dir*120+'%,-13%) rotate('+dir*21+'deg)',opacity:0}],{duration:300,easing:'ease-in'}).finished
 index=(index+dir+cards.length)%cards.length
 stack()
 busy=false
}
document.querySelector('#next').onclick=()=>flip(1)
deck.onkeydown=e=>{
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();flip(e.key==='ArrowRight'?1:-1)}
}
deck.onpointerdown=e=>{
 if(busy||drag||e.button!==0)return
 blockClick=false
 drag={id:e.pointerId,x:e.clientX}
 e.target.setPointerCapture(e.pointerId)
}
deck.onpointermove=e=>{
 if(e.pointerId!==drag?.id)return
 const dx=e.clientX-drag.x
 if(Math.abs(dx)>5)blockClick=true
 if(blockClick&&!reduced.matches)cards[index].style.transform='translateX('+dx+'px) rotate('+dx*.05+'deg) scale(1.015)'
}
deck.addEventListener('click',e=>{if(blockClick&&e.detail)e.preventDefault()},true)
deck.onpointerup=e=>{
 if(e.pointerId!==drag?.id)return
 const dx=e.clientX-drag.x
 drag=null
 if(Math.abs(dx)>deck.offsetWidth*.1){blockClick=true;flip(Math.sign(dx))}else stack()
}
deck.onpointercancel=deck.onlostpointercapture=e=>{if(e.pointerId===drag?.id){drag=null;stack()}}

document.querySelector('nav div').addEventListener('click',()=>toggleMenu(false))
const sample=['amount','feed','size','spark'].map(id=>document.getElementById(id))
const [amount,feed,size,spark]=sample
const original=[amount.textContent,size.textContent,spark.getAttribute('points')]
async function refresh(){
 try{
  if(document.hidden)return
  const res=await fetch('/api/overview',{signal:AbortSignal.timeout(8500)})
  if(!res.ok)throw Error()
  const {rows,source,last,now}=await res.json()
  if(!rows?.length||now-last>30)throw Error()
  const bins=[]
  rows.reverse().forEach((r,i)=>{const k=Math.floor(i/20);bins[k]=(bins[k]||0)+r.cents})
  const peak=Math.max(...bins,1)
  spark.setAttribute('points',bins.map((v,i)=>[i*300/Math.max(1,bins.length-1),49-v/peak*46].join(',')).join(' '))
  amount.textContent='₹'+Math.round(bins.reduce((a,b)=>a+b,0)/100).toLocaleString('en-IN')
  size.textContent=rows.length+' payments'
  feed.textContent=source==='Kafka'?'Live · Kafka':'Simulated feed'
 }catch{
  amount.textContent=original[0];size.textContent=original[1];spark.setAttribute('points',original[2]);feed.textContent='Saved sample'
 }finally{setTimeout(refresh,30000)}
}
if(location.protocol!=='file:')refresh()
