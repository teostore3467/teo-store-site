import AdminPoints from '../components/AdminPoints'
import AdminControlCenter from './AdminControlCenter'
import AdminCoupons from './AdminCoupons'
import AdminFlashSale from './AdminFlashSale'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { supabase } from '../../../lib/supabase'
import { downloadReportCsv } from '../../../lib/reportCsv'
import { useLanguage } from '../../../i18n/LanguageContext'

type Row = Record<string, unknown>
type Field = [string,string,string, ('number'|'boolean'|'date'|'text')?]
type Module = {table:string; ar:string; fr:string; keys:string[]; fields:Field[]; create?:boolean; read?:boolean; singleton?:boolean}
const f = (key:string,ar:string,fr:string,type:Field[3]='text'):Field => [key,ar,fr,type]
const n = (key:string,ar:string,fr:string):Field => f(key,ar,fr,'number')
const b = (key:string,ar:string,fr:string):Field => f(key,ar,fr,'boolean')
const d = (key:string,ar:string,fr:string):Field => f(key,ar,fr,'date')
const bilingual = (key:string,ar:string,fr:string):Field[] => [f(key+'_ar',ar+' (AR)',fr+' (AR)'),f(key+'_fr',ar+' (FR)',fr+' (FR)')]
const modules:Module[] = [
{table:'teo_finance_settings',ar:'إعدادات التسعير',fr:'Tarification',keys:['id'],singleton:true,fields:[n('usd_mru','سعر الدولار','Taux USD/MRU'),n('margin_percent','هامش الربح %','Marge %'),n('rounding_mru','التقريب','Arrondi')]},
{table:'teo_finance_expenses',ar:'المصاريف',fr:'Dépenses',keys:['id'],create:true,fields:[f('description','الوصف','Description'),n('amount_mru','المبلغ MRU','Montant MRU'),d('occurred_at','التاريخ','Date')]},
{table:'teo_usd_purchases',ar:'شراء الدولار',fr:'Achats USD',keys:['id'],create:true,fields:[n('amount_usd','الدولار','USD'),n('amount_mru','التكلفة MRU','Coût MRU'),d('purchased_at','التاريخ','Date')]},
{table:'teo_plan_costs',ar:'تكاليف الباقات',fr:'Coûts des offres',keys:['plan_id'],read:true,fields:[n('cost_usd','تكلفة USD','Coût USD'),n('usd_mru','الصرف','Taux'),n('extra_mru','تكلفة إضافية','Frais'),n('margin_percent','الهامش','Marge'),f('supplier_url','رابط المورد','Fournisseur')]},
{table:'teo_order_costs',ar:'تكاليف الطلبات',fr:'Coûts des commandes',keys:['order_id'],read:true,fields:[n('cost_mru','تكلفة MRU','Coût MRU'),f('cost_kind','نوع التكلفة','Type'),n('usd_mru','الصرف','Taux')]},
{table:'teo_commissions',ar:'العمولات',fr:'Commissions',keys:['order_id'],read:true,fields:[f('user_id','العميل','Client'),n('amount_mru','المبلغ','Montant'),f('status','الحالة','Statut'),f('available_at','تاريخ الاستحقاق','Disponibilité')]},
{table:'teo_withdrawals',ar:'طلبات السحب',fr:'Retraits',keys:['id'],read:true,fields:[f('user_id','العميل','Client'),n('amount_mru','المبلغ','Montant'),f('status','الحالة','Statut'),f('payout_method','الوسيلة','Méthode'),f('payout_account','الحساب','Compte'),f('payout_name','الاسم','Nom')]},
{table:'teo_campaigns',ar:'الإعلانات والحملات',fr:'Bannières et campagnes',keys:['id'],create:true,fields:[f('campaign_type','banner / promotion / flash_sale / contest / announcement','Type'),...bilingual('title','العنوان','Titre'),...bilingual('description','الوصف','Description'),...bilingual('button_label','الزر','Bouton'),f('image_url','رابط الصورة','URL image'),f('image_url_mobile','صورة الهاتف','Image mobile'),f('target_url','الرابط','Lien'),f('background_color','لون الخلفية','Fond'),f('text_color','لون النص','Texte'),b('show_on_home','الرئيسية','Accueil'),b('show_countdown','العد التنازلي','Compte à rebours'),b('active','مفعل','Actif'),n('sort_order','الترتيب','Ordre'),d('starts_at','البداية','Début'),d('ends_at','النهاية','Fin')]},
{table:'teo_ticker_messages',ar:'الشريط المتحرك',fr:'Messages défilants',keys:['id'],create:true,fields:[...bilingual('message','الرسالة','Message'),f('target_url','الرابط','Lien'),b('active','مفعل','Actif'),n('sort_order','الترتيب','Ordre'),d('starts_at','البداية','Début'),d('ends_at','النهاية','Fin')]},
{table:'teo_campaign_settings',ar:'إعدادات الإعلانات',fr:'Affichage public',keys:['id'],singleton:true,fields:[b('banners_enabled','البنرات','Bannières'),b('campaigns_enabled','الحملات','Campagnes'),b('ticker_enabled','الشريط','Défilement'),b('purchase_activity_enabled','إحصائيات المشتريات','Activité agrégée'),b('banner_autoplay','تشغيل تلقائي','Lecture automatique'),n('banner_interval_ms','المدة ms','Intervalle ms'),n('ticker_speed','السرعة','Vitesse')]},
{table:'digital_orders',ar:'سجل العملاء حسب الطلبات',fr:'Clients par commandes',keys:['id'],read:true,fields:[f('user_id','معرف العميل','ID client'),f('customer_name','اسم العميل','Nom client'),f('order_number','رقم الطلب','Commande'),f('service_name','الخدمة','Service'),f('status','الحالة','Statut'),f('created_at','التاريخ','Date')]},
]
const css = {background:'var(--color-surface)',color:'var(--color-text)',borderColor:'var(--color-border)'}
const box = 'rounded-xl border p-3 sm:p-5 min-w-0 shadow-sm'
const input = 'block w-full rounded-lg border px-3 py-2.5 mt-1.5 text-sm min-w-0 focus:ring-2 focus:ring-blue-500 outline-none'
const btn = 'rounded-md bg-blue-700 px-3 py-2.5 text-sm font-semibold text-white disabled:opacity-50'
const show = (v:unknown) => v == null ? '—' : String(v)
const errorText = (e:unknown) => e && typeof e === 'object' && 'message' in e ? String(e.message) : String(e)




