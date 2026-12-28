import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { supabase } from '../../../lib/supabase'
import './favorites.css'

const prefix='teo_favorites_v1:'
const validKey=(v:unknown):v is string=>typeof v==='string'&&v.length>0&&v.length<=500
const parse=(raw:string|null):string[]=>{
 try{const value:unknown=JSON.parse(raw??'[]');return Array.isArray(value)?[...new Set(value.filter(validKey))].slice(0,1000):[]}catch{return []}
}
type State={scope:string|null;keys:string[];persistent:boolean}
type Favorites=State&{toggle:(key:string)=>void;remove:(keys:string[])=>void}
const Context=createContext<Favorites|null>(null)

export function FavoritesProvider({children}:{children:ReactNode}){
 const [state,setState]=useState<State>({scope:null,keys:[],persistent:true})
 const ref=useRef(state)
 const publish=useCallback((next:State)=>{ref.current=next;setState(next)},[])
 useEffect(()=>{
  let live=true
  // The auth listener provides the initial session and subsequent identity changes.
  // A list belongs to one identity on this device; guest and account lists never mix.
  const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{
   if(!live)return
   const scope=prefix+(session?.user.id??'guest')
   if(ref.current.scope===scope)return
   try{publish({scope,keys:parse(localStorage.getItem(scope)),persistent:true})}
   catch{publish({scope,keys:[],persistent:false})}
  })
  const sync=(e:StorageEvent)=>{
   const current=ref.current
   if(current.scope&&(e.key===current.scope||e.key===null)){
    try{publish({...current,keys:parse(localStorage.getItem(current.scope)),persistent:true})}
    catch{publish({...current,persistent:false})}
   }
  }
  window.addEventListener('storage',sync)
  return ()=>{live=false;subscription.unsubscribe();window.removeEventListener('storage',sync)}
 },[publish])
 const change=useCallback((update:(keys:string[])=>string[])=>{
  const current=ref.current
  if(!current.scope)return
  let keys=current.keys,persistent=current.persistent
  // Read the newest on-disk copy when available; preserve in-memory changes
  // when access to browser storage is unavailable.
  if(persistent)try{keys=parse(localStorage.getItem(current.scope))}catch{persistent=false}
  const next=update(keys)
  try{localStorage.setItem(current.scope,JSON.stringify(next));persistent=true}
  catch{persistent=false}
  publish({scope:current.scope,keys:next,persistent})
 },[publish])
 const toggle=useCallback((key:string)=>{if(validKey(key))change(keys=>keys.includes(key)?keys.filter(k=>k!==key):[key,...keys].slice(0,1000))},[change])
 const remove=useCallback((keys:string[])=>{const removed=new Set(keys);change(previous=>previous.filter(k=>!removed.has(k)))},[change])
 return <Context.Provider value={{...state,toggle,remove}}>{children}</Context.Provider>
}
export function useFavorites(){const state=useContext(Context);if(!state)throw Error('FavoritesProvider missing');return state}
