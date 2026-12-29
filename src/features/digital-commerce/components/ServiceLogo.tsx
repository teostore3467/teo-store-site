// TEO_MONO_BRANDS_V4
// TEO_BRAND_PRICE_V3
import ServiceBrandFallback, { localBrandPng } from './ServiceBrandFallback'
// TEO_SUPPLIER_DISPLAY_V2
import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'

type ServiceLogoProps = { serviceSlug: string; fallback: string; className?: string; fallbackUrl?: string | null; coverMode?: boolean; adaptiveTone?: boolean; adminTile?: boolean; headingTone?: boolean }
type LogoRow = { logo_path: string; logo_light_path: string | null; logo_dark_path: string | null }
const urlFor = (path?: string | null) => path ? supabase.storage.from('service-logos').getPublicUrl(path).data.publicUrl : null

export function invalidateServiceLogo(slug: string) {
  logoCache.delete(slug)
  resolvedLogos.delete(slug)
  window.dispatchEvent(new CustomEvent('teo-service-logo-change', { detail: slug }))
}

// One shared theme observer rather than one observer for each catalog card.
const themeListeners = new Set<(mode: 'light' | 'dark') => void>()
let themeObserver: MutationObserver | undefined
const currentTheme = (): 'light' | 'dark' => document.documentElement.dataset.teoTheme === 'light' ? 'light' : 'dark'
function subscribeTheme(listener: (mode: 'light' | 'dark') => void) {
  themeListeners.add(listener)
  if (!themeObserver) {
    themeObserver = new MutationObserver(() => themeListeners.forEach(fn => fn(currentTheme())))
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-teo-theme'] })
  }
  listener(currentTheme())
  return () => {
    themeListeners.delete(listener)
    if (!themeListeners.size) { themeObserver?.disconnect(); themeObserver = undefined }
  }
}

