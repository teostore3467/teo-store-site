// TEO_BRAND_PRICE_V3
// TEO_SUPPLIER_DISPLAY_V2
// TEO_INDEPENDENT_REGIONS_V3
// TEO_REGION_SERVICES_V2
import { giftCardBrand, giftCardRegion, serviceGiftRegion } from '../../digital-commerce/utils/giftCardRegion'
import type { PublicServiceCatalogItem } from '../../digital-commerce/data/supabaseServiceCatalog'
export type Service = PublicServiceCatalogItem
export const normalize = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ـ/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
type Identity = Pick<Service,'slug'|'name'|'name_ar'|'name_fr'>
const identity = (s: Identity) => normalize([s.slug,s.name,s.name_ar,s.name_fr].filter(Boolean).join(' '))
export const isRetiredService = (s: Identity) => /\be\s*sim\b|\besim\b|شريحة الكترونية|شريحه الكترونيه|teo market/.test(identity(s))
export const publicServices = (catalog: readonly Service[]) => {
 const seen = new Set<string>()
 return catalog.filter(s => {
  const slug = s.slug.trim().toLowerCase()
  if (!slug || seen.has(slug) || isRetiredService(s) || !s.groups.some(g=>g.plans.some(p=>Number.isFinite(p.price)&&p.price>0))) return false
  seen.add(slug)
  return true
 })
}
const arts: [string,RegExp,string][] = [
 ['instagram',/instagram/,'Instagram'],['facebook',/facebook/,'Facebook'],['tiktok',/tiktok|tik tok/,'TikTok'],['likee',/likee/,'Likee'],['bigo',/bigo/,'BIGO Live'],['poppo',/poppo/,'Poppo Live'],['discord',/discord/,'Discord'],['mcafee',/mcafee/,'McAfee'],['kaspersky',/kaspersky/,'Kaspersky'],['bitdefender',/bitdefender/,'Bitdefender'],['norton',/norton/,'Norton'],['eset',/\beset\b/,'ESET'],['avast',/avast/,'Avast'],
 ['chatgpt',/chat\s*gpt|openai|شات جي بي تي/,'ChatGPT'],['claude',/claude|anthropic|كلود/,'Claude'],['gemini',/gemini|google ai|goole ai|جيميني/,'Gemini'],['capcut',/cap\s*cut|كاب كات|كابكوت/,'CapCut'],['kling',/kling/,'Kling AI'],['grok',/grok/,'Grok'],['pubg',/pubg|ببجي/,'PUBG Mobile'],['free-fire',/free\s*fire|فري فاير/,'Free Fire'],['efootball',/e\s*football|konami|اي فوتبول/,'eFootball'],['apple',/apple|app store|itunes/,'Apple'],['playstation',/play\s*station|psn/,'PlayStation'],['steam',/\bsteam\b/,'Steam'],['netflix',/netflix|نتفلكس/,'Netflix'],['spotify',/spotify/,'Spotify'],['shahid',/shahid|شاهد/,'Shahid'],
 ['telegram',/telegram/,'Telegram Premium'],['antigravity',/antigravity/,'Antigravity'],['ludo',/ludo/,'Ludo Star'],['wink',/\bwink\b/,'Wink'],['perplexity',/perplexity/,'Perplexity'],['genspark',/genspark/,'Genspark'],['deepseek',/deep\s*seek/,'DeepSeek'],['copilot',/copilot/,'Copilot'],['poe',/\bpoe\b/,'Poe'],['manus',/manus/,'Manus'],['codex',/codex/,'Codex'],['gamma',/\bgamma\b/,'Gamma AI'],['runway',/runway/,'Runway'],['veo',/\bveo\b/,'Veo'],['higgsfield',/higgsfield/,'Higgsfield'],['suno',/suno/,'Suno'],['elevenlabs',/eleven\s*labs/,'ElevenLabs'],['muse',/muse ai/,'Muse AI'],['supercut',/supercut/,'Supercut'],['filmora',/filmora/,'Filmora'],
 ['adobe',/adobe|photoshop/,'Adobe'],['canva',/canva/,'Canva'],['figma',/figma/,'Figma'],['midjourney',/midjourney/,'Midjourney'],['leonardo',/leonardo/,'Leonardo AI'],['openart',/openart/,'OpenArt'],['photoroom',/photoroom/,'Photoroom'],['picsart',/picsart/,'Picsart'],['freepik',/freepik/,'Freepik'],['envato',/envato/,'Envato'],['framer',/framer/,'Framer'],['autodesk',/autodesk/,'Autodesk'],['mobbin',/mobbin/,'Mobbin'],['magicpatterns',/magic patterns/,'Magic Patterns'],
 ['youtube',/youtube/,'YouTube'],['primevideo',/prime video|amazon prime/,'Prime Video'],['appletv',/apple tv/,'Apple TV'],['applemusic',/apple music/,'Apple Music'],['disney',/disney/,'Disney+'],['hbo',/hbo|\bmax streaming\b/,'HBO Max'],['osn',/\bosn\b/,'OSN+'],['watchit',/watch it/,'WATCH IT'],['noorplay',/noor play/,'Noor Play'],['deezer',/deezer/,'Deezer'],['crunchyroll',/crunchyroll/,'Crunchyroll'],['dramabox',/dramabox/,'DramaBox'],['dramawave',/dramawave/,'DramaWave'],['storytel',/storytel/,'Storytel'],
 ['fcmobile',/fc mobile/,'FC Mobile'],['roblox',/roblox/,'Roblox'],['fortnite',/fortnite/,'Fortnite'],['codmobile',/call of duty|cod mobile/,'Call of Duty'],['mobilelegends',/mobile legends/,'Mobile Legends'],['valorant',/valorant/,'Valorant'],['genshin',/genshin/,'Genshin Impact'],['weplay',/weplay/,'WePlay'],['googleplay',/google play/,'Google Play'],['xbox',/xbox/,'Xbox'],['nintendo',/nintendo/,'Nintendo'],['amazon',/amazon/,'Amazon'],['razer',/razer/,'Razer Gold'],['riot',/\briot\b/,'Riot'],
 ['icloud',/icloud/,'iCloud+'],['googleone',/google one/,'Google One'],['onedrive',/onedrive/,'OneDrive'],['dropbox',/dropbox/,'Dropbox'],['cursor',/cursor/,'Cursor'],['bolt',/\bbolt\b/,'Bolt.new'],['lovable',/lovable/,'Lovable'],['replit',/replit/,'Replit'],['factory',/factory/,'Factory'],['supabase',/supabase/,'Supabase'],['railway',/railway/,'Railway'],['langsmith',/langsmith/,'LangSmith'],['sentry',/sentry/,'Sentry'],['warp',/\bwarp\b/,'Warp'],['resend',/resend/,'Resend'],
 ['microsoft365',/microsoft 365|office 365|office/,'Microsoft 365'],['windows',/windows/,'Windows'],['notion',/notion/,'Notion'],['airtable',/airtable/,'Airtable'],['linear',/\blinear\b/,'Linear'],['linkedin',/linkedin/,'LinkedIn'],['outlook',/outlook/,'Outlook'],['zoom',/\bzoom\b/,'Zoom'],['grammarly',/grammarly/,'Grammarly'],['quillbot',/quillbot/,'QuillBot'],['duolingo',/duolingo/,'Duolingo'],['coursera',/coursera/,'Coursera'],['udemy',/udemy/,'Udemy'],['expressvpn',/express\s*vpn/,'ExpressVPN'],['protonvpn',/proton/,'Proton VPN'],['surfshark',/surfshark/,'Surfshark'],['snapchat',/snapchat/,'Snapchat+'],['nordvpn',/nord\s*vpn/,'NordVPN']
]
export function serviceArt(s: Identity) {
 const key = identity(s)
 // More specific Apple services take priority over the generic Apple card.
 return arts.find(([id,rx])=>['appletv','applemusic','icloud','googleone','googleplay','antigravity','primevideo'].includes(id)&&rx.test(key)) ?? arts.find(([,rx])=>rx.test(key))
}
export function serviceMatches(s: Service, q: string) {
 const words = normalize(q).split(' ').filter(Boolean)
 if(!words.length) return true
 const text = normalize([identity(s),s.category,serviceArt(s)?.[2],...s.groups.flatMap(g=>[g.name,g.name_ar,g.name_fr,g.shortName,...g.plans.flatMap(p=>[p.label,p.label_ar,p.label_fr])])].filter(Boolean).join(' '))
 return words.every(w=>text.includes(w))
}
export {categories,type Category} from './categoryTaxonomy'
import {classifyCategory,type Category} from './categoryTaxonomy'
export function serviceCategory(s:Identity & {category:string}):Category {
 if(/(?:^|-)engagement$/.test(s.slug)||/^(likee|poppo|bigo|discord)(?:-|$)/.test(s.slug))return 'social'
 return classifyCategory(identity(s),s.category,serviceArt(s)?.[0]??'')
}
export const serviceHref = (s:Service) => '/services-numeriques/'+encodeURIComponent(s.slug)
export function popularServices(services:readonly Service[]) {
 const priority = ['chatgpt','claude','gemini','capcut','kling','grok']
 const rank=(s:Service)=>{const n=priority.indexOf(serviceArt(s)?.[0]??'');return n<0?99:n}
 const marked=services.filter(s=>s.groups.some(g=>g.plans.some(p=>p.popular)))
 const shortlist=marked.length?marked:services.filter(s=>rank(s)<99)
 return {items:[...shortlist].sort((a,b)=>rank(a)-rank(b)),marked:marked.length>0}
}

