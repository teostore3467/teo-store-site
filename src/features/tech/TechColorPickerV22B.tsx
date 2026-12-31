import {useEffect,useState} from 'react'

// Exact Arabic/French values are persisted in the existing variant fields.
const colors=[
 ['أسود','Noir','#171b22'],['أبيض','Blanc','#ffffff'],['رمادي','Gris','#9399a2'],['فضي','Argent','#c3c9d0'],
 ['بيج','Beige','#d1b59a'],['كريمي','Crème','#fff0d9'],['بني','Marron','#85563b'],['كاكي','Kaki','#968058'],
 ['أزرق','Bleu','#2768cd'],['أزرق سماوي','Bleu ciel','#9dd6f7'],['أزرق داكن','Bleu marine','#172d50'],['أخضر','Vert','#25854f'],
 ['زيتوني','Olive','#758141'],['أخضر فاتح','Vert clair','#b9dec5'],['أحمر','Rouge','#c62838'],['عنابي','Bordeaux','#761d38'],
 ['وردي','Rose','#f1a8cb'],['بنفسجي','Violet','#8257b0'],['برتقالي','Orange','#f29a43'],['أصفر','Jaune','#f0cf43'],
 ['ذهبي','Doré','#cfab53'],['شفاف','Transparent','repeating-conic-gradient(#dce1e7 0% 25%,#fff 0% 50%) 50% / 12px 12px'],
 ['متعدد الألوان','Multicolore','linear-gradient(135deg,#f1737d 0 25%,#f8d26b 25% 50%,#72c9ab 50% 75%,#7ea7e8 75%)'],
] as const

type Props={ar:boolean;arabic:string;french:string;busy:boolean;onPick:(arabic:string,french:string)=>void}
export default function TechColorPickerV22B({ar,arabic,french,busy,onPick}:Props){
 const t=(a:string,f:string)=>ar?a:f
 const known=colors.some(([a,f])=>a===arabic&&f===french)
 const [custom,setCustom]=useState(()=>!!(arabic||french)&&!known)
 // Preserve existing nonstandard colors if editing a different item.
 useEffect(()=>{if((arabic||french)&&!known)setCustom(true)},[arabic,french,known])
 return <fieldset className="tech22b-colors" disabled={busy}>
  <legend>{t('لون المنتج','Couleur du produit')}</legend>
  <p className="tech22-note">{t('اختر اللون الموجود لدى المورد.','Choisissez la couleur réellement proposée.')}</p>
  <div className="tech22b-palette">
   {colors.map(([a,f,background])=>{
    const active=!custom&&arabic===a&&french===f
    return <button type="button" key={f} className="tech22b-swatch" aria-pressed={active} onClick={()=>{setCustom(false);onPick(a,f)}} title={ar?a:f}>
      <span className="tech22b-sample" style={{background}} aria-hidden="true"/>
      <span>{ar?a:f}</span>
      {active&&<span className="tech22b-tick" aria-hidden="true">✓</span>}
    </button>
   })}
  </div>
  <div className="tech22b-extra">
   <button type="button" className="tech-secondary" aria-pressed={!custom&&!arabic&&!french} onClick={()=>{setCustom(false);onPick('','')}}>{t('بدون لون محدد','Sans couleur précise')}</button>
   <button type="button" className="tech-secondary" aria-expanded={custom} onClick={()=>setCustom(v=>!v)}>{t('لون آخر','Autre couleur')}</button>
  </div>
  {!custom&&!known&&!!(arabic||french)&&<p className="tech22-note">{t('اللون الحالي: ','Couleur actuelle : ')}{ar?(arabic||french):(french||arabic)}</p>}
  {custom&&<div className="tech-field-grid">
    <label>{t('اسم اللون بالعربية','Couleur arabe')}<input value={arabic} maxLength={80} dir="rtl" onChange={e=>onPick(e.target.value,french)}/></label>
    <label>{t('اسم اللون بالفرنسية','Couleur française')}<input value={french} maxLength={80} dir="ltr" onChange={e=>onPick(arabic,e.target.value)}/></label>
  </div>}
 </fieldset>
}
