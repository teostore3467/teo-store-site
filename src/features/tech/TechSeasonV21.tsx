import {useEffect,useState} from 'react'
import {supabase} from '../../lib/supabase'
import {useTechLanguage} from './tech'
export type SeasonV21='off'|'ramadan'|'eid'
export type TaggedV21={season_tags_v21?:string[]}
export const taggedV21=(p:unknown,mode:SeasonV21)=>mode!=='off'&&((p as TaggedV21)?.season_tags_v21??[]).includes(mode)
export function useSeasonV21(){
 const [season,setSeason]=useState<SeasonV21>('off')
 useEffect(()=>{let live=true;void supabase.rpc('teo_tech_season_v21').then(({data,error})=>{if(live&&!error&&(data==='ramadan'||data==='eid'||data==='off'))setSeason(data)},()=>{});return()=>{live=false}},[])
 return season
}
export function SeasonBadgeV21({product,season}:{product:unknown;season:SeasonV21}){
 const {t}=useTechLanguage();if(!taggedV21(product,season))return null
 return <span className="tech21-season" data-season={season}>{season==='ramadan'?t('✦ اختيارات رمضان','✦ Sélection Ramadan'):t('✦ اختيارات العيد','✦ Sélection Aïd')}</span>
}
export function SeasonAdminV21({busy,onSave}:{busy:boolean;onSave:(mode:SeasonV21)=>void}){
 const actual=useSeasonV21(),{t}=useTechLanguage(),[selected,setSelected]=useState<SeasonV21>('off')
 useEffect(()=>setSelected(actual),[actual])
 return <div className="tech-panel tech-form"><h3>{t('موسم المتجر','Saison de la boutique')}</h3><div className="tech-field-grid"><label>{t('الوضع الحالي','Mode actuel')}<select value={selected} onChange={e=>setSelected(e.target.value as SeasonV21)}><option value="off">{t('عادي','Normal')}</option><option value="ramadan">{t('رمضان','Ramadan')}</option><option value="eid">{t('العيد','Aïd')}</option></select></label><button type="button" className="tech-primary" disabled={busy} onClick={()=>onSave(selected)}>{t('حفظ وضع الموسم','Enregistrer la saison')}</button></div><small>{t('حدد رمضان أو العيد في تعديل كل منتج ليظهر في اختيارات الموسم. لا تُغيّر الأسعار ولا تُضاف منتجات.','Cochez Ramadan ou Aïd dans la fiche produit pour l’afficher dans la sélection. Aucun changement de prix ni ajout de produits.')}</small></div>
}
