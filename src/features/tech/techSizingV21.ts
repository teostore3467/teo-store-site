// Suggestions only. A size/model is never assumed to be stocked or compatible.
export type SizeGroup={ar:string;fr:string;values:string[]}
export type SizeRow={size:string;cost_usd?:number;stock?:number;weight_g?:number;sku?:string;manual_price_v21?:number|null}
const range=(start:number,end:number,step=1)=>Array.from({length:Math.floor((end-start)/step)+1},(_,i)=>String(start+i*step))
const group=(ar:string,fr:string,values:string[]):SizeGroup=>({ar,fr,values})
const letters=['XXS','XS','S','M','L','XL','XXL','3XL','4XL','5XL','6XL']
const iPhones=['iPhone 7','iPhone 7 Plus','iPhone 8','iPhone 8 Plus','iPhone X','iPhone XR','iPhone XS','iPhone XS Max','iPhone SE (2020)','iPhone SE (2022)','iPhone 11','iPhone 11 Pro','iPhone 11 Pro Max','iPhone 12 mini','iPhone 12','iPhone 12 Pro','iPhone 12 Pro Max','iPhone 13 mini','iPhone 13','iPhone 13 Pro','iPhone 13 Pro Max','iPhone 14','iPhone 14 Plus','iPhone 14 Pro','iPhone 14 Pro Max','iPhone 15','iPhone 15 Plus','iPhone 15 Pro','iPhone 15 Pro Max','iPhone 16','iPhone 16 Plus','iPhone 16 Pro','iPhone 16 Pro Max','iPhone 16e','iPhone 17','iPhone 17 Pro','iPhone 17 Pro Max','iPhone Air','iPhone 17e','iPhone 18','iPhone 18 Pro','iPhone 18 Pro Max']
const samsung=['Galaxy S20','Galaxy S20 FE','Galaxy S21','Galaxy S21 FE','Galaxy S21 Ultra','Galaxy S22','Galaxy S22+','Galaxy S22 Ultra','Galaxy S23','Galaxy S23+','Galaxy S23 FE','Galaxy S23 Ultra','Galaxy S24','Galaxy S24+','Galaxy S24 FE','Galaxy S24 Ultra','Galaxy S25','Galaxy S25+','Galaxy S25 FE','Galaxy S25 Ultra','Galaxy S26','Galaxy S26+','Galaxy S26 Ultra','Galaxy A05','Galaxy A06','Galaxy A12','Galaxy A13','Galaxy A14','Galaxy A15','Galaxy A16','Galaxy A17','Galaxy A24','Galaxy A25','Galaxy A26','Galaxy A34','Galaxy A35','Galaxy A36','Galaxy A53','Galaxy A54','Galaxy A55','Galaxy A56','Galaxy Z Flip 4','Galaxy Z Flip 5','Galaxy Z Flip 6','Galaxy Z Flip 7','Galaxy Z Fold 4','Galaxy Z Fold 5','Galaxy Z Fold 6','Galaxy Z Fold 7']
const otherPhones=['Redmi Note 11','Redmi Note 12','Redmi Note 12 Pro','Redmi Note 13','Redmi Note 13 Pro','Redmi Note 14','Redmi Note 14 Pro','Redmi 12','Redmi 13','Redmi 13C','Redmi 14C','Xiaomi 13','Xiaomi 14','Xiaomi 15','OPPO A38','OPPO A58','OPPO A78','OPPO A98','OPPO Reno 11','OPPO Reno 12','Huawei P30','Huawei P40','Huawei P50','Huawei Nova 9','Huawei Nova 11','Tecno Spark 10','Tecno Spark 20','Tecno Spark 30','Tecno Camon 20','Tecno Camon 30','Infinix Hot 30','Infinix Hot 40','Infinix Hot 50','Infinix Note 30','Infinix Note 40']
const adultClothes=new Set(['modest','modestwear','dresses','tops','tshirts','bottoms','outerwear','sportswear','sleepwear','underwear','plus_size','sets','knitwear','traditional','formal','polos'])
export const isPhoneModelV21=(d:string,s:string)=>d==='electronics'&&['iphone_cases','other_cases','protection'].includes(s)
export const needsSizeV21=(d:string,s:string)=>isPhoneModelV21(d,s)||(d==='women'||d==='men')&&(adultClothes.has(s)||['closed_shoes','sandals'].includes(s))||d==='kids'&&/^(?:boys_|girls_|baby_)?(?:clothing|shoes|sleepwear|underwear)$/.test(s)
export function sizeGroupsV21(d:string,s:string):SizeGroup[]{
 if(isPhoneModelV21(d,s))return [...(s!=='other_cases'?[group('آيفون','iPhone',iPhones)]:[]),...(s!=='iphone_cases'?[group('سامسونج','Samsung',samsung),group('شاومي وأجهزة أندرويد أخرى','Xiaomi & autres Android',otherPhones)]:[])]
 if(['closed_shoes','sandals','shoes','boys_shoes','girls_shoes','baby_shoes'].includes(s)){
 const kids=d==='kids';const a=kids?s==='baby_shoes'?15:18:d==='women'?33:36,b=kids?s==='baby_shoes'?26:40:d==='women'?46:52
 return [group('المقاسات الأوروبية EUR','Pointures EUR',range(a,b).map(x=>'EUR'+x)),group('المقاسات الأمريكية US','Pointures US',range(kids?3:4,kids?13:15).map(x=>'US '+x)),group('المقاسات البريطانية UK','Pointures UK',range(kids?2:3,kids?13:14).map(x=>'UK '+x))]
 }
 if(d==='kids'&&s==='baby_clothing')return [group('العمر بالأشهر','Âge en mois',['0–1M','0–3M','3–6M','6–9M','6–12M','9–12M','12–18M','18–24M','2Y','3Y']),group('الطول بالسنتيمتر','Taille cm',range(50,98,6).map(x=>x+' cm'))]
 if(d==='kids'&&needsSizeV21(d,s))return [group('العمر بالسنوات','Âge en années',range(1,16).map(x=>x+'Y')),group('الطول بالسنتيمتر','Taille cm',range(80,176,6).map(x=>x+' cm')),group('المقاسات بالحروف','Tailles lettres',letters.slice(0,8))]
 if((d==='women'||d==='men')&&adultClothes.has(s))return [
 group('المقاسات بالحروف','Tailles lettres',letters),
 group('المقاسات الأوروبية','Tailles EU',range(d==='women'?32:40,d==='women'?60:66,2).map(x=>'EU '+x)),
 ...(s==='bottoms'?[group('مقاس الخصر','Tour de taille',range(24,50,2).map(x=>'W'+x))]:[]),
 ...(s==='modest'||s==='traditional'?[group('طول العباية / الثوب','Longueur abaya / qamis',range(48,64,2).map(x=>x+'"'))]:[])
 ]
 if(s==='hijabs'||s==='eyewear'||s==='hair'||s==='hijab_accessories')return [group('مقاس موحد','Taille unique',['Taille unique'])]
 if(d==='home'&&s==='bedding')return [group('مقاسات السرير','Dimensions de lit',['90 × 190 cm','90 × 200 cm','120 × 200 cm','140 × 190 cm','140 × 200 cm','160 × 200 cm','180 × 200 cm','200 × 200 cm','220 × 240 cm','240 × 260 cm'])]
 if(d==='men'&&s==='belts')return [group('طول الحزام','Longueur ceinture',range(70,140,5).map(x=>x+' cm'))]
 return []
}
export function addSizeV21(rows:SizeRow[],size:string):SizeRow[]{
 const v=size.trim();return !v||v.length>80||rows.length>=40||rows.some(r=>r.size.toLowerCase()===v.toLowerCase())?rows:[...rows,{size:v}]
}
