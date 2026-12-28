import {useEffect,useSyncExternalStore} from 'react'
import {fetchPublicCatalogStrict,type PublicServiceCatalogItem} from '../data/supabaseServiceCatalog'

// Public browsing only: the cart, product details and checkout still fetch
// fresh prices and availability with their existing validation.
const ttl=45_000
type Snapshot={catalog:PublicServiceCatalogItem[];loading:boolean;refreshing:boolean;failed:boolean}
let snapshot:Snapshot={catalog:[],loading:true,refreshing:false,failed:false}
let loadedAt:number|undefined
let running:Promise<void>|undefined
const listeners=new Set<()=>void>()
const subscribe=(fn:()=>void)=>{listeners.add(fn);return()=>{listeners.delete(fn)}}
const getSnapshot=()=>snapshot
const publish=(next:Snapshot)=>{snapshot=next;listeners.forEach(fn=>fn())}
function refresh(force=false){
 if(running)return running
 if(!force&&loadedAt!==undefined&&Date.now()-loadedAt<ttl)return Promise.resolve()
 publish({...snapshot,loading:loadedAt===undefined&&snapshot.catalog.length===0,refreshing:true,failed:false})
 running=fetchPublicCatalogStrict().then(catalog=>{
  loadedAt=Date.now()
  publish({catalog,loading:false,refreshing:false,failed:false})
 }).catch(()=>{publish({...snapshot,loading:false,refreshing:false,failed:true})})
 .finally(()=>{running=undefined})
 return running
}
export function invalidatePublicCatalog(){
 loadedAt=undefined
 if(listeners.size)void (running??Promise.resolve()).then(()=>refresh(true))
}
export function useLiveCatalog(){
 const state=useSyncExternalStore(subscribe,getSnapshot,getSnapshot)
 useEffect(()=>{
  const onVisible=()=>{if(document.visibilityState==='visible')void refresh()}
  void refresh()
  window.addEventListener('focus',onVisible)
  document.addEventListener('visibilitychange',onVisible)
  return()=>{window.removeEventListener('focus',onVisible);document.removeEventListener('visibilitychange',onVisible)}
 },[])
 return {...state,retry:()=>refresh(true)}
}

// TEO_DETAILS_SNAPSHOT_V3 — public, in-memory browsing data only.
export function peekBrowsingService(slug:string|undefined):PublicServiceCatalogItem|null{
 if(!slug||loadedAt===undefined||Date.now()-loadedAt>ttl)return null
 return snapshot.catalog.find(item=>item.slug.trim().toLowerCase()===slug.trim().toLowerCase())??null
}
