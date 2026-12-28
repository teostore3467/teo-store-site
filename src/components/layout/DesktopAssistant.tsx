import { useEffect, useRef, useState } from 'react'
import './desktopAssistant.css'

// Independent touch and desktop positions; no network or animation loop.
const media='(min-width: 1024px) and (hover: hover) and (pointer: fine)'
const desktopKey='teo_desktop_assistant_position_v3'
const mobileKey='teo_mobile_assistant_position_v5'
const miniKey='teo_desktop_assistant_mini_v4'
type Position={x:number;bottom:number}
function readPosition(key:string):Position|null {
 try {
  const p=JSON.parse(localStorage.getItem(key)??'null')
  return p&&Number.isFinite(p.x)&&Number.isFinite(p.bottom)?{x:p.x,bottom:p.bottom}:null
 }catch{return null}
}
function storedMini(){try{return localStorage.getItem(miniKey)==='1'}catch{return false}}
function save(key:string,value:string){try{localStorage.setItem(key,value)}catch{/* optional preferences */}}
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(n,Math.max(min,max)))
const dockSelector='.teo-premium-bottom-nav,.teo-pd-mobile-purchase'

export function useDesktopAssistant(active:boolean,open:boolean,rtl:boolean,route:string){
 const ref=useRef<HTMLDivElement>(null)
 const [mini,setMini]=useState(storedMini)
 const toggleMini=()=>{const next=!mini;setMini(next);save(miniKey,next?'1':'0')}
 useEffect(()=>{
  const rootNode=ref.current
  if(!rootNode||!active)return
  const root:HTMLDivElement=rootNode
  const mq=window.matchMedia(media)
  const buttonNode=root.querySelector<HTMLButtonElement>('[data-teo-assistant-launcher]')
  if(!buttonNode)return
  const btn:HTMLButtonElement=buttonNode
  const storageKey=()=>mq.matches?desktopKey:mobileKey
  let position=readPosition(storageKey())
  let drag:{id:number;x:number;y:number;start:Position;moved:boolean}|null=null
  let suppressUntil=0
  let frame=0
  const clear=()=>{root.removeAttribute('data-teo-assistant-positioned');root.style.removeProperty('--teo-assistant-left');root.style.removeProperty('--teo-assistant-bottom');root.removeAttribute('data-teo-assistant-dragging')}
  const margin=()=>mq.matches?16:8
  const clearance=()=>{
   const viewport=window.visualViewport
   const visibleBottom=viewport?viewport.offsetTop+viewport.height:window.innerHeight
   let bottom=Math.max(mq.matches?16:12,window.innerHeight-visibleBottom+12)
   for(const node of document.querySelectorAll<HTMLElement>(dockSelector)){
    const r=node.getBoundingClientRect()
    if(getComputedStyle(node).position==='fixed'&&r.width>0&&r.height>0&&r.top<visibleBottom&&r.bottom>visibleBottom-32){
     bottom=Math.max(bottom,window.innerHeight-r.top+8)
    }
   }
   return bottom
  }
  const resize=new ResizeObserver(()=>schedule())
  const docks=new Set<Element>()
  function apply(){
   const minimum=clearance()
   root.style.setProperty('--teo-measured-bottom',minimum+'px')
   for(const node of docks){if(!node.isConnected){resize.unobserve(node);docks.delete(node)}}
   for(const node of document.querySelectorAll(dockSelector)){if(!docks.has(node)){docks.add(node);resize.observe(node)}}
   if(!position||(open&&!mq.matches)){clear();return}
   const b=btn.getBoundingClientRect(),width=root.offsetWidth,height=root.offsetHeight
   if(!width||!height)return
   const r=margin(),topBound=mq.matches?64:12
   const desiredLeft=position.x-(rtl?b.width/2:width-b.width/2)
   root.style.setProperty('--teo-assistant-left',clamp(desiredLeft,r,window.innerWidth-width-r)+'px')
   root.style.setProperty('--teo-assistant-bottom',clamp(position.bottom,minimum,window.innerHeight-height-topBound)+'px')
   root.setAttribute('data-teo-assistant-positioned','')
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;apply()})}
  const remember=()=>{if(position)save(storageKey(),JSON.stringify(position))}
  const current=()=>{const b=btn.getBoundingClientRect(),r=root.getBoundingClientRect();return{x:b.left+b.width/2,bottom:window.innerHeight-r.bottom}}
  const down=(e:PointerEvent)=>{
   if(open||!e.isPrimary||e.button!==0)return
   suppressUntil=0
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:current(),moved:false}
  }
  const move=(e:PointerEvent)=>{
   if(!drag||e.pointerId!==drag.id)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(!drag.moved){
    if(Math.hypot(dx,dy)<7)return
    drag.moved=true
    root.setAttribute('data-teo-assistant-dragging','')
    try{btn.setPointerCapture(e.pointerId)}catch{/* window listeners still cover the drag */}
   }
   if(e.cancelable)e.preventDefault()
   const b=btn.getBoundingClientRect(),m=margin()
   position={x:clamp(drag.start.x+dx,m+b.width/2,window.innerWidth-m-b.width/2),bottom:clamp(drag.start.bottom-dy,clearance(),window.innerHeight-root.offsetHeight-(mq.matches?64:12))}
   apply()
  }
  const end=(e:PointerEvent)=>{
   if(!drag||drag.id!==e.pointerId)return
   if(drag.moved){suppressUntil=performance.now()+650;remember()}
   drag=null
   if(btn.hasPointerCapture(e.pointerId))btn.releasePointerCapture(e.pointerId)
   root.removeAttribute('data-teo-assistant-dragging')
  }
  const click=(e:MouseEvent)=>{if(e.detail!==0&&performance.now()<suppressUntil){e.preventDefault();e.stopImmediatePropagation();suppressUntil=0}}
  const key=(e:KeyboardEvent)=>{
   if(open||!e.altKey||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return
   e.preventDefault()
   if(e.key==='Home'){position=null;try{localStorage.removeItem(storageKey())}catch{/* optional */};clear();return}
   const p=current(),b=btn.getBoundingClientRect(),m=margin()
   position={x:clamp(p.x+(e.key==='ArrowLeft'?-24:e.key==='ArrowRight'?24:0),m+b.width/2,window.innerWidth-m-b.width/2),bottom:clamp(p.bottom+(e.key==='ArrowUp'?24:e.key==='ArrowDown'?-24:0),clearance(),window.innerHeight-root.offsetHeight-(mq.matches?64:12))}
   apply();remember()
  }
  const mode=()=>{position=readPosition(storageKey());drag=null;clear();schedule()}
  // Detect a purchase bar introduced after an asynchronous product load.
  const mutation=new MutationObserver(records=>{
   if(records.some(record=>[...record.addedNodes,...record.removedNodes].some(node=>node instanceof Element&&(node.matches(dockSelector)||node.querySelector(dockSelector)))))schedule()
  })
  mutation.observe(document.body,{childList:true,subtree:true})
  resize.observe(root)
  btn.addEventListener('pointerdown',down)
  btn.addEventListener('click',click,true)
  btn.addEventListener('keydown',key)
  window.addEventListener('pointermove',move,{passive:false})
  window.addEventListener('pointerup',end)
  window.addEventListener('pointercancel',end)
  window.addEventListener('resize',schedule)
  window.visualViewport?.addEventListener('resize',schedule)
  window.visualViewport?.addEventListener('scroll',schedule)
  mq.addEventListener('change',mode)
  apply()
  return ()=>{
   if(frame)cancelAnimationFrame(frame)
   mutation.disconnect();resize.disconnect()
   btn.removeEventListener('pointerdown',down)
   btn.removeEventListener('click',click,true)
   btn.removeEventListener('keydown',key)
   window.removeEventListener('pointermove',move)
   window.removeEventListener('pointerup',end)
   window.removeEventListener('pointercancel',end)
   window.removeEventListener('resize',schedule)
   window.visualViewport?.removeEventListener('resize',schedule)
   window.visualViewport?.removeEventListener('scroll',schedule)
   mq.removeEventListener('change',mode)
   root.style.removeProperty('--teo-measured-bottom')
   clear()
  }
 },[active,open,rtl,mini,route])
 return {ref,mini,toggleMini}
}

