export function safeCheckout(lines: {q:number;p?:{active:boolean;price_mru:number;max_qty:number;minimum_qty?:number;stock:number}}[], browse:boolean){
 return !browse && lines.length>0 && lines.length<=50 && lines.every(({q,p})=>
  !!p && p.active===true && Number.isSafeInteger(q) && q>=Math.max(1,p.minimum_qty??1)
  && q<=Math.min(100,p.max_qty,p.stock) && Number.isFinite(p.price_mru) && p.price_mru>0)
}

export function estimateCart(lines:{qty:number;price:number|null}[]){
 if(!lines.length||lines.some(l=>!Number.isSafeInteger(l.qty)||l.qty<1||l.qty>100||
  !Number.isFinite(l.price)||Number(l.price)<=0))return null
 return lines.reduce((s,l)=>s+l.qty*Number(l.price),0)
}

export function interpret(text:string){
 const input=text.normalize('NFKD').replace(/\p{M}|ـ/gu,'').toLowerCase()
  .replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[?؟!،]/g,' ')
 if(/(?:الدعم|المساعده|مساعدة|خدمة الزبائن|استرجاع|استرداد|الغاء|support|assistance|remboursement|annuler|retour|service client)/u.test(input))return {intent:'support'} as const
 const tokens=input.trim().split(/\s+/)
 if(tokens.some(w=>/^(commande[s]?|suivi|suivre|طلبي|طلباتي|تتبع|الطلبات)$/.test(w)))return {intent:'orders'} as const
 if(tokens.some(w=>/^(paiement|payer|acheter|achat|ادفع|اشتري|الدفع|الشراء|دفع)$/.test(w)))return {intent:'payment'} as const
 if(tokens.some(w=>/^(livraison|livrer|الشحن|التوصيل|توصيل)$/.test(w)))return {intent:'delivery'} as const
 if(tokens.some(w=>/^(panier|السلة|سلتي|سلة)$/.test(w)))return {intent:'cart'} as const
 const budget=input.match(/(?:moins de|jusqu a|jusqu'a|maximum|max|budget|اقل من|بحدود|حتى|حتي|ميزانية|تحت|بحد اقصى|بحد اقصي)\s*[:=]?\s*(\d{1,8})/)
 const query=input.replace(budget?.[0]??'','').split(/\s+/).filter(w=>! /^(ابحث|اريد|عن|لي|اعرض|اوقية|هل|يوجد|عندكم|mru|je|cherche|veux|un|une|des|montre|moi|pour|le|la|de|a|en|du)$/.test(w)).join(' ').trim()
 return {intent:'catalog',query,max:budget?Number(budget[1]):null} as const
}

export function inspectProduct(p:{images:string[];size_required_v7?:boolean;size_v7?:string;stock:number;price_mru:number},
 c:{supplier_platform?:string;supplier_sku?:string;verified?:boolean;weight_g?:number}|undefined,priceOK:boolean){
 const flags:string[]=[]
 if(c?.supplier_platform!=='SHEIN'||!c.verified||!c.supplier_sku?.trim())flags.push('supplier')
 if(!(p.stock>0))flags.push('stock')
 if(!(Number(c?.weight_g)>0))flags.push('weight')
 if(!priceOK||!(p.price_mru>0))flags.push('price')
 if(p.size_required_v7&&!p.size_v7?.trim())flags.push('size')
 if(p.images.length<5||p.images.length>8||new Set(p.images).size!==p.images.length)flags.push('photos')
 return flags
}
