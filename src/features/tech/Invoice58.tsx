import {useState} from 'react'
import {supabase} from '../../lib/supabase'
import {Asset,money,short,statusLabel,useTechLanguage,when,type Order,type Payment} from './tech'

export const number58=(o:Order)=>o.invoice58?'TEO-'+o.invoice58:short(o.cart_id||o.id)
const sum=(rows:Order[],k:'paid_mru'|'total_mru'|'delivery_mru'|'refunded_mru')=>rows.reduce((n,o)=>n+Number(o[k]??0),0)
function pdf58(images:Uint8Array[]){
 const enc=new TextEncoder(),parts:Uint8Array<ArrayBuffer>[]=[],offsets=[0]
 let length=0
 function put(s:string|Uint8Array){const u=typeof s==='string'?enc.encode(s):new Uint8Array(s);parts.push(u);length+=u.length}
 function obj(id:number){offsets[id]=length;put(id+' 0 obj\n')}
 put('%PDF-1.4\n')
 obj(1);put('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n')
 obj(2);put('<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>\nendobj\n')
 images.forEach((image,i)=>{
 const id=3+i*3,draw='q 595 0 0 842 0 0 cm /Photo Do Q\n'
 obj(id);put('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Photo '+(id+1)+' 0 R >> >> /Contents '+(id+2)+' 0 R >>\nendobj\n')
 obj(id+1);put('<< /Type /XObject /Subtype /Image /Width 1190 /Height 1684 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+image.length+' >>\nstream\n');put(image);put('\nendstream\nendobj\n')
 obj(id+2);put('<< /Length '+draw.length+' >>\nstream\n'+draw+'endstream\nendobj\n')
 })
 const start=length
 put('xref\n0 '+offsets.length+'\n0000000000 65535 f \n')
 for(const p of offsets.slice(1))put(String(p).padStart(10,'0')+' 00000 n \n')
 put('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n')
 return new Blob(parts,{type:'application/pdf'})
}
async function make58(rows:Order[],payments:Payment[],ar:boolean){
 const o=rows[0],t=(a:string,f:string)=>ar?a:f,number=number58(o)
 const canvas=document.createElement('canvas');canvas.width=1190;canvas.height=1684
 const c=canvas.getContext('2d')!,pages:Uint8Array[]=[]
 let y=0
 function line(s:string,x:number,top:number,size=28,color='#162139',bold=false,rtl=ar){
 c.fillStyle=color;c.font=(bold?'bold ':'')+size+'px Arial, sans-serif';c.direction=rtl?'rtl':'ltr';c.textAlign=rtl?'right':'left';c.fillText(s,x,top)
 }
 function start(){
 c.fillStyle='#fff';c.fillRect(0,0,1190,1684);c.fillStyle='#102749';c.fillRect(0,0,1190,142)
 line('TEO STORE',64,90,48,'white',true,false);line(number,1126,88,34,'#a8d6ff',true,true)
 line('teostore.com',64,1634,24,'#516580',false,false);line(String(pages.length+1),1126,1634,24,'#516580',false,true);y=206
 }
 async function finish(){
 const blob=await new Promise<Blob>((ok,fail)=>canvas.toBlob(b=>b?ok(b):fail(),'image/jpeg',.92))
 pages.push(new Uint8Array(await blob.arrayBuffer()))
 }
 async function room(h:number){if(y+h>1580){await finish();start()}}
 async function write(value:string,bold=false,inset=0){
 const words=value.replace(/\s+/g,' ').trim().split(' '),size=bold?31:27
 let row=''
 async function flush(){if(!row)return;await room(46);line(row,ar?1126-inset:64+inset,y,size,bold?'#096552':'#182841',bold);y+=45;row=''}
 const width=(s:string)=>{c.font=(bold?'bold ':'')+size+'px Arial, sans-serif';return c.measureText(s).width}
 for(const w of words){if(width(row+' '+w)>1050-inset)await flush()
 for(const ch of (row?' ':'')+w){if(width(row+ch)>1050-inset)await flush();row+=ch}}
 await flush()
 }
 function rule(){c.fillStyle='#dbe3ef';c.fillRect(64,y-14,1062,2);y+=32}
 start()
 await write(t('فاتورة الطلب','Facture de commande')+'   •   '+when(o.created_at),true)
 await write(o.customer_name+'   •   WhatsApp '+o.phone)
 await write(o.delivery58==='pickup'?t('استلام شخصي مجاني','Retrait gratuit sur place'):o.city+' · '+o.address)
 if(o.delivery58==='station')await write(t('أجرة النقل بعد المحطة على المستلم.','Transport après la gare à la charge du destinataire.'))
 rule()
 for(const item of rows){
 if(!item.photo58)throw Error('PHOTO')
 const r=await supabase.storage.from('teo-tech-products').download(item.photo58)
 if(r.error)throw r.error
 const img=new Image(),url=URL.createObjectURL(r.data)
 try{
 img.src=url;await img.decode();await room(260)
 const top=y,ratio=Math.min(178/img.naturalWidth,194/img.naturalHeight)
 c.drawImage(img,ar?942:64,y-25,img.naturalWidth*ratio,img.naturalHeight*ratio)
 await write(ar?item.product_ar:item.product_fr,true,216)
 await write([item.variant,ar?item.specs_ar58:item.specs_fr58].filter(Boolean).join(' · '),false,216)
 await write(item.qty+' × '+money(item.unit_price)+' = '+money(Number(item.unit_price)*item.qty),true,216)
 await write([short(item.id),statusLabel(item.status,ar),item.tracking_reference].filter(Boolean).join(' · '),false,216)
 if(y>=top)y=Math.max(y,top+206)
 rule()
 }finally{URL.revokeObjectURL(url)}
 }
 await room(340)
 const total=sum(rows,'total_mru'),fee=sum(rows,'delivery_mru'),paid=sum(rows,'paid_mru'),refund=sum(rows,'refunded_mru')
 await write(t('المنتجات','Articles')+'   '+money(total-fee))
 await write(t('رسوم الاستلام أو التوصيل','Retrait ou livraison')+'   '+money(fee))
 await write(t('الإجمالي','Total')+'   '+money(total),true)
 await write(t('المدفوع المؤكد','Paiement confirmé')+'   '+money(paid))
 if(refund)await write(t('المسترد','Remboursé')+'   '+money(refund))
 const due=rows.filter(v=>v.status!=='cancelled').reduce((s,v)=>s+Math.max(0,Number(v.total_mru)-Number(v.paid_mru)),0)
 await write(t('الرصيد غير المسدد','Solde non réglé')+'   '+money(due),true)
 if(!paid)await write(t('هذه الفاتورة ليست إثباتًا لاستلام المبلغ.','Cette facture ne vaut pas preuve de règlement.'))
 if(payments.some(p=>p.status==='submitted'))await write(t('التحويل قيد المراجعة. لا تكرر الدفع.','Transfert en cours de vérification. Ne payez pas deux fois.'))
 for(const p of payments)await write([p.method_name,statusLabel(p.status,ar),money(p.amount_mru),when(p.reviewed_at||p.created_at),p.id].join(' · '))
 await finish()
 return new File([pdf58(pages)],number+'.pdf',{type:'application/pdf'})
}
export function Invoice58({order,admin=false}:{order:Order;admin?:boolean}){
 const {ar,t}=useTechLanguage(),[busy,setBusy]=useState(false),[err,setErr]=useState(false),[file,setFile]=useState<File>()
 const number=number58(order)
 function save(f:File){const url=URL.createObjectURL(f),a=document.createElement('a');a.href=url;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
 async function prepare(download:boolean){
 setBusy(true);setErr(false);setFile(undefined)
 try{
 const db=supabase.from('teo_tech_orders_v1').select('*')
 const r=await (order.cart_id?db.eq('cart_id',order.cart_id):db.eq('id',order.id)).order('id')
 if(r.error||!r.data.length)throw Error()
 const lines=r.data as Order[]
 const p=await supabase.from('teo_tech_payments_v1').select('*').in('order_id',lines.map(o=>o.id)).order('created_at')
 if(p.error)throw p.error
 const f=await make58(lines,p.data as Payment[],ar)
 setFile(f);if(download)save(f)
 }catch{setErr(true)}finally{setBusy(false)}
 }
 const link='https://teostore.com/tech/commande/'+order.id+'#invoice58'
 return <section id="invoice58" className="tech-panel invoice58">
 <article><Asset path={order.photo58} alt={ar?order.product_ar:order.product_fr}/><div><strong>{t('فاتورة الطلب','Facture')} · <bdi>{number}</bdi></strong><small>{t('تشمل جميع منتجات الطلب وحالة الدفع وقت التنزيل','Tous les articles et le statut du paiement au téléchargement')}</small></div></article>
 <button type="button" disabled={busy} className="tech-primary" onClick={()=>void prepare(true)}>{busy?t('تجهيز الفاتورة…','Préparation…'):t('تنزيل الفاتورة PDF','Télécharger la facture PDF')}</button>
 {!file?<button type="button" className="tech-secondary" disabled={busy} onClick={()=>void prepare(false)}>{t('تجهيز نسخة للمشاركة','Préparer le partage')}</button>:<button type="button" className="tech-secondary" onClick={async()=>{try{if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file],title:number});else save(file)}catch(e){if((e as Error).name!=='AbortError')save(file)}}}>{navigator.canShare?.({files:[file]})?t('مشاركة الفاتورة','Partager la facture'):t('حفظ الملف لإرفاقه','Enregistrer pour joindre')}</button>}
 {admin&&<a className="tech-secondary" rel="noreferrer" target="_blank" href={'https://wa.me/'+order.phone.replace(/\D/g,'')+'?text='+encodeURIComponent(t('فاتورة طلبك متاحة بعد تسجيل الدخول','Votre facture est disponible après connexion')+' · '+number+'\n'+link)}>{t('إرسال رابط الطلب عبر واتساب','Envoyer le lien par WhatsApp')}</a>}
 {err&&<p role="alert">{t('تعذر تجهيز الفاتورة أو تحميل صورة. أعد المحاولة.','Facture ou photo indisponible. Réessayez.')}</p>}
 </section>
}