// Articulated original TEO mascot, no background or frame.
export function DesktopAssistantFace(){
 return <span className="teo-desktop-assistant-face teo-live-mascot" aria-hidden="true">
  <span className="teo-live-shadow"/>
  <span className="teo-live-rig">
   <span className="teo-live-leg teo-live-leg-left"><span className="teo-live-foot"/></span>
   <span className="teo-live-leg teo-live-leg-right"><span className="teo-live-foot"/></span>
   <span className="teo-live-arm teo-live-arm-left"><span className="teo-live-elbow"/><span className="teo-live-hand"><i/></span></span>
   <span className="teo-live-arm teo-live-arm-right"><span className="teo-live-elbow"/><span className="teo-live-hand"><i/></span></span>
   <span className="teo-live-neck"/>
   <span className="teo-live-body"><span className="teo-live-chest"><b>T</b></span><span className="teo-live-panel"/></span>
   <span className="teo-live-head">
    <span className="teo-live-ear teo-live-ear-left"/><span className="teo-live-ear teo-live-ear-right"/>
    <span className="teo-live-shell">
     <span className="teo-live-visor">
      <span className="teo-live-eyes"><i/><i/></span>
      <span className="teo-live-smile"/>
     </span>
     <span className="teo-live-chin"/>
    </span>
   </span>
  </span>
 </span>
}