function localDateInput(value:string){const date=new Date(value);if(!Number.isFinite(date.getTime()))return '';return new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16)}
function ModuleEditor({m,ar}:{m:Module;ar:boolean}) {
 const tr=(a:string,f:string)=>ar?a:f
 const [rows,setRows]=useState<Row[]>([]), [selected,setSelected]=useState<Row|null>(null), [draft,setDraft]=useState<Row>({}), [busy,setBusy]=useState(false), [msg,setMsg]=useState(''),[search,setSearch]=useState(''),[offset,setOffset]=useState(0),[statusFilter,setStatusFilter]=useState('all'),[showPrivate,setShowPrivate]=useState(false),[expanded,setExpanded]=useState<string|null>(null),[clientInput,setClientInput]=useState(''),[clientId,setClientId]=useState(''),[loadFailed,setLoadFailed]=useState(false)
 const [msgKind,setMsgKind]=useState<'success'|'error'|'warning'|'info'>('info');
 const load=async()=>{setBusy(true);setMsg('');setLoadFailed(false);setExpanded(null);try{let q=supabase.from(m.table).select([...new Set([...m.keys,...m.fields.map(x=>x[0])])].join(',')); if(m.table==='digital_orders'||m.table==='teo_customer_subscriptions'){q=q.order('created_at',{ascending:false});if(clientId)q=q.eq('user_id',clientId)} for(const k of m.keys) q=q.order(k);const {data,error}=await q.range(offset,offset+99);if(error)throw error;setRows((data||[]) as unknown as Row[]);return true}catch(e){setMsgKind('error');setMsg(errorText(e));setRows([]);setLoadFailed(true);return false}finally{setBusy(false)}}
 useEffect(()=>{void load()},[offset,clientId])
 // TEO_TICKER_DARK_V1
 const save=async()=>{
  if(busy||loadFailed)return;
  const ticker=m.table==='teo_ticker_messages';
  if(!window.confirm(tr('تأكيد حفظ التعديلات؟','Confirmer la sauvegarde ?')))return;
  setBusy(true);setMsg('');
  try{
    const payload:Row={};
    for(const [k,,,type] of m.fields){
      if(selected&&m.keys.includes(k))continue;
      if(!(k in draft))continue;
      let v=draft[k];
      if(type==='number'&&v!==null&&v!==''){v=Number(v);if(!Number.isFinite(v))throw new Error(k)}
      else if(type==='date'&&v){const date=new Date(String(v));if(!Number.isFinite(date.getTime()))throw new Error(tr('تاريخ غير صالح','Date invalide')+': '+k);v=date.toISOString()}
      else if(v==='')v=null;
      payload[k]=v;
    }
    if(['teo_finance_expenses','teo_usd_purchases','teo_finance_settings','teo_marketing_settings'].includes(m.table)){
      for(const [k,v] of Object.entries(payload))if(typeof v==='number'&&v<0)throw new Error(tr('القيمة لا يمكن أن تكون سالبة','La valeur ne peut pas être négative')+': '+k);
      const positive=m.table==='teo_finance_expenses'?['amount_mru']:m.table==='teo_usd_purchases'?['amount_usd','amount_mru']:m.table==='teo_finance_settings'?['usd_mru','rounding_mru']:[];
      for(const k of positive)if(!Number.isFinite(Number(payload[k]))||Number(payload[k])<=0)throw new Error(tr('أدخل مبلغًا موجبًا','Saisissez un montant positif')+': '+k);
      if(m.table==='teo_finance_settings'&&(payload.margin_percent==null||Number(payload.margin_percent)>=100))throw new Error(tr('هامش الربح من صفر إلى أقل من 100%','Marge de 0 à moins de 100 %'));
      if(m.table==='teo_marketing_settings'&&Number(payload.referral_percent)>100)throw new Error(tr('العمولة لا تتجاوز 100%','Commission limitée à 100 %'));
    }
    if(m.table==='teo_campaigns'){
      if(!selected && !('active' in payload))payload.active=false;
      if(payload.starts_at&&payload.ends_at&&Date.parse(String(payload.ends_at))<=Date.parse(String(payload.starts_at)))throw new Error(tr('النهاية يجب أن تكون بعد البداية','La fin doit suivre le début'));
    }
    if(ticker){
      for(const k of ['message_ar','message_fr']){const v=String(payload[k]??selected?.[k]??'').trim();if(!v)throw new Error(tr('أدخل الرسالة بالعربية والفرنسية','Renseignez les deux messages'));payload[k]=v}
      payload.starts_at=payload.starts_at??new Date().toISOString();
      payload.ends_at=payload.ends_at??null;
      payload.active=draft.active===true;
      payload.sort_order=payload.sort_order??0;
      if(payload.ends_at&&Date.parse(String(payload.ends_at))<=Date.parse(String(payload.starts_at)))throw new Error(tr('النهاية يجب أن تكون بعد البداية','La fin doit suivre le début'));
    }
    if(!Object.keys(payload).length)throw new Error(tr('لا توجد تعديلات','Aucune modification'));
    let result;
    if(selected){let q=supabase.from(m.table).update(payload);for(const k of m.keys)q=q.eq(k,selected[k] as string | number | boolean);result=await q.select(m.keys.join(','))}
    else{result=await supabase.from(m.table).insert(payload).select(m.keys.join(','))}
    if(result.error)throw result.error;
    if(!result.data?.length)throw new Error(tr('لم يتم حفظ أي سجل','Aucune ligne enregistrée'));
    setSelected(null);setDraft({});
    let notice=tr('تم الحفظ','Enregistré');
    if(ticker&&payload.active===true)notice=tr('تم حفظ الرسالة؛ راجع إعداد العرض العام بشكل مستقل','Message enregistré ; vérifiez séparément les paramètres de diffusion');
    if(await load()){setMsgKind('success');setMsg(notice)}else{setMsgKind('warning');setMsg(tr('تم الحفظ لكن فشل تحديث القائمة؛ أعد التحميل','Enregistré mais actualisation impossible ; rechargez la liste'))}
  }catch(e){setMsgKind('error');setMsg(errorText(e))}finally{setBusy(false)}
 }
 const edit=(r:Row)=>{setSelected(r);setDraft(Object.fromEntries(m.fields.map(([k,,,t])=>[k,t==='date'&&r[k]?localDateInput(String(r[k])):r[k]??''])));setMsg('')}
 const marketing=m.table==='teo_campaigns'||m.table==='teo_ticker_messages'
 const marketingError=(e:unknown)=>{const raw=errorText(e); if(raw.includes('foreign key')||raw.includes('violates foreign key'))return tr('هذه الحملة مرتبطة بباقات أو طلبات. عطّلها بدل حذفها.','Cette campagne est liée à des offres ou commandes. Désactivez-la plutôt que de la supprimer.');if(raw.includes('target_url_check'))return tr('أدخل رابط HTTPS أو مسارًا داخليًا صالحًا.','Saisissez un lien HTTPS ou un chemin interne valide.');if(raw.includes('check constraint'))return tr('راجع التواريخ ونوع الحملة والقيم المدخلة.','Vérifiez les dates, le type de campagne et les valeurs.');if(raw.includes('permission denied')||raw.includes('row-level security'))return tr('لا توجد صلاحية لهذه العملية.','Autorisation insuffisante pour cette opération.');return raw}
 const changeMarketing=async(r:Row,remove:boolean)=>{if(!marketing||typeof r.id!=='string'||busy)return;if(remove&&!window.confirm(tr('هل تريد حذف هذا الإعلان نهائيًا؟','Supprimer définitivement cette annonce ?')))return;setBusy(true);setMsg('');try{const q=remove?supabase.from(m.table).delete():supabase.from(m.table).update({active:r.active!==true});const {data,error}=await q.eq('id',r.id).select('id');if(error)throw error;if(!data?.length)throw new Error(tr('لم يتم تعديل السجل. تحقق من الصلاحيات.','Aucune ligne modifiée. Vérifiez les autorisations.'));setSelected(null);setDraft({});const refreshed=await load();if(!refreshed){setMsgKind('warning');setMsg(tr('تم الحفظ لكن فشل تحديث القائمة؛ أعد التحميل','Enregistré mais actualisation impossible ; rechargez la liste'));return}setMsgKind('success');setMsg(remove?tr('تم الحذف','Supprimé'):tr('تم تحديث الحالة','Statut mis à jour'))}catch(e){setMsgKind('error');setMsg(marketingError(e))}finally{setBusy(false)}}
 const privateFields=['payout_account','supplier_url','private_note','supplier_product_id'];
 const compact=['digital_orders','teo_customer_subscriptions','teo_stock_alerts','teo_customer_favorites','teo_referral_members','teo_referral_attributions','teo_partners','teo_commissions','teo_withdrawals','teo_reward_claims','teo_order_costs','teo_plan_costs','teo_finance_expenses','teo_usd_purchases'].includes(m.table);
 const statusOf=(r:Row)=>typeof r.active==='boolean'?(r.active?'active':'inactive'):String(r.status??'');
 const statuses=[...new Set(rows.map(statusOf).filter(Boolean))];
 const visible=rows.filter(r=>(statusFilter==='all'||statusOf(r)===statusFilter)&&Object.entries(r).some(([k,v])=>(showPrivate||!privateFields.includes(k))&&show(v).toLowerCase().includes(search.trim().toLowerCase())));
 const clientModule=m.table==='digital_orders'||m.table==='teo_customer_subscriptions';
 const rowKey=(r:Row)=>m.keys.map(k=>show(r[k])).join(':');
 const stateLabel=(v:string)=>v==='active'?tr('مفعل','Actif'):v==='inactive'?tr('غير مفعل','Inactif'):v;
 const primary=(r:Row)=>String(r.customer_name||r.display_name||r.code||(ar?r.title_ar:r.title_fr)||r.description||r.order_number||r.user_id||r[m.keys[0]]||'—');
 const editing=(Boolean(selected)||draft.__new===true)&&!m.read;
 const feedback=msg?<p role={msgKind==='error'?'alert':'status'} className={'mt-3 rounded-lg border p-3 text-sm font-semibold break-words '+(msgKind==='success'?'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300':msgKind==='error'?'border-red-500 bg-red-500/10 text-red-700 dark:text-red-300':msgKind==='warning'?'border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-300':'border-slate-400')}>{msg}</p>:null;
 return <section className="space-y-3"><div className="flex flex-wrap gap-2 items-center"><h2 className="text-xl font-bold flex-1">{ar?m.ar:m.fr}</h2><button className={btn} disabled={busy} onClick={()=>void load()}>{tr('تحديث','Actualiser')}</button>{m.create&&<button className={btn} disabled={busy||loadFailed} onClick={()=>{setSelected(null);setDraft({__new:true,...(m.table==='teo_campaigns'?{campaign_type:'flash_sale',active:false}: {})});setMsg('')}}>{tr('إضافة','Ajouter')}</button>}</div><input className={input} style={css} value={search} onChange={e=>setSearch(e.target.value)} placeholder={tr('بحث في الصفحة الحالية','Rechercher dans cette page')}/>{clientModule&&<div className={box+' space-y-2'} style={css}><p className="text-xs opacity-75">{m.table==='digital_orders'?tr('سجل الطلبات وليس قائمة بجميع الحسابات المسجلة. قد يتكرر العميل في عدة طلبات.','Historique des commandes, pas un annuaire exhaustif des comptes. Un client peut avoir plusieurs commandes.'):tr('الاشتراكات المسجلة فقط','Abonnements enregistrés uniquement')}</p><label className="text-xs">{tr('معرف العميل للبحث في جميع السجلات','ID client pour rechercher dans tous les enregistrements')}<input className={input} style={css} value={clientInput} onChange={e=>setClientInput(e.target.value)} placeholder="UUID"/></label><div className="flex flex-wrap gap-2"><button className={btn} disabled={busy||!(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clientInput.trim()))} onClick={()=>{setOffset(0);setStatusFilter('all');setClientId(clientInput.trim())}}>{tr('بحث بالمعرف','Rechercher par ID')}</button><button className={btn} disabled={busy} onClick={()=>{setClientInput('');setClientId('');setOffset(0);setStatusFilter('all')}}>{tr('إلغاء الفلتر','Effacer le filtre')}</button></div>{clientId&&<p className="text-xs break-all">ID : {clientId}</p>}</div>}{compact&&<div className="flex flex-wrap items-center gap-2"><span className="text-xs opacity-75">{visible.length}/{rows.length} · {tr('الصفحة','Page')} {offset/100+1}</span>{statuses.length>0&&<select aria-label={tr('فلتر الحالة','Filtrer le statut')} className="rounded-lg border p-2 text-sm" style={css} value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option value="all">{tr('جميع الحالات','Tous les statuts')}</option>{statuses.map(v=><option key={v} value={v}>{stateLabel(v)}</option>)}</select>}{m.fields.some(([k])=>privateFields.includes(k))&&<button type="button" className="rounded-lg border p-2 text-xs" onClick={()=>setShowPrivate(v=>!v)}>{showPrivate?tr('إخفاء التفاصيل الخاصة','Masquer les détails privés'):tr('عرض التفاصيل الخاصة','Afficher les détails privés')}</button>}</div>}{!editing&&feedback}{(Boolean(selected)||draft.__new===true)&&!m.read&&<div className={box} style={css}><div className="grid gap-3 sm:grid-cols-2">{m.fields.map(([k,a,f,t])=><label key={k} className="space-y-1 text-sm"><span>{tr(a,f)}</span>{k==='campaign_type'&&m.table==='teo_campaigns'?<select className={input} style={css} disabled={busy} value={String(draft[k]??'')} onChange={e=>setDraft({...draft,[k]:e.target.value})}><option value="">{tr('اختر النوع','Choisir le type')}</option>{['banner','promotion','flash_sale','contest','announcement'].map(v=><option key={v} value={v}>{v}</option>)}</select>:t==='boolean'?<input className="mx-2" type="checkbox" disabled={busy} checked={draft[k]===true} onChange={e=>setDraft({...draft,[k]:e.target.checked})}/>:<input className={input} style={css} disabled={busy||Boolean(selected&&m.keys.includes(k))} type={t==='number'?'number':t==='date'?'datetime-local':'text'} step={t==='number'?'any':undefined} value={String(draft[k]??'')} onChange={e=>setDraft({...draft,[k]:e.target.value})}/>}</label>)}</div><div className="mt-4 flex gap-2"><button type="button" className={btn} disabled={busy||loadFailed} onClick={()=>void save()}>{busy?tr('جاري الحفظ…','Enregistrement…'):tr('حفظ','Enregistrer')}</button><button className={btn} disabled={busy} onClick={()=>{setSelected(null);setDraft({})}}>{tr('إلغاء','Annuler')}</button></div>{feedback}</div>}<div className="grid gap-3 md:grid-cols-2">{visible.map(r=><div key={m.keys.map(k=>show(r[k])).join(':')} className={box} style={css}>{compact&&<div className="flex items-start gap-2 mb-2"><div className="min-w-0 flex-1"><h3 className="font-semibold break-words">{primary(r)}</h3>{statusOf(r)&&<span className={'text-xs '+(statusOf(r)==='active'?'text-emerald-400':'opacity-75')}>{stateLabel(statusOf(r))}</span>}{r.amount_mru!=null&&<p className="text-sm font-semibold">{show(r.amount_mru)} MRU</p>}</div><button type="button" aria-expanded={expanded===rowKey(r)} className="rounded-lg border px-2 py-1 text-xs" onClick={()=>setExpanded(expanded===rowKey(r)?null:rowKey(r))}>{expanded===rowKey(r)?tr('طي','Réduire'):tr('التفاصيل','Détails')}</button></div>}{(!compact||expanded===rowKey(r))&&<div className="space-y-1 text-sm break-all">{!marketing&&m.keys.map(k=><div key={k} className="font-mono text-xs">{k}: {show(r[k])}</div>)}{m.fields.filter(x=>!m.keys.includes(x[0])&&(showPrivate||!compact||!privateFields.includes(x[0]))).map(([k,a,f])=><div key={k}><span className="opacity-70">{tr(a,f)}: </span>{typeof r[k]==='boolean'?(r[k]?tr('نعم','Oui'):tr('لا','Non')):show(r[k])}</div>)}</div>}{!m.read&&<div className="flex flex-wrap gap-2 mt-3"><button className={btn} disabled={busy} onClick={()=>edit(r)}>{tr('تعديل','Modifier')}</button>{marketing&&<><button className="rounded-md border border-slate-400 px-3 py-1.5 text-xs font-semibold disabled:opacity-50" disabled={busy} onClick={()=>void changeMarketing(r,false)}>{r.active===true?tr('تعطيل','Désactiver'):tr('تفعيل','Activer')}</button><button className="rounded-md border border-red-300 text-red-600 dark:text-red-400 px-3 py-1.5 text-xs font-semibold disabled:opacity-50" disabled={busy} onClick={()=>void changeMarketing(r,true)}>{tr('حذف','Supprimer')}</button></>}</div>}</div>)}</div>{!visible.length&&!busy&&<p>{tr('لا توجد سجلات في هذه الصفحة','Aucun résultat dans cette page')}</p>}<div className="flex gap-2"><button className={btn} disabled={busy||offset===0} onClick={()=>{setStatusFilter('all');setOffset(Math.max(0,offset-100))}}>{tr('السابق','Précédent')}</button><button className={btn} disabled={busy||rows.length<100} onClick={()=>{setStatusFilter('all');setOffset(offset+100)}}>{tr('التالي','Suivant')}</button></div></section>
}
const operations = [
 {name:'teo_v5_admin_finance_summary',ar:'التقرير المالي',fr:'Rapport financier',fields:[d('p_from','من','Du'),d('p_to','إلى','Au')],read:true},
 {name:'teo_v5_admin_price_plan',ar:'تسعير باقة رقمية',fr:'Tarifer une offre',fields:[f('p_plan_id','معرف الباقة','ID offre'),n('p_cost_usd','التكلفة USD','Coût USD'),n('p_margin','الهامش % (اختياري)','Marge % (facultatif)'),n('p_extra_mru','تكلفة إضافية MRU','Frais MRU'),b('p_apply','اعتماد السعر فعليًا','Appliquer le prix')]},
 {name:'teo_v5_admin_record_order_cost',ar:'تسجيل التكلفة الفعلية',fr:'Enregistrer le coût réel',fields:[f('p_order_id','معرف الطلب','ID commande'),n('p_cost_mru','التكلفة MRU','Coût MRU'),n('p_usd_mru','الصرف (اختياري)','Taux (facultatif)')]},
 {name:'teo_v5_admin_sync_commission',ar:'مزامنة العمولة','fr':'Synchroniser la commission',fields:[f('p_order_id','الطلب','Commande')]},
 {name:'teo_v5_admin_release_commission',ar:'اعتماد العمولة المستحقة',fr:'Libérer la commission',fields:[f('p_order_id','الطلب','Commande')]},
 {name:'teo_v5_admin_review_withdrawal',ar:'مراجعة السحب',fr:'Traiter un retrait',fields:[f('p_id','طلب السحب','Retrait'),f('p_action','الإجراء','Action'),f('p_note','الملاحظة','Note'),f('p_reference','مرجع التحويل الفعلي','Référence du virement réel')]},

]
function actionLabel(name:string,ar:boolean,apply:boolean){
 const labels:Record<string,[string,string]>={teo_v5_admin_finance_summary:['عرض التقرير','Afficher le rapport'],teo_v5_admin_price_plan:apply?['حفظ السعر','Enregistrer le prix']:['حساب السعر','Calculer le prix'],teo_v5_admin_record_order_cost:['حفظ التكلفة','Enregistrer le coût'],teo_v5_admin_set_referral:['حفظ حالة المشارك','Enregistrer le statut'],teo_v5_admin_register_subscription:['حفظ الاشتراك','Enregistrer l’abonnement'],teo_v5_admin_process_all_notifications:['معالجة الإشعارات','Traiter les notifications']};return (labels[name]??['حفظ','Enregistrer'])[ar?0:1]
}
function SmartPricing({ar}:{ar:boolean}) {
 const tr=(a:string,f:string)=>ar?a:f
 const [services,S]=useState<Row[]>([]),[groups,G]=useState<Row[]>([]),[plans,P]=useState<Row[]>([]),[costs,C]=useState<Row[]>([]),[settings,F]=useState<Row|null>(null)
 const [search,Q]=useState(''),[sid,SS]=useState(''),[gid,GG]=useState(''),[pid,PP]=useState(''),[cost,CC]=useState(''),[fees,FF]=useState('0'),[margin,MM]=useState(''),[apply,A]=useState(false),[busy,B]=useState(false),[error,E]=useState(''),[message,M]=useState('')
 const saveLock=useRef(false);
 const [warning,W]=useState('');
 const load=async()=>{B(true);E('');try{const results=await Promise.all([supabase.from('digital_services').select('id,name,name_ar,name_fr').is('deleted_at',null),supabase.from('digital_service_groups').select('id,service_id,name,name_ar,name_fr'),supabase.from('digital_service_plans').select('id,group_id,label,label_ar,label_fr,price,currency').eq('currency','MRU'),supabase.from('teo_plan_costs').select('*'),supabase.from('teo_finance_settings').select('*').eq('id',true).single()]);for(const r of results)if(r.error)throw r.error;S((results[0].data??[]) as Row[]);G((results[1].data??[]) as Row[]);P((results[2].data??[]) as Row[]);C((results[3].data??[]) as Row[]);F(results[4].data as Row);return true}catch(e){F(null);E(errorText(e));return false}finally{B(false)}}
 useEffect(()=>{void load()},[])
 const name=(r:Row,key='name')=>String(r[key+(ar?'_ar':'_fr')]||r[key]||r.id)
 const plan=plans.find(p=>p.id===pid)
 const choose=(id:string)=>{PP(id);const c=costs.find(x=>x.plan_id===id);CC(c?.cost_usd!=null?String(c.cost_usd):'');FF(c?.extra_mru!=null?String(c.extra_mru):'0');MM(c?.margin_percent!=null?String(c.margin_percent):'');A(false);M('');W('');E('');setTeoFeedback(null)}
 const rate=Number(settings?.usd_mru),rounding=Number(settings?.rounding_mru),m=margin.trim()===''?Number(settings?.margin_percent):Number(margin),c=Number(cost),extra=Number(fees)
 const valid=!!plan&&!!settings&&cost.trim()!==''&&[rate,rounding,m,c,extra].every(Number.isFinite)&&rate>0&&rounding>0&&m>=0&&m<100&&c>0&&extra>=0
 const total=Math.round((c*rate+extra)*100)/100, suggested=Math.ceil(total/(1-m/100)/rounding)*rounding
 const teoSaveKey=JSON.stringify([pid,cost,fees,margin,apply,rate,rounding,m])
 const [teoFeedback,setTeoFeedback]=useState<{key:string;status:'saving'|'success'|'error'|'warning'}|null>(null)
 const teoStatus=teoFeedback?.key===teoSaveKey?teoFeedback.status:'idle'
 const save=async()=>{if(!valid||busy||saveLock.current||teoStatus==='success'||teoStatus==='warning')return;if(apply&&(suggested<=0||!window.confirm(tr('هل تريد تغيير سعر البيع؟','Modifier le prix de vente ?'))))return;saveLock.current=true;B(true);E('');M('');W('');setTeoFeedback({key:teoSaveKey,status:'saving'});let acknowledged=false;try{if(apply){const {error}=await supabase.rpc('teo_v5_admin_price_plan',{p_plan_id:pid,p_cost_usd:c,p_margin:m,p_extra_mru:extra,p_apply:true});if(error)throw error;acknowledged=true}else{const {data,error}=await supabase.rpc('teo_v6_admin_save_plan_cost',{p_plan_id:pid,p_cost_usd:c,p_margin:m,p_extra_mru:extra});if(error)throw error;acknowledged=true;if(data?.cost_saved!==true||data?.price_updated!==false||data?.plan_id!==pid)throw new Error(tr('لم يؤكد الخادم حفظ التكلفة','Le serveur n’a pas confirmé l’enregistrement du coût'))}const {data:saved,error:readError}=await supabase.from('teo_plan_costs').select('plan_id,cost_usd,extra_mru,margin_percent').eq('plan_id',pid).single();if(readError)throw readError;if(!saved||saved.cost_usd==null||saved.extra_mru==null||saved.margin_percent==null||Math.abs(Number(saved.cost_usd)-c)>0.000001||Math.abs(Number(saved.extra_mru)-extra)>0.000001||Math.abs(Number(saved.margin_percent)-m)>0.000001)throw new Error(tr('تعذر التحقق من التكلفة المحفوظة','Impossible de vérifier le coût enregistré'));if(apply){
      const {data:priceRow,error:priceError}=await supabase
        .from('digital_service_plans')
        .select('price')
        .eq('id',pid)
        .single();

      if(priceError)throw priceError;

      if(!priceRow||priceRow.price==null||
         !Number.isFinite(Number(priceRow.price))||
         Math.abs(Number(priceRow.price)-suggested)>0.005){
        throw new Error(tr(
          'السعر المحفوظ يختلف عن السعر المتوقع؛ راجع السعر الفعلي',
          'Le prix enregistré diffère du prix attendu ; vérifiez le prix réel'
        ));
      }
    }

    if(await load()){
      setTeoFeedback({key:teoSaveKey,status:'success'});M(apply
        ?tr('تم حفظ التكلفة والسعر والتحقق منهما','Coût et prix enregistrés et vérifiés')
        :tr('تم حفظ التكلفة والتحقق منها','Coût enregistré et vérifié'));
    }else{
      setTeoFeedback({key:teoSaveKey,status:'warning'});W(tr('تم الحفظ ولكن تعذر تحديث القائمة','Enregistré mais actualisation impossible'));
    }
    }catch(e){
      setTeoFeedback({key:teoSaveKey,status:acknowledged?'warning':'error'});if(acknowledged){
        W(tr(
          'استجاب الخادم دون خطأ لكن تعذر إكمال التحقق. لا تكرر الحفظ قبل المراجعة.',
          'Réponse serveur sans erreur, mais vérification incomplète. Vérifiez avant de réessayer.'
        ));
      }
      E(errorText(e));
    }finally{
      saveLock.current=false;
      B(false);
    }}
 const options=(rows:Row[],key='name')=>rows.map(r=><option key={String(r.id)} value={String(r.id)}>{name(r,key)}</option>)
 const money=(v:number)=>Number.isFinite(v)?v.toFixed(2)+' MRU':'—'
 const visibleServices=services.filter(s=>!search.trim()||name(s).toLowerCase().includes(search.trim().toLowerCase())||String(s.name??'').toLowerCase().includes(search.trim().toLowerCase())||s.id===sid)
 return <section className={box+' space-y-4'} style={css}><h3 className="font-semibold">{tr('التسعير الذكي','Tarification intelligente')}</h3><input className={input} style={css} value={search} onChange={e=>Q(e.target.value)} placeholder={tr('ابحث عن خدمة','Rechercher un service')}/><div className="grid gap-3 sm:grid-cols-3"><label>{tr('الخدمة','Service')}<select className={input} style={css} value={sid} disabled={busy} onChange={e=>{SS(e.target.value);GG('');choose('')}}><option value="">{tr('اختر الخدمة','Choisir un service')}</option>{options(visibleServices)}</select></label><label>{tr('المنتج','Produit')}<select className={input} style={css} value={gid} disabled={busy||!sid} onChange={e=>{GG(e.target.value);choose('')}}><option value="">{tr('اختر المنتج','Choisir un produit')}</option>{options(groups.filter(g=>g.service_id===sid))}</select></label><label>{tr('الباقة','Forfait')}<select className={input} style={css} value={pid} disabled={busy||!gid} onChange={e=>choose(e.target.value)}><option value="">{tr('اختر الباقة','Choisir une offre')}</option>{options(plans.filter(p=>p.group_id===gid),'label')}</select></label></div><div className="grid gap-3 sm:grid-cols-2"><label>{tr('تكلفة الشراء USD','Coût USD')}<input className={input} style={css} type="number" min="0" step="any" value={cost} onChange={e=>{setTeoFeedback(null);CC(e.target.value)}} disabled={busy}/></label><label>{tr('المصاريف MRU','Frais MRU')}<input className={input} style={css} type="number" min="0" step="any" value={fees} onChange={e=>{setTeoFeedback(null);FF(e.target.value)}} disabled={busy}/></label><label>{tr('هامش الربح %','Marge %')}<input className={input} style={css} type="number" min="0" max="99.99" step="any" value={margin} placeholder={String(settings?.margin_percent??'')} onChange={e=>{setTeoFeedback(null);MM(e.target.value)}} disabled={busy}/></label><div>{tr('سعر الصرف والتقريب','Taux et arrondi')}<p className="mt-2">{money(rate)} / USD · {money(rounding)}</p></div></div>{plan&&<div className="grid grid-cols-2 gap-3 rounded-lg border p-3" style={css}><div>{tr('السعر الحالي','Prix actuel')}<strong className="block">{money(Number(plan.price))}</strong></div><div>{tr('التكلفة الإجمالية','Coût total')}<strong className="block">{valid?money(total):'—'}</strong></div><div>{tr('السعر المقترح','Prix conseillé')}<strong className="block text-blue-500">{valid?money(suggested):'—'}</strong></div><div>{tr('الربح بالسعر المقترح','Bénéfice brut proposé')}<strong className="block">{valid?money(suggested-total):'—'}</strong></div></div>}<label className="flex items-center gap-2"><input type="checkbox" checked={apply} disabled={busy} onChange={e=>{setTeoFeedback(null);A(e.target.checked)}}/>{tr('تغيير سعر البيع أيضاً','Appliquer aussi le nouveau prix')}</label><button type="button" className={btn} disabled={!valid||busy||(apply&&suggested<=0)||teoStatus==='success'||teoStatus==='warning'} aria-busy={busy} style={teoStatus==='idle'?undefined:{backgroundColor:teoStatus==='success'?'#15803d':teoStatus==='saving'?'#64748b':teoStatus==='warning'?'#b45309':'#dc2626',color:'#fff',opacity:1}} onClick={()=>void save()}>{busy?tr('جارٍ الحفظ…','Enregistrement…'):teoStatus==='success'?tr('✓ تم الحفظ','✓ Enregistré'):teoStatus==='warning'?tr('تحقق قبل إعادة الحفظ','Vérifier avant de réessayer'):teoStatus==='error'?tr('تعذر الحفظ','Échec — Réessayer'):apply?tr('حفظ التكلفة والسعر','Enregistrer coût et prix'):tr('حفظ التكلفة فقط','Enregistrer le coût uniquement')}</button>{teoStatus==='warning'&&<button type="button" className={btn} disabled={busy} onClick={()=>{setTeoFeedback(null);M('');W('');E('');void load()}}>{tr('تحديث البيانات قبل المحاولة','Actualiser avant de réessayer')}</button>}{error&&<p role="alert" className="text-red-500 break-words">{error}</p>}{warning&&<p role="alert" className="rounded-lg border border-amber-500 p-3 text-sm text-amber-700 dark:text-amber-300">{warning}</p>}
     {message&&<p role="status" className="rounded-lg border border-emerald-500 p-3 text-sm font-semibold text-emerald-700 dark:text-emerald-300">{message}</p>}</section>
}

