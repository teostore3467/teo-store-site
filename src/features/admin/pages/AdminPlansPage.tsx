import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../../i18n/LanguageContext'
import { supabase } from '../../../lib/supabase'

type Availability = 'available' | 'out_of_stock' | 'coming_soon'
type Plan = {
  id: string; plan_key: string; label: string; price: number; currency: string
  availability: Availability; popular: boolean; active: boolean; sort_order: number; group_id: string
  digital_service_groups: {
    id: string; name: string; short_name: string; service_id: string
    digital_services: { id: string; slug: string; name: string; category: string; deleted_at: string | null } | null
  } | null
}
type Notice = { kind: 'success' | 'error'; text: string }
const availabilityLabels: Record<Availability, string> = {
  available: 'Disponible', out_of_stock: 'Rupture', coming_soon: 'Bientôt',
}
const amount = (value: number) => `${new Intl.NumberFormat('fr-FR-u-nu-latn', { maximumFractionDigits: 2 }).format(value)} MRU`

const editKeys = ['label', 'price', 'availability', 'popular', 'active', 'sort_order'] as const
const valid = (p: Plan) => p.label.trim() !== '' && p.currency === 'MRU' && Number.isFinite(Number(p.price)) && Number(p.price) > 0 && Number.isInteger(Number(p.sort_order))
const fields = (p: Plan) => ({ label: p.label.trim(), price: Number(p.price), availability: p.availability, popular: p.popular, active: p.active, sort_order: Number(p.sort_order) })
export default function AdminPlansPage() {
  const { language } = useLanguage()
  const ar = language === 'ar'
  const t = (fr: string, a: string) => ar ? a : fr
  const [selected, setSelected] = useState<string[]>([])
  const [bulkAvailability, setBulkAvailability] = useState<Availability | ''>('')
  const [bulkActive, setBulkActive] = useState('')
  const [bulkPercent, setBulkPercent] = useState('')
  const [onlyDirty, setOnlyDirty] = useState(false)
  const [limit, setLimit] = useState(20)
  const [loadFailed, setLoadFailed] = useState(false)
  const lock = useRef(false)
  const [plans, setPlans] = useState<Plan[]>([])
  const [original, setOriginal] = useState<Record<string, Plan>>({})
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'all' | Availability>('all')
  const [visibility, setVisibility] = useState<'all' | 'active' | 'inactive'>('all')
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [teoSaveResults,setTeoSaveResults]=useState<Record<string,'success'|'error'>>({})
  const [batchResult,setBatchResult]=useState<'idle'|'success'|'warning'>('idle')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [notice, setNotice] = useState<Notice | null>(null)

  const load = useCallback(async () => {
    setTeoSaveResults({})
    setBatchResult('idle')
    setLoading(true)
    setLoadFailed(false)
    try {
      const rows: Plan[] = []
      // Fetch bounded pages in a deterministic order rather than silently truncating at the API limit.
      for (let from = 0; ; from += 500) {
        const { data, error } = await supabase.from('digital_service_plans').select(`
          id, plan_key, label, price, currency, availability, popular, active, sort_order, group_id,
          digital_service_groups (id, name, short_name, service_id, digital_services (id, slug, name, category, deleted_at))
        `).order('sort_order', { ascending: true }).order('id').range(from, from + 499)
        if (error) throw error
        const batch = (data ?? []) as unknown as Plan[]
        rows.push(...batch)
        if (batch.length < 500) break
      }
      const current = rows.filter(p => p.digital_service_groups?.digital_services?.deleted_at == null && p.digital_service_groups?.digital_services != null && !/^(?:e-?sim|teo-market)(?:-|$)/i.test(p.digital_service_groups.digital_services.slug))
      setPlans(current)
      setOriginal(Object.fromEntries(current.map(p => [p.id, { ...p }])))
      setSelected([])
    } catch {
      setLoadFailed(true)
      setNotice({ kind: 'error', text: 'Impossible de charger les plans / تعذر تحميل الباقات' })
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { void load() }, [load])
  const update = (id: string, patch: Partial<Plan>) => { if (lock.current) return; setBatchResult('idle');setTeoSaveResults(prev=>{const next={...prev};delete next[id];return next});setPlans(current => current.map(p => p.id === id ? { ...p, ...patch } : p)) }
  const dirtyPlans = useMemo(() => plans.filter(p => original[p.id] && editKeys.some(k => p[k] !== original[p.id][k])), [plans, original])
  const dirtyIds = useMemo(() => new Set(dirtyPlans.map(p => p.id)), [dirtyPlans])
  const changed = (p: Plan) => dirtyIds.has(p.id)
  const busy = savingId !== null
  useEffect(() => {
    if (!dirtyPlans.length) return
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirtyPlans.length])
  const saveMany = async (targets: Plan[], batch = false) => {
    if (lock.current || loading || loadFailed || !targets.length) return
    if (targets.some(p => !valid(p) || !original[p.id])) {
      setNotice({ kind: 'error', text: t('Vérifiez les noms, les prix MRU positifs et les ordres entiers.', 'تحقق من الأسماء والأسعار الموجبة بالأوقية والترتيب الصحيح.') }); return
    }
    if (!window.confirm(t(`Enregistrer ${targets.length} modification(s) dans le catalogue réel ?`, `حفظ ${targets.length} تعديلًا في الكتالوج الفعلي؟`))) return
    lock.current = true
    setBatchResult('idle')
    setSavingId(batch || targets.length !== 1 ? 'all' : targets[0].id)
    setTeoSaveResults(previous=>{
      const next={...previous}
      for(const p of targets) delete next[p.id]
      return next
    })
    setNotice(null)
    let saved = 0
    const failures: string[] = []
    try {
      for (const p of targets) {
        const before = original[p.id]
        try {
          // Compare the fields read earlier to avoid silently overwriting a concurrent edit.
          const { data, error } = await supabase.from('digital_service_plans').update(fields(p))
            .eq('id', p.id).eq('label', before.label).eq('price', before.price).eq('currency', before.currency)
            .eq('availability', before.availability).eq('active', before.active).eq('popular', before.popular).eq('sort_order', before.sort_order)
            .select('id,label,price,currency,availability,popular,active,sort_order').single()
          if (error || !data) throw error ?? new Error('No updated row')
          const actual = { ...p, ...data } as Plan
          const wanted=fields(p)
          if(actual.id!==p.id||actual.currency!==p.currency||actual.label!==wanted.label||Number(actual.price)!==wanted.price||actual.availability!==wanted.availability||actual.popular!==wanted.popular||actual.active!==wanted.active||Number(actual.sort_order)!==wanted.sort_order) throw new Error('SAVE_NOT_CONFIRMED')
          setOriginal(prev => ({ ...prev, [p.id]: actual }))
          setPlans(prev => prev.map(row => row.id === p.id ? actual : row))
          saved++
          setTeoSaveResults(previous=>({...previous,[p.id]:'success'}))
        } catch {
          failures.push(p.label)
          setTeoSaveResults(previous=>({...previous,[p.id]:'error'}))
        }
      }
      if(batch)setBatchResult(failures.length?'warning':'success')
      if(!failures.length)setOnlyDirty(false)
      setNotice({ kind: failures.length ? 'error' : 'success', text: failures.length ? t(`${saved} enregistré(s), ${failures.length} non confirmé(s) : ${failures.join(', ')}. Vérifiez avant de réessayer.`, `تم تأكيد حفظ ${saved}، ولم يتأكد حفظ ${failures.length}: ${failures.join('، ')}. تحقق قبل إعادة المحاولة.`) : t(`${saved} modification(s) enregistrée(s) et vérifiée(s).`, `تم حفظ ${saved} تعديل والتحقق من الصفوف المعادة.`) })
    } finally { lock.current = false; setSavingId(null) }
  }
  const stageBulk = () => {
    if (lock.current || !selected.length || loading || loadFailed) return
    const hasPrice = bulkPercent.trim() !== ''
    const percent = Number(bulkPercent)
    if ((!bulkAvailability && !bulkActive && !hasPrice) || (hasPrice && (!Number.isFinite(percent) || percent <= -100))) {
      setNotice({ kind: 'error', text: t('Choisissez une modification et un pourcentage supérieur à -100.', 'حدد تعديلًا ونسبة أكبر من -100.') }); return
    }
    const ids = new Set(selected)
    const next = plans.map(p => ids.has(p.id) ? { ...p, ...(bulkAvailability ? { availability: bulkAvailability } : {}), ...(bulkActive ? { active: bulkActive === 'active' } : {}), ...(hasPrice ? { price: Math.round(Number(p.price) * (1 + percent / 100) * 100) / 100 } : {}) } : p)
    if (next.some(p => ids.has(p.id) && !valid(p))) {
      setNotice({ kind: 'error', text: t('Prix ou plan invalide. Aucun brouillon modifié.', 'سعر أو باقة غير صالحة. لم تتغير المسودات.') }); return
    }
    setBatchResult('idle');setTeoSaveResults(prev=>Object.fromEntries(Object.entries(prev).filter(([id])=>!ids.has(id))));setPlans(next); setSelected([]); setBulkPercent(''); setBulkActive(''); setBulkAvailability(''); setOnlyDirty(true); setLimit(20)
    setNotice({ kind: 'success', text: t('Brouillons modifiés uniquement. Vérifiez les prix avant de confirmer.', 'تم تعديل المسودات فقط. راجع الأسعار قبل الحفظ.') })
  }
  const filtered = useMemo(() => plans.filter(p => {
    const group = p.digital_service_groups
    const service = group?.digital_services
    const text = [p.label, p.plan_key, group?.name, service?.name, service?.slug].join(' ').toLowerCase()
    return (!onlyDirty || dirtyIds.has(p.id)) && text.includes(query.trim().toLowerCase()) && (status === 'all' || p.availability === status) && (visibility === 'all' || (visibility === 'active' ? p.active : !p.active))
  }), [plans, query, status, visibility, onlyDirty, dirtyIds])
  const visiblePlans = filtered.slice(0, limit)
  const toggleSelected = (id: string) => setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  const refresh = () => { if (!dirtyPlans.length || window.confirm(t('Abandonner les brouillons et actualiser ?', 'إلغاء المسودات والتحديث؟'))) void load() }
  const stats = useMemo(() => ({ total: plans.length, active: plans.filter(p => p.active).length, available: plans.filter(p => p.active && p.availability === 'available').length, popular: plans.filter(p => p.popular).length }), [plans])
  const field = 'mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

  return <div dir={ar ? 'rtl' : 'ltr'} className="space-y-4 pb-10">
    <fieldset disabled={busy || loading} className="min-w-0 space-y-4">
    <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><p className="text-xs font-bold uppercase tracking-widest text-blue-600">Catalogue · Administration</p>
          <h1 className="mt-1 text-2xl font-black text-slate-950 sm:text-3xl">{t('Plans et prix PRO','إدارة الباقات والأسعار PRO')}</h1>
          <p className="mt-2 text-sm text-slate-500">{t('Modifiez un ou plusieurs plans, vérifiez les brouillons puis enregistrez.','عدّل باقة أو عدة باقات، وراجع المسودات ثم احفظ.')}</p></div>
        <button type="button" onClick={refresh} disabled={loading || busy} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50">↻ Actualiser</button>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {([['Total des plans', stats.total], ['Actifs', stats.active], ['Disponibles', stats.available], ['Populaires', stats.popular]] as const).map(([label, value]) =>
          <div key={label} className="rounded-xl border border-slate-100 bg-slate-50 p-3"><p className="text-xs font-semibold text-slate-500">{label}</p><p className="mt-1 text-2xl font-black text-slate-900">{value}</p></div>)}
      </div>
    </header>

    {notice && <div role="status" className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-semibold ${notice.kind === 'error' ? 'border-rose-200 bg-rose-50 text-rose-800' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`}><span>{notice.text}</span><button type="button" onClick={() => setNotice(null)} aria-label="Fermer">×</button></div>}

    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_180px_170px_auto]">
        <input aria-label="Rechercher" type="search" value={query} onChange={e => { setQuery(e.target.value); setLimit(20) }} placeholder="Rechercher service, groupe ou plan..." className={field + ' mt-0'} />
        <select aria-label="Disponibilité" value={status} onChange={e => { setStatus(e.target.value as typeof status); setLimit(20) }} className={field + ' mt-0'}><option value="all">Tous les statuts</option><option value="available">Disponible</option><option value="out_of_stock">Rupture</option><option value="coming_soon">Bientôt</option></select>
        <select aria-label="Activation" value={visibility} onChange={e => { setVisibility(e.target.value as typeof visibility); setLimit(20) }} className={field + ' mt-0'}><option value="all">Tous les plans</option><option value="active">Actifs</option><option value="inactive">Désactivés</option></select>
        <button type="button" onClick={() => { setQuery(''); setStatus('all'); setVisibility('all'); setOnlyDirty(false); setLimit(20) }} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50">Effacer</button>
      </div>
      <p className="mt-3 text-xs font-medium text-slate-500">{filtered.length} plan(s) affiché(s) · Les services dans la corbeille sont exclus.</p>
    </section>

    <section className="rounded-2xl border border-slate-200 bg-white p-3 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="rounded-lg border px-3 py-2 text-sm" onClick={() => setSelected(prev => [...new Set([...prev, ...visiblePlans.map(p => p.id)])])}>{t('Sélectionner la page', 'تحديد الصفحة')}</button>
        <button type="button" className="rounded-lg border px-3 py-2 text-sm" onClick={() => setSelected([])}>{t('Effacer sélection', 'إلغاء التحديد')} ({selected.length})</button>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={onlyDirty} onChange={e => { setOnlyDirty(e.target.checked); setLimit(20) }}/>{t('Brouillons', 'المسودات')} ({dirtyPlans.length})</label>
      </div>
      {selected.length > 0 && <div className="space-y-3 border-t border-slate-200 pt-3">
        <p className="text-sm font-bold">{t('Modifications groupées — brouillons uniquement', 'تعديل جماعي — مسودات فقط')}</p>
        <div className="grid gap-2 sm:grid-cols-3">
          <label className="text-xs">{t('Disponibilité','التوفر')}<select className={field} value={bulkAvailability} onChange={e => setBulkAvailability(e.target.value as Availability | '')}><option value="">{t('Sans changement','دون تغيير')}</option>{Object.entries(availabilityLabels).map(([k,v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className="text-xs">{t('Activation','التفعيل')}<select className={field} value={bulkActive} onChange={e => setBulkActive(e.target.value)}><option value="">{t('Sans changement','دون تغيير')}</option><option value="active">{t('Activer','تفعيل')}</option><option value="inactive">{t('Désactiver','تعطيل')}</option></select></label>
          <label className="text-xs">{t('Variation du prix (%)','تغيير السعر (%)')}<input className={field} type="number" step="0.01" value={bulkPercent} placeholder="-5 / +5" onChange={e => setBulkPercent(e.target.value)}/></label>
        </div>
        <button type="button" disabled={loadFailed} onClick={stageBulk} className="rounded-xl bg-blue-600 px-4 py-2 text-white text-sm font-bold">{t('Préparer les modifications','إعداد التعديلات')} ({selected.length})</button>
      </div>}
      {(dirtyPlans.length > 0 || batchResult==='success') && <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3">
        <button type="button" disabled={loadFailed||busy||!dirtyPlans.length} onClick={()=>void saveMany(dirtyPlans,true)} aria-busy={savingId==='all'} className="rounded-xl bg-blue-600 px-4 py-2 text-white text-sm font-bold" style={savingId==='all'?{backgroundColor:'#64748b'}:!dirtyPlans.length&&batchResult==='success'?{backgroundColor:'#15803d',opacity:1}:batchResult==='warning'?{backgroundColor:'#b45309'}:undefined}>{savingId==='all'?t('Enregistrement…','جارٍ الحفظ…'):!dirtyPlans.length&&batchResult==='success'?t('✓ Enregistré','✓ تم الحفظ'):batchResult==='warning'?t('Vérifier les modifications','راجع التعديلات'):t('Enregistrer les brouillons','حفظ المسودات')} {dirtyPlans.length>0&&`(${dirtyPlans.length})`}</button>
        <button type="button" onClick={() => { if (window.confirm(t('Annuler tous les brouillons ?', 'إلغاء كل المسودات؟'))) {setBatchResult('idle');setTeoSaveResults({});setPlans(prev => prev.map(p => original[p.id] ?? p))} }} className="rounded-xl border px-3 py-2 text-sm">{t('Tout annuler','إلغاء الكل')}</button>
        <p className="w-full text-xs text-slate-500">{t('Les modifications de prix affectent le catalogue après confirmation. Le lot peut réussir partiellement.','تؤثر تغييرات السعر في الكتالوج بعد التأكيد. قد ينجح الحفظ الجماعي جزئيًا.')}</p>
      </div>}
    </section>
    <section className="space-y-2">
      {loading ? <div className="rounded-2xl border bg-white p-10 text-center text-sm text-slate-500">Chargement des plans...</div> : filtered.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">Aucun plan trouvé.</div> : visiblePlans.map(p => {
        const service = p.digital_service_groups?.digital_services
        const isExpanded = expandedId === p.id
        const dirty = changed(p)
        const teoRowStatus=savingId===p.id||(savingId==='all'&&dirty)?'saving':!dirty&&teoSaveResults[p.id]==='success'?'success':dirty&&teoSaveResults[p.id]==='error'?'error':'idle'
        return <article key={p.id} className={`overflow-hidden rounded-2xl border bg-white shadow-sm ${dirty ? 'border-amber-300' : 'border-slate-200'}`}>
          <div className="flex flex-wrap items-center gap-3 p-3 sm:p-4">
            <input type="checkbox" aria-label={t(`Sélectionner ${p.label}`, `تحديد ${p.label}`)} checked={selected.includes(p.id)} onChange={() => toggleSelected(p.id)}/>
            <div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-blue-600">{service?.name ?? 'Service'} · {p.digital_service_groups?.name ?? 'Groupe'}</p>
              <h2 className="mt-1 truncate text-sm font-black text-slate-950 sm:text-base">{p.label}</h2></div>
            <div className="text-right"><p className="text-base font-black text-slate-950" dir="ltr">{p.currency === 'MRU' ? amount(Number(p.price)) : `${p.price} ${p.currency}`}</p>{dirty && <p className="text-xs text-amber-600" dir="ltr">{original[p.id].price} → {p.price} {p.currency}</p>}<p className="mt-1 text-xs text-slate-500">{p.popular ? '★ Populaire · ' : ''}{availabilityLabels[p.availability]}</p></div>
            <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${p.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{p.active ? 'Actif' : 'Désactivé'}</span>
            {dirty && <span className="text-xs font-bold text-amber-700">Non enregistré</span>}
            <button type="button" onClick={() => setExpandedId(isExpanded ? null : p.id)} aria-expanded={isExpanded} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50">{isExpanded ? 'Fermer' : 'Modifier'}</button>
          </div>
          {isExpanded && <div className="border-t border-slate-100 bg-slate-50/70 p-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="text-xs font-bold text-slate-600">Nom du plan<input className={field} value={p.label} onChange={e => update(p.id, { label: e.target.value })}/></label>
              <label className="text-xs font-bold text-slate-600">Prix (MRU)<input className={field} type="number" min="0.01" step="0.01" value={p.price} onChange={e => update(p.id, { price: Number(e.target.value) })}/></label>
              <label className="text-xs font-bold text-slate-600">Disponibilité<select className={field} value={p.availability} onChange={e => update(p.id, { availability: e.target.value as Availability })}><option value="available">Disponible</option><option value="out_of_stock">Rupture</option><option value="coming_soon">Bientôt</option></select></label>
              <label className="text-xs font-bold text-slate-600">Ordre d’affichage<input className={field} type="number" step="1" value={p.sort_order} onChange={e => update(p.id, { sort_order: Number(e.target.value) })}/></label>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" checked={p.active} onChange={e => update(p.id, { active: e.target.checked })}/>Plan actif</label>
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" checked={p.popular} onChange={e => update(p.id, { popular: e.target.checked })}/>Mettre en avant</label>
              <span className="text-xs text-slate-400" dir="ltr">{p.plan_key}</span>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
              {service?.slug ? <Link to={`/admin/services/${service.slug}`} className="text-sm font-bold text-blue-600 hover:underline">Gérer le service →</Link> : <span/>}
              <div className="flex gap-2"><button type="button" onClick={() => { const before = original[p.id]; if (before) update(p.id, before) }} disabled={!dirty} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 disabled:opacity-40">Annuler</button>
                <button type="button" onClick={() => void saveMany([p])} disabled={!dirty || busy || loadFailed} aria-busy={teoRowStatus==='saving'} className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-40" style={teoRowStatus==='idle'?undefined:{backgroundColor:teoRowStatus==='success'?'#15803d':teoRowStatus==='saving'?'#64748b':'#b45309',opacity:1}}>{teoRowStatus==='saving'?t('Enregistrement…','جارٍ الحفظ…'):teoRowStatus==='success'?t('✓ Enregistré','✓ تم الحفظ'):teoRowStatus==='error'?t('Non confirmé','لم يتأكد الحفظ'):t('Enregistrer','حفظ')}</button></div>
            </div>
          </div>}
        </article>
      })}
      {filtered.length > limit && <button type="button" onClick={() => setLimit(n => n + 20)} className="w-full rounded-xl border py-3 text-sm font-bold">{t('Afficher plus','عرض المزيد')} ({visiblePlans.length}/{filtered.length})</button>}
    </section>
    </fieldset>
  </div>
}
