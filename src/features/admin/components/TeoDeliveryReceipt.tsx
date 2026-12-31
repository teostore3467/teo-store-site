import { useState } from 'react'

type ReceiptOrder = {
  order_number: string; service_name: string; group_name: string; plan_label: string;
  quantity: number; service_slug: string; status: string; fulfillment_type: string | null;
  fulfillment_sent_at: string | null; customer_values: Record<string, unknown> | null;
  customer_name: string; customer_phone: string; customer_email: string | null;
}
function playerId(order: ReceiptOrder) {
  const values = order.customer_values ?? {}
  for (const key of ['player-id','teo-supplier-id','player_id','playerId','uid','UID','Player ID']) {
    const value = values[key]
    if (typeof value === 'string' && value.trim()) return value.trim()
    if (typeof value === 'number' && Number.isSafeInteger(value)) return String(value)
  }
  return ''
}
export function TeoPlayerDetails({order,ar}:{order:ReceiptOrder;ar:boolean}) {
  const [message,setMessage]=useState('')
  const id=playerId(order)
  const zone=String(order.customer_values?.['zone-id'] ?? order.customer_values?.['teo-supplier-zone'] ?? '')
  const direct=['pubg-uc','free-fire-diamonds','mobile-legends','mobile-legends-diamonds','yalla-ludo'].includes(order.service_slug)&&!/(gift|voucher|carte|card|cdk)/i.test(order.group_name)
  if(order.service_slug==='esim' || (order.fulfillment_type!=='player_id_verification' && !direct)) return null
  return <div className="mt-2 rounded-xl border border-blue-200 p-2.5 dark:border-blue-800" dir={ar?'rtl':'ltr'}>
    <p className="text-xs font-bold">{ar?'معرّف اللاعب':'Player ID'}</p>
    <div className="mt-1 flex items-center justify-between gap-2">
      <bdi className="min-w-0 break-all text-sm font-bold">{id || (ar?'غير مسجل في الطلب':'Non enregistré')}</bdi>
      {id && <button type="button" className="shrink-0 rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-bold" onClick={async()=>{try{await navigator.clipboard.writeText(id);setMessage(ar?'تم النسخ':'Copié')}catch{setMessage(ar?'انسخ المعرّف يدويًا':'Copiez manuellement')}}}>{ar?'نسخ':'Copier'}</button>}
    </div>
    {zone&&<div className="flex items-center justify-between gap-2 text-xs"><span>{ar?"معرّف المنطقة":"Zone ID"} : <bdi>{zone}</bdi></span><button type="button" className="rounded-lg border px-2 py-1" onClick={async()=>{try{await navigator.clipboard.writeText(zone);setMessage(ar?"تم النسخ":"Copié")}catch{setMessage(ar?"انسخ يدويًا":"Copiez manuellement")}}}>{ar?"نسخ":"Copier"}</button></div>}
    {(!id||(['mobile-legends','mobile-legends-diamonds'].includes(order.service_slug)&&!zone))&&<p className="mt-1 text-xs text-amber-700 dark:text-amber-300">{ar?"اطلب المعرّف الناقص من الزبون في المحادثة قبل الشحن؛ لا تسلّم دون التحقق.":"Demandez l’identifiant manquant au client avant la recharge. Ne livrez pas sans vérification."}</p>}
    {message && <p role="status" className="mt-1 text-xs">{message}</p>}
  </div>
}
// Public exports use only an explicit allowlist. Never render fulfillment or customer_values.
function publicCustomer(order: ReceiptOrder, consent: boolean) {
  if (!consent) return { name: 'Client TEO / زبون TEO', phone: '' }
  const initials = order.customer_name.trim().split(/\s+/).filter(Boolean).slice(0, 2)
    .map(part => (Array.from(part)[0] || '') + '.').join(' ')
  const digits = order.customer_phone.replace(/[^0-9]/g, '')
  return { name: initials || 'Client TEO / زبون TEO', phone: digits.length >= 6 ? '••••••' + digits.slice(-2) : '' }
}
function makeReceipt(order: ReceiptOrder, consent: boolean): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas'); canvas.width = 1080; canvas.height = 1920
    const c = canvas.getContext('2d'); if (!c) { reject(new Error('Canvas unavailable')); return }
    const rect = (x:number,y:number,w:number,h:number,r:number,color:string) => { c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill() }
    const label = (value:string,x:number,y:number,size:number,color:string,weight=600,max=860,align:CanvasTextAlign='center') => {
      c.font=`${weight} ${size}px Arial, sans-serif`; c.fillStyle=color;c.textAlign=align;c.direction='inherit';c.fillText(value,x,y,max)
    }
    const wrap = (value:string,y:number,size:number,color:string,max=820) => {
      c.font=`700 ${size}px Arial, sans-serif`; const lines:string[]=[];let line=''
      for(const word of value.split(/\s+/)){if(line && c.measureText(line+' '+word).width>max){lines.push(line);line=word}else line+=(line?' ':'')+word}
      if(line)lines.push(line);lines.slice(0,3).forEach((text,i)=>label(i===2&&lines.length>3?text+'…':text,540,y+i*(size+12),size,color,700,max))
    }
    const customer=publicCustomer(order,consent)
    const completed=order.status==='completed'
    const date=order.fulfillment_sent_at ? new Date(order.fulfillment_sent_at) : null
    const sentDate=date&&!Number.isNaN(date.getTime())?new Intl.DateTimeFormat('fr-FR',{timeZone:'Africa/Nouakchott',day:'2-digit',month:'2-digit',year:'numeric'}).format(date):'—'
    const ref='••••'+order.order_number.slice(-4).replace(/[^a-zA-Z0-9]/g,'•')
    const bg=c.createLinearGradient(0,0,1080,1920);bg.addColorStop(0,'#f8faff');bg.addColorStop(1,'#dce7fa');c.fillStyle=bg;c.fillRect(0,0,1080,1920)
    // Compact wordmark, not a generated logo.
    c.save();c.translate(94,115);c.rotate(-0.12);c.beginPath();c.moveTo(-32,-32);c.lineTo(34,-32);c.lineTo(34,-10);c.lineTo(11,-10);c.lineTo(11,35);c.lineTo(-11,35);c.lineTo(-11,-10);c.lineTo(-32,-10);c.closePath();c.fillStyle='#ffffff';c.strokeStyle='#10264b';c.lineWidth=5;c.fill();c.stroke();c.restore()
    label('TEO STORE',150,112,45,'#10264b',800,650,'left');label('Digital Services',150,154,27,'#536784',400,650,'left')
    rect(60,215,960,1490,36,'#ffffff');rect(90,245,900,270,28,'#12223c')
    c.strokeStyle='#6ee7b7';c.lineWidth=8;c.beginPath();c.arc(540,315,40,0,Math.PI*2);c.stroke();c.beginPath();c.moveTo(520,315);c.lineTo(534,329);c.lineTo(562,300);c.stroke()
    label(completed?'تم تأكيد الاستلام':'تم إرسال الخدمة',540,409,43,'#ffffff',700)
    label(completed?'Réception confirmée':'Service envoyé',540,462,32,'#b7cde9',500)
    wrap(order.service_name,605,48,'#12223c');wrap([order.group_name,order.plan_label].filter(Boolean).join(' · '),785,32,'#536784')
    rect(110,940,860,335,22,'#eef3fb')
    label('CLIENT  |  الزبون',540,988,27,'#536784',600)
    label(customer.name,540,1050,39,'#10264b',700)
    if(customer.phone)label(customer.phone,540,1098,28,'#536784',500)
    label('Commande  |  الطلب',540,1152,26,'#536784',500);label(ref,540,1208,35,'#10264b',800)
    label(`Quantité  |  الكمية : ${order.quantity}`,540,1345,30,'#10264b',600)
    label(sentDate,540,1400,28,'#536784',500)
    label('Merci pour votre confiance',540,1515,32,'#10264b',600);label('شكرًا لثقتكم بنا',540,1572,35,'#10264b',600)
    label('TEOSTORE.COM',540,1820,42,'#1d4ed8',800)
    canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG unavailable')),'image/png')
  })
}
export function TeoDeliveryReceipt({order,ar}:{order:ReceiptOrder;ar:boolean}) {
  const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [consent,setConsent]=useState(false)
  if(!order.fulfillment_sent_at||!['fulfillment_sent','completed'].includes(order.status))return null
  const customer=publicCustomer(order,consent)
  const run=async(share:boolean)=>{
    if(busy)return;setBusy(true);setError('')
    try{
      const blob=await makeReceipt(order,consent);const name=`TEO-delivery-${order.order_number.slice(-4).replace(/[^a-zA-Z0-9_-]/g,'_')}.png`
      const file=new File([blob],name,{type:'image/png'})
      if(share && navigator.canShare?.({files:[file]})){await navigator.share({files:[file]});return}
      const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),60000)
    }catch(e){if(!(e instanceof DOMException&&e.name==='AbortError'))setError(ar?'تعذر تصدير الصورة. حاول الحفظ PNG.':'Export impossible. Essayez Enregistrer PNG.')}finally{setBusy(false)}
  }
  return <details dir={ar?'rtl':'ltr'} className="mt-2 rounded-xl border border-emerald-200 p-2.5 dark:border-emerald-800">
    <summary className="cursor-pointer text-sm font-bold">{ar?'بطاقة التسليم للنشر':'Visuel public de livraison'}</summary>
    <p className="mt-1 text-xs opacity-75">{ar?'الزبون في الصورة:':'Client sur le visuel :'} <bdi>{customer.name} {customer.phone}</bdi></p>
    <label className="mt-2 flex items-start gap-2 text-xs"><input type="checkbox" checked={consent} disabled={busy} onChange={e=>setConsent(e.target.checked)} className="mt-0.5"/><span>{ar?'لدي موافقة الزبون على نشر الأحرف الأولى وآخر رقمين فقط من هاتفه.':'Le client a autorisé la publication de ses initiales et des deux derniers chiffres de son téléphone.'}</span></label>
    <div className="mt-2 grid grid-cols-2 gap-2"><button type="button" disabled={busy} onClick={()=>void run(false)} className="rounded-lg bg-blue-600 px-2 py-2 text-xs font-bold text-white disabled:opacity-50">{ar?'حفظ PNG':'Enregistrer PNG'}</button><button type="button" disabled={busy} onClick={()=>void run(true)} className="rounded-lg border border-slate-300 px-2 py-2 text-xs font-bold disabled:opacity-50">{ar?'مشاركة':'Partager'}</button></div>
    {error && <p role="alert" className="mt-1 text-xs text-red-600">{error}</p>}
    <p className="mt-1 text-[10px] opacity-70">{ar?'1080 × 1920 — لا بريد أو أكواد أو كلمة مرور أو معرّف لاعب أو QR أو رقم طلب كامل.':'1080 × 1920 — sans e-mail, code, mot de passe, Player ID, QR ni numéro complet.'}</p>
  </details>
}

// TEO DIGITAL REPAIR V7
