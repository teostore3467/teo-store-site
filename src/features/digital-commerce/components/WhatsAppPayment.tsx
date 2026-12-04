import { useEffect, useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { supabase } from '../../../lib/supabase'

// Read the existing admin-managed WhatsApp contact; never use a payment account number.
export default function WhatsAppPayment({ ar, message, enabled = true, onOpen }: { ar: boolean; message: string; enabled?: boolean; onOpen?: () => void }) {
  const [number, setNumber] = useState('')
  const [loading, setLoading] = useState(true)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let live = true
    setLoading(true); setNumber('')
    void supabase.from('app_settings').select('setting_value').eq('setting_key', 'support_whatsapp').maybeSingle().then(({data,error}) => {
      if (!live) return
      const v = data?.setting_value as { active?: boolean; number?: string } | undefined
      const digits = typeof v?.number === 'string' ? v.number.replace(/[^0-9]/g, '') : ''
      const normalized = digits.length === 8 ? '222' + digits : digits.replace(/^00/, '')
      setNumber(!error && v?.active === true && /^222[0-9]{8}$/.test(normalized) ? normalized : '')
      setLoading(false)
    }, () => { if (live) setLoading(false) })
    return () => { live = false }
  }, [attempt])
  const t = (a: string, f: string) => ar ? a : f
  return <div className="mt-4 space-y-3 rounded-2xl border border-emerald-300/50 bg-emerald-50 p-4 text-emerald-800">
    <p className="text-sm font-bold">{t('الدفع بالتنسيق عبر واتساب','Paiement via WhatsApp')}</p>
    <p className="text-xs leading-6">{t('اطلب وسيلة الدفع والرقم عبر واتساب، ثم حوّل المبلغ المتفق عليه. عد إلى المتجر وأرسل إثبات الدفع. لا تدفع قبل تأكيد التفاصيل.','Demandez le moyen et les coordonnées de paiement sur WhatsApp, effectuez le transfert convenu, puis revenez envoyer le justificatif. Ne payez pas avant confirmation.')}</p>
    {loading ? <p className="text-xs">{t('جارٍ تحميل جهة التواصل…','Chargement du contact…')}</p> : number && enabled ? <a href={`https://wa.me/${number}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" onClick={onOpen} className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#128c50] px-4 text-center text-sm font-bold text-white hover:bg-[#087443]"><MessageCircle size={19}/>{t('إكمال الدفع عبر واتساب','Payer via WhatsApp')}</a> : number ? <p className="text-xs">{t('انتظر تأكيد السعر وأكمل بياناتك أولًا.','Confirmez le prix et complétez vos coordonnées.')}</p> : <div role="alert" className="text-xs"><p>{t('واتساب غير متاح حاليًا. لا تحول أي مبلغ.','WhatsApp indisponible. Ne faites aucun transfert.')}</p><button type="button" className="mt-2 font-bold underline" onClick={() => setAttempt(v => v+1)}>{t('إعادة المحاولة','Réessayer')}</button></div>}
  </div>
}
