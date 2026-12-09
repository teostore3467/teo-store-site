import { useEffect, useRef, useState } from 'react'
import { supabase } from '../../../lib/supabase'

type AuditRow = { id: number | string; occurred_at: string; actor_id: string | null; resource: string; operation: string; row_ref: string | null; changed_fields: string[]; before_safe: Record<string, unknown>; after_safe: Record<string, unknown> }
type Status = 'idle' | 'loading' | 'ready' | 'unavailable' | 'error'
const names: Record<string, [string, string]> = {
  admin_users: ['صلاحيات الإدارة', 'Administrateurs'], app_settings: ['الإعدادات', 'Paramètres'], payment_methods: ['الدفع', 'Paiements'], digital_services: ['الخدمات', 'Services'], digital_service_groups: ['المجموعات', 'Groupes'], digital_service_plans: ['الباقات', 'Forfaits'], teo_plan_costs: ['تكاليف الباقات', 'Coûts'], teo_coupons: ['الكوبونات', 'Coupons'], teo_marketing_settings: ['التسويق', 'Marketing'], teo_campaign_settings: ['إعدادات الحملات', 'Paramètres campagnes'], teo_flash_sale_plans: ['العروض', 'Offres flash'], esim_country_settings: ['دول eSIM', 'Pays eSIM'], esim_plan_settings: ['باقات eSIM', 'Forfaits eSIM'], digital_stock_items: ['المخزون', 'Stock'], digital_orders: ['الطلبات', 'Commandes'], teo_order_refunds: ['الاسترجاع', 'Remboursements'], teo_esim_settings: ['إعدادات eSIM', 'Paramètres eSIM'], teo_campaigns: ['الحملات', 'Campagnes'],
}
export default function TeoAdminAudit({ ar }: { ar: boolean }) {
  const t = (a: string, f: string) => ar ? a : f
  const [rows, setRows] = useState<AuditRow[]>([])
  const [status, setStatus] = useState<Status>('idle')
  const [resource, setResource] = useState('')
  const generation = useRef(0)
  useEffect(() => () => { ++generation.current }, [])
  async function load(filter = resource) {
    const current = ++generation.current
    setStatus('loading'); setRows([])
    try {
      let query = supabase.from('teo_admin_audit_v1').select('id,occurred_at,actor_id,resource,operation,row_ref,changed_fields,before_safe,after_safe').order('id', { ascending: false }).limit(50)
      if (filter) query = query.eq('resource', filter)
      const { data, error } = await query
      if (generation.current !== current) return
      if (error) { setStatus(['42P01', 'PGRST205', 'PGRST204'].includes(error.code) ? 'unavailable' : 'error'); return }
      setRows((data ?? []) as AuditRow[]); setStatus('ready')
    } catch { if (generation.current === current) setStatus('error') }
  }
  const operation = (v: string) => v === 'INSERT' ? t('إنشاء', 'Création') : v === 'UPDATE' ? t('تعديل', 'Modification') : v === 'DELETE' ? t('حذف', 'Suppression') : v
  const values = (v: Record<string, unknown>) => Object.entries(v ?? {}).map(([k, value]) => `${k}: ${String(value)}`).join(' · ') || '—'
  return <section dir={ar ? 'rtl' : 'ltr'} className="space-y-4 rounded-2xl border p-4 sm:p-6" style={{ background: 'var(--color-surface)', color: 'var(--color-text)', borderColor: 'var(--color-border)' }}>
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">TEO AUDIT LOGS</h2><p className="text-xs opacity-70">{t('سجل تغييرات الإدارة من قاعدة البيانات — آخر 50 عملية', 'Historique des modifications en base — 50 dernières opérations')}</p></div><button type="button" disabled={status === 'loading'} onClick={() => void load()} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">{t('تحميل / تحديث', 'Charger / Actualiser')}</button></div>
    <label className="block text-sm">{t('القسم', 'Section')} <select value={resource} onChange={e => { const value = e.target.value; setResource(value); if (status !== 'idle') void load(value) }} className="ms-2 max-w-full rounded-lg border bg-transparent p-2" style={{ background: 'var(--color-surface)' }}><option value="">{t('الكل', 'Tous')}</option>{Object.entries(names).map(([key, label]) => <option key={key} value={key}>{label[ar ? 0 : 1]}</option>)}</select></label>
    {status === 'idle' && <p className="text-sm opacity-70">{t('اضغط تحميل لقراءة السجل. يتطلب تفعيل ترحيل SQL أولاً.', 'Chargez le journal après installation de la migration SQL.')}</p>}
    {status === 'loading' && <p role="status">{t('جارٍ التحميل…', 'Chargement…')}</p>}
    {status === 'unavailable' && <p role="status" className="text-sm text-amber-600">{t('السجل غير متاح في قاعدة البيانات الحالية.', 'Journal indisponible dans la base actuelle.')}</p>}
    {status === 'error' && <p role="alert" className="text-sm text-red-500">{t('تعذر قراءة السجل أو التحقق من الصلاحية.', 'Lecture du journal ou vérification des droits impossible.')}</p>}
    {status === 'ready' && (rows.length === 0 ? <p>{t('لا توجد عمليات مسجلة لهذا القسم.', 'Aucune opération enregistrée pour cette section.')}</p> : <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-start text-xs"><thead><tr className="border-b">{[t('الوقت UTC', 'Date UTC'),t('القسم / العملية', 'Section / action'),t('المنفذ', 'Acteur'),t('المرجع', 'Référence'),t('الحقول', 'Champs'),t('قبل / بعد', 'Avant / après')].map(v => <th key={v} className="p-2 text-start">{v}</th>)}</tr></thead><tbody>{rows.map(row => <tr key={String(row.id)} className="border-b align-top"><td className="p-2 whitespace-nowrap" dir="ltr">{new Date(row.occurred_at).toISOString().slice(0, 19).replace('T', ' ')}</td><td className="p-2">{names[row.resource]?.[ar ? 0 : 1] ?? row.resource} · {operation(row.operation)}</td><td className="p-2 break-all" dir="ltr">{row.actor_id ?? '—'}</td><td className="p-2 break-all" dir="ltr">{row.row_ref ?? '—'}</td><td className="p-2 break-words" dir="ltr">{(row.changed_fields ?? []).join(', ')}</td><td className="p-2" dir="ltr"><div>{values(row.before_safe)}</div><div className="mt-1 text-blue-500">{values(row.after_safe)}</div></td></tr>)}</tbody></table></div>)}
    <p className="text-xs opacity-65">{t('لا تُحفظ كلمات المرور أو بيانات التفعيل أو إثباتات الدفع في هذا السجل. القيم قبل وبعد محصورة في حقول محددة.', 'Aucun mot de passe, code de livraison ou justificatif de paiement n’est stocké dans ce journal. Les valeurs avant/après sont limitées aux champs autorisés.')}</p>
  </section>
}
