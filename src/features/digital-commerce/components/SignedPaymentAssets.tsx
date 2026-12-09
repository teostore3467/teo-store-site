import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'

export function useSignedPaymentAssets(
  paths: Array<string | null | undefined>
) {
  const key = JSON.stringify(
    [...new Set(paths.filter((p): p is string => !!p))].sort()
  )

  const [urls, setUrls] = useState<Record<string, string>>({})

  useEffect(() => {
    let live = true
    let request = 0
    const items = JSON.parse(key) as string[]

    async function load() {
      const id = ++request
      const entries = await Promise.all(
        items.map(async path => {
          try {
            const { data, error } = await supabase.storage
              .from('payment-methods')
              .createSignedUrl(path, 600)

            return [path, error ? '' : data?.signedUrl || ''] as const
          } catch {
            return [path, ''] as const
          }
        })
      )

      if (live && id === request) {
        setUrls(Object.fromEntries(entries))
      }
    }

    setUrls({})
    void load()

    const refresh = () => { void load() }
    const timer = window.setInterval(refresh, 480000)
    window.addEventListener('focus', refresh)

    return () => {
      live = false
      window.clearInterval(timer)
      window.removeEventListener('focus', refresh)
    }
  }, [key])

  return urls
}

export function SignedPaymentQr({
  path,
  className,
}: {
  path: string
  className?: string
}) {
  const urls = useSignedPaymentAssets([path])
  const url = urls[path]

  if (!url) return null

  return <img src={url} alt="QR" className={className} />
}