import {useEffect,useState} from 'react'
import {supabase} from '../../lib/supabase'
import {useTechLanguage} from './tech'
export type SeasonV21='off'|'ramadan'|'eid'|'school'|'summer'|'winter'
export type TaggedV21={season_tags_v21?:string[]}
export const taggedV21=(p:unknown,mode:SeasonV21)=>mode!=='off'&&((p as TaggedV21)?.season_tags_v21??[]).includes(mode)
export function useSeasonV21(){
 const [season,setSeason]=useState<SeasonV21>('off')
 useEffect(()=>{let live=true;void supabase.rpc('teo_tech_season_v21').then(({data,error})=>{if(live&&!error&&(data==='ramadan'||data==='eid'||data==='off'||data==='school'||data==='summer'||data==='winter'))setSeason(data)},()=>{});return()=>{live=false}},[])
 return season
}
export function seasonTitle56(mode:SeasonV21,ar:boolean){
 const labels={off:['عادي','Normal'],ramadan:['رمضان','Ramadan'],eid:['العيد','Aïd'],school:['العودة للمدارس','Rentrée'],summer:['الصيف','Été'],winter:['الشتاء','Hiver']}
 if(mode==='off')return ar?'عادي':'Normal'
 return (ar?'اختيارات ':'Sélection ')+labels[mode][ar?0:1]
}
export function SeasonBadgeV21({product,season}:{product:unknown;season:SeasonV21}){
 const {ar}=useTechLanguage();if(!taggedV21(product,season))return null
 return <span className="tech21-season" data-season={season}>{seasonTitle56(season,ar)}</span>
}
export function SeasonAdminV21({busy,onSave}:{busy:boolean;onSave:(mode:SeasonV21)=>void}){
 const actual=useSeasonV21(),{ar,t}=useTechLanguage(),[selected,setSelected]=useState<SeasonV21>('off')
 useEffect(()=>setSelected(actual),[actual])
 return <details className="tech-panel"><summary>＋ {t('موسم المتجر','Saison de la boutique')} · {seasonTitle56(selected,ar)}</summary><div className="tech-form"><div className="tech-field-grid"><label>{t('الوضع الحالي','Mode actuel')}<select value={selected} onChange={e=>setSelected(e.target.value as SeasonV21)}><option value="off">{t('عادي','Normal')}</option><option value="ramadan">{t('رمضان','Ramadan')}</option><option value="eid">{t('العيد','Aïd')}</option><option value="school">{t('العودة للمدارس','Rentrée')}</option><option value="summer">{t('الصيف','Été')}</option><option value="winter">{t('الشتاء','Hiver')}</option></select></label><button type="button" className="tech-primary" disabled={busy} onClick={()=>onSave(selected)}>{t('حفظ وضع الموسم','Enregistrer la saison')}</button></div><small>{t('عادي يعرض الكتالوج دون إبراز. رمضان للضيافة، العيد للهدايا والأزياء، المدارس للحقائب واللوازم، الصيف للسفر والملابس الخفيفة، الشتاء للملابس الدافئة. ضع علامة الموسم على المنتج لإبرازه دون تغيير السعر.','Normal sans mise en avant. Ramadan pour la table, Aïd pour les cadeaux et tenues, rentrée pour les fournitures, été pour les voyages, hiver pour les vêtements chauds. Cochez la saison sur la fiche, sans changement de prix.')}</small></div></details>
}
