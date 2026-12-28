// Presentation taxonomy. Existing service IDs, availability, pricing and checkout are unchanged.
export const categories = [
 ['ai','الذكاء الاصطناعي','Intelligence artificielle','الذكاء','IA'],
 ['gaming','الألعاب والشحن','Jeux & recharges','الألعاب','Jeux'],
 ['gift-cards','بطاقات الهدايا','Cartes cadeaux','البطاقات','Cartes'],
 ['streaming','الترفيه','Divertissement','الترفيه','Streaming'],
 ['social','التواصل الاجتماعي','Réseaux sociaux','التواصل','Réseaux'],
 ['creative','الفيديو والتصميم','Vidéo & création','التصميم','Création'],
 ['productivity','الإنتاجية','Productivité','الإنتاجية','Productivité'],
 ['cloud','التخزين السحابي','Stockage cloud','التخزين','Cloud'],
 ['development','البرمجة والتطوير','Développement','البرمجة','Code'],
 ['education','التعليم','Éducation','التعليم','Études'],
 ['security','الأمان والحماية','Sécurité & VPN','الحماية','Sécurité'],
 ['software','البرامج والتراخيص','Logiciels & licences','البرامج','Logiciels'],
 ['other','خدمات أخرى','Autres services','أخرى','Autres']
] as const
export type Category = typeof categories[number][0]
export const normalizeCategoryText = (s:string)=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ـ/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const table = new Map<string,Category>(categories.flatMap(([id,a,f,sa,sf])=>[id,a,f,sa,sf].map(x=>[normalizeCategoryText(x),id] as const)))
export function explicitCategory(value:string):Category|undefined {
 const id=value.trim().toLowerCase().replace(/^teo:/,'')
 return value.startsWith('teo:')?categories.find(c=>c[0]===id)?.[0]:undefined
}
export function categoryTitle(id:Category,ar:boolean){const row=categories.find(c=>c[0]===id);return row?.[ar?1:2]??(ar?'خدمات أخرى':'Autres services')}
export function categoryAlias(raw:string):string {
 const aliases:Record<string,string>={gift:'gift-cards',design:'creative',stream:'streaming',protection:'security',studies:'education',licenses:'software'}
 return Object.hasOwn(aliases,raw)?aliases[raw]:raw
}
const artGroups:Record<Category,string[]> = {
 ai:['chatgpt','claude','gemini','grok','perplexity','genspark','deepseek','copilot','poe','manus','gamma'],
 gaming:['pubg','free-fire','efootball','fcmobile','roblox','fortnite','codmobile','mobilelegends','valorant','genshin','weplay','ludo'],
 'gift-cards':['apple','playstation','steam','googleplay','xbox','nintendo','razer','riot','amazon'],
 streaming:['netflix','spotify','shahid','youtube','primevideo','appletv','applemusic','disney','hbo','osn','watchit','noorplay','deezer','crunchyroll','dramabox','dramawave','storytel'],
 social:['snapchat','telegram','linkedin','facebook','instagram','tiktok','twitter','discord'],
 creative:['kling','capcut','runway','veo','higgsfield','suno','elevenlabs','muse','supercut','filmora','adobe','canva','figma','midjourney','leonardo','openart','photoroom','picsart','freepik','envato','framer','mobbin','magicpatterns','wink'],
 productivity:['microsoft365','notion','airtable','linear','outlook','zoom'],
 cloud:['icloud','googleone','onedrive','dropbox'],
 development:['cursor','bolt','lovable','replit','factory','supabase','railway','langsmith','sentry','warp','resend','codex','antigravity'],
 education:['duolingo','coursera','udemy','grammarly','quillbot'],
 security:['expressvpn','protonvpn','surfshark','nordvpn'],
 software:['windows','autodesk'],other:[]
}
const artIndex=new Map(Object.entries(artGroups).flatMap(([id,brands])=>brands.map(b=>[b,id as Category] as const)))
export function classifyCategory(identity:string,category:string,art:string):Category {
 const own=explicitCategory(category);if(own)return own
 const name=normalizeCategoryText(identity),cat=normalizeCategoryText(category)
 // Specific service types take precedence over broad legacy categories.
 if(/\b(antivirus|anti virus|vpn|kaspersky|bitdefender|norton|avast|avg|mcafee|eset|malwarebytes|mullvad|cyberghost|1password|bitwarden)\b|مضاد الفيروسات|مكافح الفيروسات/.test(name))return 'security'
 if(/\b(followers?|abonnes?|likes?|followers? recharge|vues|views|subscribers?|boost|meta verified|verification facebook|tiktok coins|tiktok recharge)\b|متابع|اعجابات|مشاهدات|توثيق|عملات تيك توك/.test(name))return 'social'
 if(/\b(facebook|instagram|tiktok|tik tok|snapchat|telegram|linkedin|twitter|discord|threads)\b|فيسبوك|فيس بوك|انستغرام|انستا|تيك توك|سناب شات|تلغرام|تليجرام/.test(name))return 'social'
 if(/\b(gift cards?|cartes? cadeaux|cartes? prepayees|cartes? numeriques|prepaid card)\b|بطاقات الهدايا|بطاقة هدية/.test(cat+' '+name))return 'gift-cards'
 if(/\b(office|microsoft office)\s+(20\d{2}|ltsc)\b|\bltsc\b/.test(name))return 'software'
 const known=artIndex.get(art);if(known)return known
 if(/\b(antivirus|anti virus|vpn|securite|security|protection)\b|حماية|امان/.test(cat)&&!/logiciels.*securite|protection.*autres/.test(cat))return 'security'
 if(/\b(social|reseaux sociaux|smm|marketing digital)\b|التواصل الاجتماعي/.test(cat))return 'social'
 if(/\b(gaming|jeux|games)\b|العاب/.test(cat))return 'gaming'
 if(/\b(streaming|stream|divertissement|musique|music)\b|ترفيه/.test(cat))return 'streaming'
 if(/\b(cloud|stockage)\b|تخزين/.test(cat))return 'cloud'
 if(/\b(developpement|programmation|code|development)\b|برمج/.test(cat))return 'development'
 if(/\b(education|enseignement|etudes|formation)\b|تعليم|دراسة/.test(cat))return 'education'
 if(/\b(video|design|creation)\b|تصميم/.test(cat))return 'creative'
 if(/\b(logiciels?|software|licences?|licenses?)\b|برامج|تراخيص/.test(cat)&&!/securite/.test(cat))return 'software'
 if(/\b(ia|ai|intelligence)\b|ذكاء/.test(cat))return 'ai'
 if(/\b(productivite|productivity)\b|انتاجية/.test(cat))return 'productivity'
 return table.get(cat)??'other'
}
type Sub={id:string;ar:string;fr:string;rx:RegExp}
const sub=(id:string,ar:string,fr:string,rx:RegExp):Sub=>({id,ar,fr,rx})
export const subcategories:Partial<Record<Category,Sub[]>>={
 social:[sub('promotion','الترويج','Promotion',/followers?|abonnes?|likes?|vues|views|subscribers?|promotion|boost|متابع|اعجابات|مشاهدات/),sub('subscriptions','الاشتراكات','Abonnements',/premium|snapchat|telegram|abonnement|subscription|اشتراك/),sub('recharge','الشحن','Recharge',/coins|jetons|recharge|top up|عملات|شحن/),sub('verification','التوثيق','Vérification',/verified|verification|certification|badge|توثيق/)],
 creative:[sub('video','الفيديو','Vidéo',/cap cut|capcut|kling|runway|veo|higgsfield|filmora|supercut|wink|video|مونتاج|فيديو/),sub('design','التصميم','Design',/canva|adobe|photoshop|figma|freepik|envato|framer|mobbin|magic patterns|design|تصميم/),sub('image','الصور','Images',/midjourney|leonardo|openart|photoroom|picsart|freepik|adobe|photoshop|image|photo|صور/),sub('audio','الصوت','Audio',/eleven labs|elevenlabs|suno|muse|audio|voice|voix|صوت/)],
 streaming:[sub('video','أفلام ومسلسلات','Films & séries',/netflix|shahid|شاهد|osn|prime video|apple tv|disney|hbo|crunchyroll|watch it|noor play|dramabox|dramawave|youtube|film|series/),sub('music','الموسيقى والصوت','Musique',/spotify|apple music|deezer|storytel|music|musique|audio/)],
 security:[sub('antivirus','مكافحة الفيروسات','Antivirus',/antivirus|anti virus|kaspersky|bitdefender|norton|avast|mcafee|eset|malwarebytes|مضاد الفيروسات/),sub('vpn','VPN','VPN',/vpn|surfshark|mullvad|cyberghost/),sub('passwords','كلمات المرور','Mots de passe',/1password|bitwarden|password|mot de passe/)],
 software:[sub('system','أنظمة التشغيل','Systèmes',/windows|systeme/),sub('office','برامج مكتبية','Bureautique',/office|ltsc|bureautique/),sub('engineering','الهندسة والتصميم','CAO',/autodesk|autocad|revit|cao/)],
 education:[sub('languages','اللغات','Langues',/duolingo|language|langue|لغات/),sub('courses','الدورات','Cours',/coursera|udemy|cours|formation|دورات/),sub('writing','الكتابة','Rédaction',/grammarly|quillbot|writing|redaction|كتابة/)]
}
