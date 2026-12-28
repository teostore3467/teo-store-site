import type { GiftRegion } from '../utils/giftCardRegion'
import './giftRegionFlag.css'

// A small independent flag emblem overlays, rather than recolours, the saved logo.
const stars=Array.from({length:9},(_,row)=>
 Array.from({length:row%2===0?6:5},(_,col)=>({
  x:row%2===0?6.33+col*12.66:12.66+col*12.66,
  y:3.85+row*5.77
 }))).flat()
const starPoints=(x:number,y:number,r:number,rotation=-90)=>Array.from({length:10},(_,i)=>{
 const a=(rotation+i*36)*Math.PI/180,rad=i%2===0?r:r*.382
 return (x+Math.cos(a)*rad).toFixed(3)+','+(y+Math.sin(a)*rad).toFixed(3)
}).join(' ')
const americanStars=stars.map(({x,y})=>starPoints(x,y,3.15))
const turkishStar=starPoints(77,40,13,-180)
export default function GiftRegionFlag({region}:{region:GiftRegion|undefined}){
 if(!region)return null
 return <span className="teo-gift-region-flag" data-region={region} aria-hidden="true" title={region}>
  {region==='US'?
    <svg viewBox="0 0 190 100" preserveAspectRatio="none" aria-hidden="true">
     <rect width="190" height="100" fill="#fff"/>
     {Array.from({length:7},(_,i)=><rect key={i} x="0" y={i*200/13} width="190" height={100/13} fill="#b31942"/>)}
     <rect width="76" height={700/13} fill="#0a3161"/>
     {americanStars.map((points,i)=><polygon key={i} points={points} fill="white"/>)}
    </svg>:
    region==='TR'?<svg viewBox="0 0 120 80" preserveAspectRatio="none" aria-hidden="true">
     <rect width="120" height="80" fill="#e30a17"/>
     <circle cx="43" cy="40" r="20" fill="#fff"/>
     <circle cx="49" cy="40" r="16" fill="#e30a17"/>
     <polygon points={turkishStar} fill="#fff"/>
    </svg>:<img src={import.meta.env.BASE_URL+'teo-flags-v3/'+region.toLowerCase()+'.png'} alt="" loading="lazy" decoding="async"/>}
 </span>
}
