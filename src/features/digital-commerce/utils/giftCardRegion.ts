// TEO_BRAND_PRICE_V3
// Region display only — never changes checkout currency, stock, IDs or routing.
import { countryNames } from './countryNames'
export type GiftRegion=string
type Named={
 id?:string|null;slug?:string|null;name?:string|null;name_ar?:string|null;name_fr?:string|null
 shortName?:string|null;short_name_ar?:string|null;short_name_fr?:string|null
 label?:string|null;label_ar?:string|null;label_fr?:string|null;category?:string|null
}
type Group=Named&{plans?:readonly Named[]}
type Service=Named&{groups?:readonly Group[]}
const norm=(s:string)=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ـ/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const fields=(v?:Named)=>v?[v.slug,v.name,v.name_fr,v.name_ar,v.shortName,v.short_name_fr,v.short_name_ar,v.label,v.label_fr,v.label_ar].filter((s):s is string=>typeof s==='string'&&!!s.trim()):[]
const names=new Map<string,Set<string>>()
const addName=(s:string,code:string)=>{const n=norm(s);if(!n)return;let found=names.get(n);if(!found){found=new Set();names.set(n,found)}found.add(code)}
for(const [code,labels] of Object.entries(countryNames)){for(const name of labels.slice(0,3))addName(name,code)}
const aliases:Record<string,string[]>={
 US:['USA','United States of America','America','American','américain','américaine','الولايات المتحدة الأمريكية','أمريكا','امريكي','امريكية','أمريكي','أمريكية'],
 TR:['Turkey','Türkiye','Turquie','Turkish','turc','turque','تركي','تركية','تركيا'],
 GB:['UK','Great Britain','Britain','United Kingdom','British','Royaume Uni','Grande Bretagne','بريطانيا','بريطاني','بريطانية','المملكة المتحدة'],
 AE:['UAE','الإمارات','اماراتي','اماراتية','Emirates','Émirats'],
 SA:['KSA','السعودية','سعودي','سعودية','Saudi','Saudi Arabian'],
 FR:['French','français','française','فرنسي','فرنسية'],
 DE:['German','allemand','allemande','ألماني','ألمانية'],
 CA:['Canadian','canadien','canadienne','كندي','كندية'],
 JP:['Japanese','japonais','japonaise','ياباني','يابانية'],
 IN:['Indian','indien','indienne','هندي','هندية'],
 BR:['Brazilian','brésilien','brésilienne','برازيلي','برازيلية'],
 EG:['Egyptian','égyptien','égyptienne','مصري','مصرية'],
 MA:['Moroccan','marocain','marocaine','مغربي','مغربية'],
 MR:['Mauritanian','mauritanien','mauritanienne','موريتاني','موريتانية'],
 KR:['South Korea','Corée du Sud','كوريا الجنوبية'],
 RU:['Russia','Russie','روسيا'],
 TW:['Taiwan','Taïwan','تايوان'],
 CN:['Chinese','chinois','chinoise','صيني','صينية'],
 ES:['Spanish','espagnol','espagnole','إسباني','إسبانية'],
 IT:['Italian','italien','italienne','إيطالي','إيطالية'],
 AU:['Australian','australien','australienne','أسترالي','أسترالية'],
}
for(const [code,labels] of Object.entries(aliases))for(const label of labels)addName(label,code)
const longest=Math.max(...Array.from(names.keys(),s=>s.split(' ').length))
const commonCodes=new Set(['US','TR','UK','GB','FR','DE','CA','JP','IN','BR','EG','MA','MR','AE','SA','KR','RU','CN','ES','IT','AU','MX','NL','BE','CH','SE','NO','FI','DK','PL','PT','QA','KW','OM','BH','TN','DZ','NG','ZA','MY','SG','HK','TW','TH','PH','VN','PK','BD','AR','CL','CO','PE','NZ'])
const codeMap=new Map(Object.entries(countryNames).map(([code,labels])=>[labels[3],code]))
const cache=new Map<string,readonly string[]>()
function detected(raw:string):readonly string[]{
 const prev=cache.get(raw);if(prev)return prev
 const countries=new Set<string>()
 for(const emoji of raw.matchAll(/[\u{1F1E6}-\u{1F1FF}]{2}/gu)){
  const code=Array.from(emoji[0],c=>String.fromCharCode(c.codePointAt(0)!-0x1F1E6+65)).join('')
  if(Object.hasOwn(countryNames,code))countries.add(code)
 }
 const tokens=norm(raw).split(' ')
 for(let i=0;i<tokens.length;){
  let found=false
  for(let length=Math.min(longest,tokens.length-i);length>0;length--){
   const codes=names.get(tokens.slice(i,i+length).join(' '))
   if(codes){for(const code of codes)countries.add(code);i+=length;found=true;break}
  }
  if(!found)i++
 }
 // Explicit uppercase suffix, parentheses, or common country code in a
 // regional product label. Do not mistake brand words like Google AI or
 // ordinary French/English words for ISO country codes.
 const rawTokens=raw.match(/[\p{L}\p{N}]+/gu)??[]
 for(let i=0;i<rawTokens.length;i++){
  const word=rawTokens[i],upper=word.toUpperCase()
  const next=rawTokens[i+1]??''
  const end=i===rawTokens.length-1||/^\d/.test(next)
  if(word===upper&&/^[A-Z]{2}$/.test(word)&&end&&commonCodes.has(upper))countries.add(upper==='UK'?'GB':upper)
  if(word===upper&&/^[A-Z]{3}$/.test(word)&&end&&codeMap.has(upper)&&!['PRO','MAX','VIP','APP','NEW','PAY','ALL','ONE','CAN','AND','ARE','EST','MAR'].includes(upper))countries.add(codeMap.get(upper)!)
 }
 const explicitCode=/(?:\(|\s[-–—·|]\s|\sregion\s*[:=]\s*)([A-Z]{2})(?:\)|\s*$)/u.exec(raw)?.[1]
 if(explicitCode&&Object.hasOwn(countryNames,explicitCode))countries.add(explicitCode)
 // TR and US also occur as lower-case slug suffixes in pre-existing records.
 const slug=/(?:-|_)(usa|us|tr|turkey|turkiye|turquie)(?:$|[-_]\d)/i.exec(raw)?.[1]?.toLowerCase()
 if(slug)countries.add(['usa','us'].includes(slug)?'US':'TR')
 if(/(?:^|\s)(?:TR|TRY|TL)\s*\d|\d\s*(?:TRY|TL|TR)(?:\s|$)/.test(raw)||raw.includes('₺'))countries.add('TR')
 const result=[...countries].filter(code=>code!=='ID');if(cache.size>=4096)cache.clear();cache.set(raw,result)
 return result
}
function explicit(v?:Named):Set<string>{return new Set(fields(v).flatMap(detected))}
export function giftCardBrand(s:Named):'apple'|'googleplay'|'googlepay'|'playstation'|undefined{
 const n=norm(fields(s).join(' '))
 if(/\b(?:apple|itunes|app store)\b|ابل|ايتونز/.test(n)&&!/\b(?:apple tv|apple music|icloud)\b/.test(n)&&(/\b(?:gift|itunes|card|carte|recharge)\b|بطاق/.test(n)||/gift|carte|بطاق/i.test(s.category??'')||n==='apple'||explicit(s).size>0))return 'apple'
 if(/\bgoogle\s*play\b/.test(n))return 'googleplay'
 if(/\bgoogle\s*pay\b/.test(n))return 'googlepay'
 if(/\bplay\s*station\b|\bpsn\b|بلايستيشن/.test(n))return 'playstation'
 return undefined
}
const isUsdAmount=(plan?:Named)=>fields(plan).some(s=>/^(?:usd\s*\d+(?:[.,]\d+)?|\d+(?:[.,]\d+)?\s*usd)$/i.test(s.trim()))
const genericAppleGroup=(group?:Named)=>!!group&&fields(group).some(s=>['apple gift card','apple itunes gift card','itunes gift card','app store gift card'].includes(norm(s)))
export function giftCardRegion(service:Service,group?:Group,plan?:Named):GiftRegion|undefined{
 const countries=new Set<string>([...explicit(service),...explicit(group),...explicit(plan)])
 if(countries.size)return countries.size===1?[...countries][0]:undefined
 const brand=giftCardBrand(service)
 if(brand==='googleplay'&&norm(service.slug??'')==='google play usd')return 'US'
 if(brand==='apple'&&norm(service.slug??'')==='apple itunes gift card'&&genericAppleGroup(group)&&isUsdAmount(plan))return 'US'
 return undefined
}
export function serviceGiftRegion(service:Service):GiftRegion|undefined{
 const base=giftCardRegion(service)
 const rows=service.groups?.flatMap(group=>group.plans?.length?group.plans.map(plan=>giftCardRegion(service,group,plan)):[giftCardRegion(service,group)])??[]
 if(!rows.length)return base
 const first=rows[0]
 return first&&rows.every(r=>r===first)?first:undefined
}
export function giftRegionName(region:GiftRegion,language:'ar'|'fr'){
 return countryNames[region]?.[language==='ar'?0:1]??region
}
export function regionalServiceName(service:Service,base:string,language:'ar'|'fr'):string{
 const region=serviceGiftRegion(service);if(!region)return base
 const brand=giftCardBrand(service)
 const country=region==='US'?'USA':region==='TR'?'Turkey':giftRegionName(region,language)
 if(brand==='apple')return 'Apple Gift Card '+country
 if(brand==='playstation')return (fields(service).some(s=>/play\s*station\s+store|psn\s+store/i.test(s))?'PlayStation Store ':'PlayStation ')+country
 if(brand==='googleplay'&&/gift|card|carte|بطاق/i.test(fields(service).join(' ')+' '+(service.category??'')))return 'Google Play '+country
 if(brand==='googlepay'&&/gift|card|carte|بطاق/i.test(fields(service).join(' ')+' '+(service.category??'')))return 'Google Pay '+country
 if(detected(base).includes(region))return base
 return base+' · '+country
}
