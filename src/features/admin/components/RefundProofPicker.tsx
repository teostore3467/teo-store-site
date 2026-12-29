import { useEffect, useState } from 'react'

const accepted = ['image/png','image/jpeg','image/webp']
const limit = 5 * 1024 * 1024
export default function RefundProofPicker({ ar, busy, proof, onChange }: {
  ar: boolean; busy: boolean; proof: File | null; onChange: (file: File | null) => void
}) {
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  const t = (a:string,f:string) => ar ? a : f
  useEffect(() => {
    if (!proof) { setPreview(''); return }
    const url = URL.createObjectURL(proof)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [proof])
  function choose(file?: File) {
    if (!file) return
    setError('')
    const extension = file.name.split('.').pop()?.toLowerCase()
    const inferred = extension === 'png' ? 'image/png' : extension === 'jpg' || extension === 'jpeg' ? 'image/jpeg' : extension === 'webp' ? 'image/webp' : ''
    const type = file.type || inferred
    if (!accepted.includes(type) || file.size < 1 || file.size > limit) {
      onChange(null)
      setError(t('اختر لقطة شاشة PNG أو JPEG أو WebP لا تتجاوز 5 ميغابايت. إذا كانت HEIC، التقط لقطة شاشة جديدة.','Choisissez une capture PNG, JPEG ou WebP de 5 Mo maximum. Pour une image HEIC, faites une capture d’écran.'))
      return
    }
    onChange(file.type ? file : new File([file],file.name,{type,lastModified:file.lastModified}))
  }
  return <div className="space-y-2">
    <p className="text-sm font-bold">{t('إثبات تحويل الاسترداد','Justificatif du remboursement')}</p>
    <label className="relative flex min-h-[56px] cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl border-2 border-dashed border-blue-400 bg-blue-50 p-3 text-center font-bold text-blue-800 focus-within:ring-2 focus-within:ring-blue-500 dark:border-blue-500 dark:bg-slate-800 dark:text-blue-200">
      <span aria-hidden="true">↑</span><span>{proof?t('تغيير الصورة','Changer la capture'):t('اختيار صورة من الهاتف','Choisir une capture')}</span>
      <input type="file" accept="image/*" disabled={busy} aria-label={t('إرفاق إثبات الاسترداد','Joindre le justificatif du remboursement')} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" onChange={e=>{choose(e.currentTarget.files?.[0]);e.currentTarget.value=''}}/>
    </label>
    <p className="text-xs text-slate-500">PNG · JPEG · WebP · 5 Mo max.</p>
    {error && <p role="alert" className="text-sm font-semibold text-rose-600">{error}</p>}
    {proof && <div className="rounded-xl border border-slate-300 p-3">
      {preview && <img src={preview} alt={t('معاينة إثبات الاسترداد','Aperçu du justificatif')} className="mx-auto max-h-48 max-w-full rounded-lg object-contain" onError={()=>{onChange(null);setError(t('تعذرت قراءة الصورة. اختر لقطة شاشة أخرى.','Image illisible. Choisissez une autre capture.'))}}/>}
      <p role="status" className="mt-2 break-all text-sm font-semibold text-emerald-600">{t('الصورة جاهزة للإرفاق','Capture prête à joindre')} · {proof.name}</p>
      <button type="button" disabled={busy} onClick={()=>{onChange(null);setError('')}} className="mt-2 min-h-11 rounded-lg border px-3 text-sm font-bold">{t('إزالة الصورة','Retirer la capture')}</button>
    </div>}
  </div>
}
