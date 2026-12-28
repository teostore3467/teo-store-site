import { useEffect, useState } from 'react'

export type CartLine = { id: string; slug: string; groupId: string; planId: string }
const key = 'teo_digital_cart_v1'
const eventName = 'teo-digital-cart-change'
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export function readCart(): CartLine[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) || '[]')
    if (!Array.isArray(value)) return []
    const seen = new Set<string>()
    return value.filter((v): v is CartLine => {
      if (!v || typeof v.id !== 'string' || !uuid.test(v.id) || seen.has(v.id) || typeof v.slug !== 'string' || !/^[a-z0-9_-]{1,150}$/i.test(v.slug) || typeof v.groupId !== 'string' || !uuid.test(v.groupId) || typeof v.planId !== 'string' || !uuid.test(v.planId)) return false
      seen.add(v.id); return true
    }).slice(0,10)
  } catch { return [] }
}
function writeCart(lines: CartLine[]) {
  localStorage.setItem(key, JSON.stringify(lines))
  window.dispatchEvent(new Event(eventName))
}
// TEO_CART_UUID_V1
function newLocalCartId() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 15) | 64
  bytes[8] = (bytes[8] & 63) | 128
  const hex = Array.from(bytes, value => value.toString(16).padStart(2,'0')).join('')
  return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-')
}
export function addCartLine(line: Omit<CartLine,'id'>) {
  const cart = readCart()
  if (cart.length >= 10 || !uuid.test(line.groupId) || !uuid.test(line.planId)) return false
  try { writeCart([...cart,{...line,id:newLocalCartId()}]); return true } catch { return false }
}
export function removeCartLine(id: string) { try { writeCart(readCart().filter(x=>x.id!==id)) } catch { /* storage unavailable */ } }
export function removePurchasedCartLines(ids: string[]) { try { const set=new Set(ids); writeCart(readCart().filter(x=>!set.has(x.id))) } catch { /* storage unavailable */ } }
export function useCart() {
  const [lines,setLines] = useState(readCart)
  useEffect(()=>{
    const update=()=>setLines(readCart())
    window.addEventListener(eventName,update);window.addEventListener('storage',update)
    return()=>{window.removeEventListener(eventName,update);window.removeEventListener('storage',update)}
  },[])
  return lines
}
