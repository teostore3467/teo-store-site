// Curated navigation groups: names are bilingual; never fabricate variant availability.
export const collectionsV13=[
 ['all','Tout','الكل'],['ramadan','Ramadan','أواني رمضان'],['phones','Coques iPhone','أغطية آيفون'],['shoes','Chaussures femme','أحذية نسائية'],['baby','Bébés','الرضّع'],['girls','Filles','البنات'],['boys','Garçons','الأولاد'],
 ['sleep','Pyjamas','بيجامات'],['night','Nuit femme','ملابس نوم'],['couple','Couples assortis','أطقم الأزواج'],
 ['modest','Abayas & hijabs','عبايات وحجاب'],['wedding','Bijoux de cérémonie','حلي المناسبات'],['sport','Sport','الملابس الرياضية']
] as const
export type CollectionV13=typeof collectionsV13[number][0]
type Item={category:string;name_fr:string;name_ar:string;specs_fr?:string;specs_ar?:string}
export function inCollectionV13(p:Item,c:CollectionV13){
 const n=(p.name_fr+' '+p.name_ar).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 if(c==='all')return true
 if(c==='ramadan')return p.category==='home'&&/ramadan|iftar|رمضان|إفطار/.test(n)
 if(c==='phones')return p.category==='accessories'&&/iphone|telephone|آيفون|ايفون|هاتف/.test(n)
 if(c==='shoes')return p.category==='fashion'&&/baskets|ballerines|chaussures|sandales|حذاء|أحذية|صندل/.test(n)
 if(c==='baby')return p.category==='kids'&&/bebe|nourrisson|grenouillere|barboteuse|رضيع|رضيعة|مولود/.test(n)
 if(c==='girls')return p.category==='kids'&&/fille|بنات|بناتي|فتاة/.test(n)&&!/bebe|nourrisson|رضيع/.test(n)
 if(c==='boys')return p.category==='kids'&&/garcon|ولادي|للأولاد|للاولاد|صبي/.test(n)&&!/bebe|nourrisson|رضيع/.test(n)
 if(c==='sleep')return p.category==='fashion'&&/pyjama|بيجام/.test(n)&&!/couple|للأزواج/.test(n)
 if(c==='night')return p.category==='fashion'&&/nuit|نوم/.test(n)
 if(c==='couple')return p.category==='fashion'&&/couple|للأزواج/.test(n)
 if(c==='modest')return p.category==='fashion'&&/abaya|hijab|robe arabe|عباية|عباء|حجاب/.test(n)
 if(c==='wedding')return p.category==='accessories'&&/parure|mariage|ceremonie|pochette de soiree|boucles|bracelet|collier|حلي|مناسبات/.test(n)
 if(c==='sport')return p.category==='fashion'&&/sport|course|training|رياض|جري/.test(n)
 return false
}
