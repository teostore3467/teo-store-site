import {useEffect,useState} from 'react'
import {useTechLanguage} from './tech'
import {fullCropV21,suggestCropV21,renderCropV21,validCropV21,type CropRect} from './techCropPixelsV21'
type Item={file:File;url:string;crop:CropRect;ready:boolean}
const edges=['top','bottom','left','right'] as const
export function TechPhotoCropV21({files,onCancel,onUpload}:{files:File[];onCancel:()=>void;onUpload:(files:File[])=>Promise<void>}){
 const {t}=useTechLanguage(),[items,setItems]=useState<Item[]>([]),[selected,setSelected]=useState(0),[working,setWorking]=useState(false),[failed,setFailed]=useState(false)
 useEffect(()=>{let live=true;const initial=files.map(file=>({file,url:URL.createObjectURL(file),crop:fullCropV21(),ready:false}));setItems(initial);setSelected(0);setFailed(false)
 void Promise.all(initial.map(async x=>{try{return {...x,crop:await suggestCropV21(x.file),ready:true}}catch{return {...x,ready:true}}})).then(next=>{if(live)setItems(next)})
 return()=>{live=false;initial.forEach(x=>URL.revokeObjectURL(x.url))}
 },[files])
 const item=items[selected],ready=items.length===files.length&&items.every(x=>x.ready)
 const change=(r:CropRect)=>{if(validCropV21(r))setItems(old=>old.map((x,i)=>i===selected?{...x,crop:r}:x))}
 return <section className="tech-panel tech-form tech21-crop"><div className="tech-row"><h3>{t('قص الصور قبل الرفع','Recadrage avant import')}</h3><button type="button" disabled={working} className="tech-secondary" onClick={onCancel}>{t('إلغاء','Annuler')}</button></div>
 <p>{t('تم اقتراح إزالة الحواف السوداء تلقائيًا. راجع حدود القص، وعدّلها إذا بقي شريط أو نص من لقطة الشاشة.','Les bordures noires sont détectées automatiquement. Ajustez le cadre si du texte ou une barre reste visible.')}</p>
 {!ready?<p>{t('جار تحليل الصور…','Analyse des images…')}</p>:item&&<>
 <div className="tech21-crop-thumbs">{items.map((x,i)=><button key={x.url} aria-pressed={i===selected} type="button" onClick={()=>setSelected(i)}><img src={x.url} alt={String(i+1)}/></button>)}</div>
 <div className="tech21-crop-image"><img src={item.url} alt={t('معاينة القص','Aperçu du recadrage')}/><div className="tech21-crop-frame" style={{top:item.crop.top+'%',bottom:item.crop.bottom+'%',left:item.crop.left+'%',right:item.crop.right+'%'}}/></div>
 <div className="tech-field-grid">{edges.map((edge,i)=><label key={edge}>{[t('أعلى','Haut'),t('أسفل','Bas'),t('يسار','Gauche'),t('يمين','Droite')][i]} · {Math.round(item.crop[edge])}%<input type="range" min="0" max="50" step="0.5" value={item.crop[edge]} onChange={e=>change({...item.crop,[edge]:Number(e.target.value)})}/></label>)}</div>
 <button type="button" className="tech-secondary" onClick={()=>change(fullCropV21())}>{t('استعادة الصورة كاملة','Conserver toute l’image')}</button>
 </>}
 {failed&&<p role="alert" className="tech-error">{t('تعذر تجهيز صورة. تحقق من نوع الملف أو جرّب صورة أخرى.','Impossible de préparer une image. Vérifiez le format ou réessayez.')}</p>}
 <button type="button" className="tech-primary" disabled={!ready||working} onClick={()=>{setWorking(true);setFailed(false);void Promise.all(items.map(x=>renderCropV21(x.file,x.crop))).then(async result=>{await onUpload(result)},()=>{setFailed(true)}).finally(()=>setWorking(false))}}>{working?t('جار تجهيز الصور…','Préparation…'):t('رفع الصور بعد القص','Importer les photos recadrées')}</button>
 </section>
}