const resolvedLogos = new Map<string,LogoRow|null>()
const logoCache = new Map<string,{until:number;request:Promise<LogoRow|null>}>()
function loadLogo(slug:string):Promise<LogoRow|null>{
  const existing=logoCache.get(slug);if(existing&&existing.until>Date.now())return existing.request
  const request=(async()=>{
    // Read the parent service's saved logo through a restricted public RPC.
    const themed=await supabase.rpc('teo_public_service_theme_logos_v2',{p_service_slug:slug}).maybeSingle()
    if(!themed.error&&themed.data)return themed.data as LogoRow
    const published=await supabase.rpc('teo_public_parent_logo_v1',{p_service_slug:slug}).maybeSingle()
    if(!published.error && published.data && typeof published.data==='object' && ('logo_light_path' in published.data || 'logo_dark_path' in published.data))return published.data as LogoRow
    // Compatibility with existing deployments and existing direct permissions.
    const direct=await supabase.from('service_logos').select('logo_path,logo_light_path,logo_dark_path').eq('service_slug',slug).maybeSingle()
    if(!direct.error && direct.data)return direct.data as LogoRow
    if(!published.error && published.data)return {...published.data,logo_light_path:null,logo_dark_path:null} as LogoRow
    // Some deployments allow reading the canonical path but not legacy columns.
    const canonical=await supabase.from('service_logos').select('logo_path').eq('service_slug',slug).maybeSingle()
    if(!canonical.error && canonical.data)return {...canonical.data,logo_light_path:null,logo_dark_path:null} as LogoRow
    if(published.error && direct.error && canonical.error)throw published.error
    return null
  })()
  logoCache.set(slug,{until:Date.now()+60_000,request})
  void request.then(value=>{
    if(logoCache.get(slug)?.request===request){
      resolvedLogos.set(slug,value)
      if(resolvedLogos.size>256){const first=resolvedLogos.keys().next().value;if(first!==undefined)resolvedLogos.delete(first)}
    }
  }).catch(()=>{if(logoCache.get(slug)?.request===request)logoCache.delete(slug)})
  return request
}
// Inspect only the opt-in plan logos, and only after they have loaded.
type LogoKind = 'mono' | 'dark-tile' | 'artwork' | 'unknown'
const logoKindCache = new Map<string, Promise<LogoKind>>()
function inspectLogoPixels(img: HTMLImageElement): LogoKind {
  const canvas=document.createElement('canvas')
  canvas.width=64;canvas.height=64
  const context=canvas.getContext('2d',{willReadFrequently:true})
  if(!context)return 'unknown'
  context.drawImage(img,0,0,64,64)
  const pixels=context.getImageData(0,0,64,64).data
  let transparent=0,visible=0,colored=0
  let min=255,max=0
  for(let i=0;i<pixels.length;i+=4){
    if(pixels[i+3]<32){transparent++;continue}
    if(pixels[i+3]<160)continue
    visible++
    const high=Math.max(pixels[i],pixels[i+1],pixels[i+2])
    const low=Math.min(pixels[i],pixels[i+1],pixels[i+2])
    if(high-low>25)colored++
    min=Math.min(min,low);max=Math.max(max,high)
  }
  // Only a transparent, nearly flat, achromatic mark may be recolored.
  if(transparent>=82&&visible>=12&&colored/visible<=.015&&max-min<=75)return 'mono'
  // An opaque dark neutral logo tile may be inverted safely; full-colour artwork may not.
  if(transparent<82&&visible>0&&colored/visible<=.015&&max>=205&&max-min>80){
    const edge=[0,63,4032,4095,31,4063,1984,2047]
    if(edge.every(i=>pixels[i*4+3]>230&&Math.max(pixels[i*4],pixels[i*4+1],pixels[i*4+2])<145))return 'dark-tile'
  }
  return 'artwork'
}
function logoKindFor(src:string,img:HTMLImageElement):Promise<LogoKind>{
  const cached=logoKindCache.get(src)
  if(cached)return cached
  const request=(async():Promise<LogoKind>=>{
    try{return inspectLogoPixels(img)}catch{
      // Public storage normally supports CORS. Do not break the visible image
      // if a server refuses anonymous canvas access.
      return new Promise(resolve=>{
        const probe=new Image()
        const timer=window.setTimeout(()=>{probe.onload=null;probe.onerror=null;resolve('unknown')},3500)
        const finish=(kind:LogoKind)=>{window.clearTimeout(timer);probe.onload=null;probe.onerror=null;resolve(kind)}
        probe.crossOrigin='anonymous'
        probe.onload=()=>{try{finish(inspectLogoPixels(probe))}catch{finish('unknown')}}
        probe.onerror=()=>finish('unknown')
        probe.src=src
      })
    }
  })()
  if(logoKindCache.size>=256){const first=logoKindCache.keys().next().value;if(first!==undefined)logoKindCache.delete(first)}
  logoKindCache.set(src,request)
  return request
}
export default function ServiceLogo({serviceSlug, fallback, fallbackUrl, className='h-full w-full object-cover', coverMode=false, adaptiveTone=false, adminTile=false, headingTone=false}: ServiceLogoProps) {
  const [theme,setTheme]=useState(currentTheme)
  useEffect(()=>subscribeTheme(setTheme),[])
  const [row,setRow] = useState<{slug:string; data:LogoRow|null}|null>(()=>resolvedLogos.has(serviceSlug)?{slug:serviceSlug,data:resolvedLogos.get(serviceSlug)??null}:null)
  const [failed,setFailed] = useState<string[]>([])
  const [kinds,setKinds]=useState<Record<string,LogoKind>>({})
  useEffect(()=>{
    let current=true
    setFailed([])
    const load=async()=>{
      try {
        const data=await loadLogo(serviceSlug)
        if(current) setRow({slug:serviceSlug,data})
      } catch { if(current)setRow(old=>old?.slug===serviceSlug?old:{slug:serviceSlug,data:null}) }
    }
    const refresh=(event:Event)=>{if((event as CustomEvent<string>).detail===serviceSlug){setFailed([]);void load()}}
    window.addEventListener('teo-service-logo-change',refresh)
    void load()
    return ()=>{current=false;window.removeEventListener('teo-service-logo-change',refresh)}
  },[serviceSlug])
  const logo=row?.slug===serviceSlug?row.data:null
  const preferred=urlFor(adminTile?logo?.logo_light_path:theme==='light'?logo?.logo_light_path:logo?.logo_dark_path)
  const ludo=/^(?:ludostar|ludo-star(?:-[a-z0-9-]+)?)$/i.test(serviceSlug)||fallbackUrl==='/teo-supplier/ludo-star.png'
  const candidates= ludo ? [] : [preferred,urlFor(logo?.logo_path),urlFor(adminTile?logo?.logo_dark_path:theme==='light'?logo?.logo_dark_path:logo?.logo_light_path),(localBrandPng(serviceSlug,fallback)?undefined:fallbackUrl)].filter(x=>x!=='/teo-supplier/ludo-star.png')
  const src=candidates.find((x):x is string=>!!x&&!failed.includes(x))
  const autoTone=adminTile||(adaptiveTone&&(headingTone||src!==preferred))
  return src ? <img key={src} src={src} alt="" loading="lazy" data-teo-brand-tone={/^(?:osn)(?:$|[-+_\s])/i.test(serviceSlug)||/^osn\+?$/i.test(fallback)?'mono':undefined} data-teo-logo-kind={autoTone?(kinds[src]??'unknown'):undefined} onLoad={autoTone?event=>{void logoKindFor(src,event.currentTarget).then(value=>setKinds(old=>old[src]===value?old:{...old,[src]:value}))}:undefined} className={className} style={{display:"block",width:"100%",height:"100%",objectFit:coverMode?"contain":"cover",padding:0,margin:0,backgroundColor:coverMode?"transparent":"#192638"}} onError={()=>setFailed(old=>[...old,src])}/> : <ServiceBrandFallback slug={serviceSlug} label={fallback}/>
}