const financeExportFields = ([['verified_actual_cost_orders','الطلبات المؤكدة','Commandes vérifiées'],['excluded_completed_mru_orders','طلبات مكتملة خارج الحساب','Commandes exclues du calcul'],['verified_sales_mru','المبيعات بعد التخفيض','Ventes après remises'],['verified_cost_mru','التكلفة الفعلية','Coût réel'],['verified_discount_mru','التخفيضات المسجلة (للمعلومة فقط)','Remises enregistrées (information)'],['recorded_commissions_mru','العمولات المسجلة','Commissions enregistrées'],['unposted_commission_snapshot_mru','احتياطي العمولات غير المسجلة','Réserve de commissions non comptabilisées'],['profit_after_recorded_commissions_mru','الربح بعد العمولات المسجلة','Bénéfice après commissions enregistrées'],['profit_after_commission_reserve_mru','الربح بعد احتياطي العمولات','Bénéfice après réserve de commissions']] as const)

function Operation({op,ar}:{op:typeof operations[number];ar:boolean}){
 const [values,setValues]=useState<Row>({}),[busy,setBusy]=useState(false),[result,setResult]=useState<unknown>(null),[error,setError]=useState('')
 const operationLock=useRef(false);
 const [choices,setChoices]=useState<Record<string,{value:string;label:string}[]>>({})
 const financeReport=op.name==='teo_v5_admin_finance_summary';
 const setPeriod=(days:number)=>{const end=new Date(),start=new Date(end);start.setDate(start.getDate()-days);start.setHours(0,0,0,0);setValues({p_from:localDateInput(start.toISOString()),p_to:localDateInput(end.toISOString())});setResult(null);setError('')};
 const updateValue=(k:string,v:unknown)=>{setValues(old=>({...old,[k]:v}));setResult(null);setError('')};
 useEffect(()=>{let live=true;const load=async()=>{const next:Record<string,{value:string;label:string}[]>={};const keys=op.fields.map(x=>x[0]);try{
 if(keys.includes('p_plan_id')){const r=await supabase.from('digital_service_plans').select('id,label,label_ar,label_fr,group_id');const g=await supabase.from('digital_service_groups').select('id,name,name_ar,name_fr,service_id');const a=await supabase.from('digital_services').select('id,name,name_ar,name_fr').is('deleted_at',null);if(r.error||g.error||a.error)throw r.error||g.error||a.error;next.p_plan_id=(r.data??[]).flatMap(p=>{const group=g.data?.find(x=>x.id===p.group_id);const service=a.data?.find(x=>x.id===group?.service_id);if(!group||!service)return [];return [{value:p.id,label:[(ar?service.name_ar:service.name_fr)||service.name,(ar?group.name_ar:group.name_fr)||group.name,(ar?p.label_ar:p.label_fr)||p.label].join(' — ')}]})}
 if(keys.includes('p_order_id')){const r=await supabase.from('digital_orders').select('id,order_number,service_name').order('created_at',{ascending:false}).limit(500);if(r.error)throw r.error;next.p_order_id=(r.data??[]).map(x=>({value:x.id,label:x.order_number+' — '+x.service_name}))}
 if(op.name==='teo_v5_admin_review_withdrawal'){const r=await supabase.from('teo_withdrawals').select('id,amount_mru,status,payout_name').in('status',['pending','approved']);if(r.error)throw r.error;next.p_id=(r.data??[]).map(x=>({value:x.id,label:x.payout_name+' — '+x.amount_mru+' MRU — '+x.status}));next.p_action=[{value:'approve',label:ar?'اعتماد':'Approuver'},{value:'reject',label:ar?'رفض':'Rejeter'},{value:'mark_paid',label:ar?'تسجيل التحويل الفعلي':'Marquer payé'}]}
 if(op.name==='teo_v5_admin_set_referral'){const r=await supabase.from('teo_referral_members').select('user_id,code');if(r.error)throw r.error;next.p_user_id=(r.data??[]).map(x=>({value:x.user_id,label:x.code}))}
 if(live)setChoices(next)
 }catch(e){if(live)setError(errorText(e))}};void load();return()=>{live=false}},[op.name,ar])
 const run=async()=>{if(busy||operationLock.current)return;if(op.name==='teo_v5_admin_review_withdrawal'&&values.p_action==='mark_paid'&&!window.confirm(ar?'هل تم التحويل المالي فعليًا؟ لا يؤكد هذا الزر أي تحويل خارجي.':'Le virement a-t-il réellement été effectué ? Ce bouton ne réalise aucun transfert.'))return;if(!op.read&&!window.confirm(ar?'تأكيد تنفيذ العملية؟':'Confirmer cette opération ?'))return;operationLock.current=true;setBusy(true);setError('');setResult(null);try{const args:Row={};for(const [k,a,f,t] of op.fields){const v=values[k];if(t==='boolean'){args[k]=v===true;continue}if(v==null||(typeof v==='string'&&v.trim()==='')){if(['p_margin','p_usd_mru','p_extra_mru','p_note','p_reference'].includes(k))continue;if(['p_percent','p_fixed_mru'].includes(k)){args[k]=null;continue}throw new Error((ar?'الحقل مطلوب: ':'Champ obligatoire : ')+(ar?a:f))}args[k]=t==='number'?Number(v):t==='date'?new Date(String(v)).toISOString():v;if(t==='number'&&!Number.isFinite(Number(args[k])))throw new Error((ar?'قيمة غير صالحة: ':'Valeur invalide : ')+(ar?a:f))}if(financeReport&&Date.parse(String(args.p_from))>=Date.parse(String(args.p_to)))throw new Error(ar?'تاريخ النهاية يجب أن يلي البداية':'La date de fin doit suivre le début');if(op.name==='teo_v5_admin_record_order_cost'&&Number(args.p_cost_mru)<0)throw new Error(ar?'التكلفة غير صالحة':'Coût invalide');if(op.name==='teo_v5_admin_register_subscription'&&Date.parse(String(args.p_starts_at))>=Date.parse(String(args.p_expires_at)))throw new Error(ar?'تاريخ انتهاء الاشتراك غير صالح':'Expiration invalide');if(op.name==='teo_v6_admin_save_referral_plan'){if((args.p_percent!=null&&(Number(args.p_percent)<0||Number(args.p_percent)>100))||(args.p_fixed_mru!=null&&Number(args.p_fixed_mru)<0)||Number(args.p_minimum_profit)<0)throw new Error(ar?'راجع قيم العمولة والربح':'Vérifiez la commission et le profit');}if(op.name==='teo_v6_admin_save_partner'&&!String(args.p_display_name??'').trim())throw new Error(ar?'أدخل اسم الشريك':'Saisissez le nom du partenaire');const {data,error}=await supabase.rpc(op.name,args);if(error)throw error;setResult(data??(ar?'استجاب الخادم دون بيانات إضافية':'Réponse serveur sans données supplémentaires'))}catch(e){setError(errorText(e))}finally{operationLock.current=false;setBusy(false)}}
 return <div className={box+' space-y-2'} style={css}><h3 className="text-sm font-semibold">{ar?op.ar:op.fr}</h3>{financeReport&&<div className="flex flex-wrap gap-2">{[7,30,90].map(days=><button key={days} type="button" className="rounded-lg border px-3 py-2 text-xs" disabled={busy} onClick={()=>setPeriod(days)}>{days} {ar?'أيام':'jours'}</button>)}</div>}{op.name==='teo_v6_admin_save_partner'&&<p className="text-xs opacity-75">{ar?'استخدم معرف العميل من سجل العملاء. لا يؤدي إيقاف الشريك إلى حظر حسابه.':'Utilisez l’ID client du registre des commandes. Désactiver un partenaire ne bloque pas son compte.'}</p>}<div className="grid gap-3 sm:grid-cols-2">{op.fields.map(([k,a,f,t])=><label key={k} className="text-sm">{ar?a:f}{t==='boolean'?<input className="mx-2" type="checkbox" checked={values[k]===true} disabled={busy} onChange={e=>updateValue(k,e.target.checked)}/>:choices[k]?<select className={input} style={css} value={String(values[k]??'')} disabled={busy} onChange={e=>updateValue(k,e.target.value)}><option value="">{ar?'اختر':'Choisir'}</option>{choices[k].map(x=><option key={x.value} value={x.value}>{x.label}</option>)}</select>:<input className={input} style={css} type={t==='date'?'datetime-local':t==='number'?'number':'text'} step={t==='number'?'any':undefined} value={String(values[k]??'')} disabled={busy} onChange={e=>updateValue(k,e.target.value)}/>}</label>)}</div><button type="button" className={btn} disabled={busy} onClick={()=>void run()}>{busy?(ar?'جاري المعالجة…':'Traitement…'):actionLabel(op.name,ar,values.p_apply===true)}</button>{error&&<p role="alert" className="text-red-500 break-words">{error}</p>}{op.name==='teo_v5_admin_finance_summary'&&result!==null&&typeof result==='object'&&<div className="rounded-xl border p-3 space-y-2 text-sm"><h4 className="font-bold">{ar?'الأرباح للطلبات ذات التكلفة الفعلية':'Bénéfice des commandes à coût réel'}</h4><button type="button" className={btn} disabled={busy} onClick={()=>{const row=result as Record<string,unknown>;const fields=financeExportFields.map(([key,a,f])=>{const v=row[key];return [key,ar?a:f,typeof v==='number'&&Number.isFinite(v)?v:typeof v==='string'&&v.trim()!==''&&Number.isFinite(Number(v))?Number(v):null,key.endsWith('_mru')?'MRU':'']});downloadReportCsv('TEO-finance-'+new Date().toISOString().slice(0,10),[['metric','label','value','currency'],['from_utc',new Date(String(values.p_from)).toISOString(),null,null],['to_utc',new Date(String(values.p_to)).toISOString(),null,null],...fields,['scope',ar?'ليس الربح الصافي النهائي':'Bénéfice non net final',null,null]])}}>{ar?'تصدير التقرير CSV':'Exporter le rapport CSV'}</button>{financeExportFields.map(([key,a,f])=>{const value=(result as Record<string,unknown>)[key];return <div key={key} className="flex justify-between gap-2"><span>{ar?a:f}</span><strong>{typeof value==='number'?`${value.toFixed(key.endsWith('_orders')?0:2)}${key.endsWith('_mru')?' MRU':''}`:'—'}</strong></div>})}<p className="text-xs opacity-75">{ar?'ليس الربح الصافي النهائي: لا يشمل رسوم الدفع أو المصاريف أو تسوية الاستردادات.':'Ce n’est pas le bénéfice net final : hors frais de paiement, charges et rapprochement des remboursements.'}</p></div>}{result!==null&&<p role="status" className="rounded-lg border border-blue-500 p-3 text-sm">{ar?'تم استلام استجابة الخادم؛ راجع تفاصيل النتيجة':'Réponse serveur reçue ; consultez le résultat'}</p>}
     {result!==null&&<details className="rounded-lg border p-2"><summary className="text-xs cursor-pointer">{ar?'تفاصيل استجابة الخادم':'Détails de la réponse serveur'}</summary><pre className="text-xs whitespace-pre-wrap break-all" dir="ltr">{JSON.stringify(result,null,2)}</pre></details>}</div>
}