// A family is a display-only grouping. Original service IDs/slugs, prices, regions,
// stock and checkout URLs are not changed.
const independentService=(s:Service)=>s.groups.some(g=>g.id.startsWith('teo-supplier-v1-'))||serviceCategory(s)==='gift-cards'||!!giftCardBrand(s)||!!giftCardRegion(s)||!!serviceGiftRegion(s)
export const serviceFamilyKey=(s:Service)=>serviceCategory(s)+':'+(independentService(s)?'gift-service:'+s.slug.toLowerCase():(serviceArt(s)?.[0]??s.slug.toLowerCase()))
export type ServiceFamily={key:string;primary:Service;members:Service[];brand?:string}
export function groupServices(services:readonly Service[]):ServiceFamily[]{
 const map=new Map<string,ServiceFamily>()
 for(const s of services){
  const key=serviceFamilyKey(s), existing=map.get(key)
  if(existing){existing.members.push(s);continue}
  map.set(key,{key,primary:s,members:[s],brand:independentService(s)?undefined:serviceArt(s)?.[2]})
 }
 return [...map.values()]
}
export const familyHref=(f:ServiceFamily)=>serviceHref(f.primary)+(f.members.length>1?'?famille=1':'')
export const familyMatches=(f:ServiceFamily,q:string)=>f.members.some(s=>serviceMatches(s,q))
export function popularFamilies(families:readonly ServiceFamily[]){
 const rate=popularServices(families.flatMap(f=>f.members))
 const rank=new Map(rate.items.map((s,i)=>[s.slug,i]))
 const result=families.filter(f=>f.members.some(s=>rank.has(s.slug))).sort((a,b)=>Math.min(...a.members.map(s=>rank.get(s.slug)??Infinity))-Math.min(...b.members.map(s=>rank.get(s.slug)??Infinity)))
 return {items:result.length?result:[...families],marked:rate.marked}
}

// A library entry is intentionally not a product or an offer. No price,
// stock, discount, or entitlement is invented.
export const serviceLibrary = arts.map(([slug,,name])=>{
 const category=serviceCategory({slug,name,category:''})
 return {slug,name,category}
})
export function libraryMissing(existing:readonly (Identity & {category:string})[]){
 const keys=new Set(existing.map(s=>serviceArt(s)?.[0]??normalize(s.slug)))
 const names=new Set(existing.flatMap(s=>[s.slug,s.name,s.name_ar??'',s.name_fr??''].map(normalize)))
 return serviceLibrary.filter(s=>!keys.has(s.slug)&&!names.has(normalize(s.name))&&!names.has(normalize(s.slug)))
}
