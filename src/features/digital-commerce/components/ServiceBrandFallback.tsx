// TEO_MONO_BRANDS_V4
import './serviceBrandFallback.css'

// Genuine brand images sourced from published application/brand listings.
// No drawn substitutes, generated logos or external runtime image requests.
// Existing uploaded service logos retain priority in the shared ServiceLogo.
const images: [RegExp,string][] = [
 [/ludo[- ]?star|ludostar/i,'ludo-star'],
 [/yalla[- ]?ludo/i,'yalla-ludo'],
 [/instagram/i,'instagram'], [/facebook/i,'facebook'], [/tiktok|tik[- ]?tok/i,'tiktok'],
 [/youtube/i,'youtube'], [/telegram/i,'telegram'], [/likee/i,'likee'],
 [/poppo/i,'poppo'], [/bigo/i,'bigo'], [/discord/i,'discord'],
 [/mcafee/i,'mcafee'], [/kaspersky/i,'kaspersky'], [/bitdefender/i,'bitdefender'],
 [/norton/i,'norton'], [/\beset\b/i,'eset'], [/avast/i,'avast'],
 [/windows/i,'windows'], [/office[- ]?2024|microsoft[- ]?office/i,'microsoft-office'],
 [/microsoft[- ]?365|office[- ]?365/i,'microsoft365'],
 [/adobe[- ]?acrobat|acrobat/i,'adobe-acrobat'],
 [/adobe[- ]?express/i,'adobe-express'],
 [/adobe[- ]?substance|substance[- ]?3d/i,'adobe-substance'],
 [/adobe|creative[- ]?cloud/i,'adobe-creative-cloud'],
 [/netflix/i,'netflix'], [/spotify/i,'spotify'], [/apple|itunes/i,'apple'],
 [/playstation|psn/i,'playstation'], [/steam/i,'steam'], [/xbox/i,'xbox'],
 [/roblox/i,'roblox'], [/mobile[- ]?legends/i,'mobile-legends'],
]
export function localBrandPng(slug: string, label = ''): string | undefined {
 const key=images.find(([rx])=>rx.test(slug))?.[1]??images.find(([rx])=>rx.test(label))?.[1]
 return key ? '/teo-brand-mono-v4/'+key+'.png' : undefined
}
export default function ServiceBrandFallback({slug,label}:{slug:string;label:string}) {
 const src=localBrandPng(slug,label)
 return <span className="teo-brand-fallback" aria-hidden="true">
  {src?<img src={src} alt="" loading="lazy" decoding="async" className="teo-real-brand-mark"/>:<span className="teo-brand-word">{label}</span>}
 </span>
}