const sections = {
 coupons: [{id:'coupons',ar:'الكوبونات',fr:'Coupons'}],
 promotions: [
  {id:'flash',ar:'العروض المؤقتة',fr:'Offres flash'},
 ],
 finance: [
  {id:'teo_v5_admin_finance_summary',ar:'التقرير المالي',fr:'Rapport financier'},
  {id:'teo_v5_admin_price_plan',ar:'تسعير الخدمات',fr:'Tarification'},
  {id:'teo_finance_expenses',ar:'المصاريف',fr:'Dépenses'},
 ],
 clients: [{id:'digital_orders',ar:'سجل الزبائن والطلبات',fr:'Clients par commandes'},{id:'points',ar:'النقاط والإحالات',fr:'Points et parrainage'}],
 system: [],
} as const
const extraFinance=[
 {id:'teo_finance_settings',ar:'قواعد التسعير',fr:'Règles de prix'},
 {id:'teo_usd_purchases',ar:'شراء الدولار',fr:'Achats USD'},
 {id:'teo_plan_costs',ar:'تكاليف الباقات',fr:'Coûts des forfaits'},
 {id:'teo_order_costs',ar:'تكاليف الطلبات',fr:'Coûts commandes'},
 {id:'teo_v5_admin_record_order_cost',ar:'تسجيل تكلفة طلب',fr:'Saisir un coût'},
]
const extraPromotions=[
 {id:'teo_campaigns',ar:'إعلانات المتجر',fr:'Annonces'},
 {id:'teo_campaign_settings',ar:'إعدادات العرض',fr:'Affichage'},
 {id:'teo_ticker_messages',ar:'رسائل المتجر',fr:'Messages boutique'},
]
const archives=[
 {id:'teo_commissions',ar:'سجل العمولات',fr:'Commissions'},
 {id:'teo_withdrawals',ar:'سجل السحب',fr:'Retraits'},
 {id:'teo_v5_admin_sync_commission',ar:'مزامنة عمولة',fr:'Synchroniser commission'},
 {id:'teo_v5_admin_release_commission',ar:'اعتماد عمولة',fr:'Valider commission'},
 {id:'teo_v5_admin_review_withdrawal',ar:'مراجعة سحب',fr:'Traiter un retrait'},
]
export default function AdminProPage(){
 const {language}=useLanguage(),ar=language==='ar'
 const tr=(a:string,f:string)=>ar?a:f
 const [params]=useSearchParams()
 const value=params.get('section')
 const section=value==='finance'||value==='system'||value==='clients'||value==='coupons'?value:'promotions'
 return <SimpleSection key={section} section={section} ar={ar} tr={tr}/>
}
function SimpleSection({section,ar,tr}:{section:keyof typeof sections;ar:boolean;tr:(a:string,f:string)=>string}){
 const [allowed,setAllowed]=useState<boolean|null>(null)
 const items=sections[section]
 const [tab,setTab]=useState<string>(items[0]?.id??'')
 useEffect(()=>{let live=true;void supabase.rpc('is_admin').then(({data,error})=>{if(live)setAllowed(!error&&data===true)});return()=>{live=false}},[])
 if(allowed!==true)return <p>{allowed===null?tr('جارٍ التحقق من الصلاحيات…','Vérification des droits…'):tr('لا توجد صلاحية الإدارة','Accès administrateur refusé')}</p>
 const current=modules.find(m=>m.table===tab),operation=operations.find(o=>o.name===tab)
 const button=(item:{id:string;ar:string;fr:string})=><button key={item.id} type="button" aria-pressed={tab===item.id} className={'rounded-xl border px-4 py-2.5 text-sm font-medium '+(tab===item.id?'bg-blue-600 text-white border-blue-600':'hover:text-blue-600')} style={tab===item.id?undefined:css} onClick={()=>setTab(item.id)}>{tr(item.ar,item.fr)}</button>
 return <section dir={ar?'rtl':'ltr'} className="min-w-0 space-y-4 pb-8">
 {section==='system'?<AdminControlCenter ar={ar}/>:<>
 {items.length>1&&<nav className="flex flex-wrap gap-2" aria-label={tr('الوظائف','Fonctions')}>{items.map(button)}</nav>}
 {(section==='finance'||section==='promotions')&&<details className={box} style={css}><summary className="cursor-pointer text-sm font-semibold">{section==='finance'?tr('تفاصيل التكاليف','Détails des coûts'):tr('إدارة الإعلانات الحالية','Gérer les annonces existantes')}</summary><div className="mt-3 flex flex-wrap gap-2">{(section==='finance'?extraFinance:extraPromotions).map(button)}</div></details>}
 {section==='finance'&&<details className={box} style={css}><summary className="cursor-pointer font-semibold text-sm">{tr('العمولات والسحب الحاليان','Commissions et retraits existants')}</summary><p className="mt-2 text-xs opacity-70">{tr('حُفظت الوظائف الحالية لتسوية الالتزامات. نظام النقاط منفصل عن الأرصدة السابقة.','Fonctions conservées pour les obligations existantes. Les points sont séparés des anciens soldes.')}</p><div className="mt-3 flex flex-wrap gap-2">{archives.map(button)}</div></details>}
 <div className="max-w-5xl">{tab==='points'?<AdminPoints ar={ar}/>:tab==='coupons'?<AdminCoupons ar={ar}/>:tab==='flash'?<AdminFlashSale ar={ar}/>:current?<ModuleEditor key={current.table} m={current} ar={ar}/>:operation?operation.name==='teo_v5_admin_price_plan'?<SmartPricing key={operation.name} ar={ar}/>:<Operation key={operation.name} op={operation} ar={ar}/>:null}</div>
 </>}
 </section>
}
