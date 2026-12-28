import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import Container from '../../../components/layout/Container'
import { useLanguage } from '../../../i18n/LanguageContext'
import { DigitalPlanCard, flattenDigitalPlans } from './TeoPlanCover'
import type { PublicServiceCatalogItem } from '../data/supabaseServiceCatalog'
import { fetchPublicServiceCatalog } from '../data/supabaseServiceCatalog'

type LocalizedText = { fr: string; ar: string }
type SectionDefinition = {
  id: string
  category: string
  eyebrow: LocalizedText
  title: LocalizedText
  description: LocalizedText
}

const sectionDefinitions: SectionDefinition[] = [
  { id: 'intelligence-artificielle', category: 'IA & Productivité', eyebrow: { fr: 'IA & PRODUCTIVITÉ', ar: 'الذكاء الاصطناعي والإنتاجية' }, title: { fr: 'Intelligence artificielle', ar: 'الذكاء الاصطناعي' }, description: { fr: 'Outils IA premium pour travailler, créer et gagner du temps.', ar: 'أدوات ذكاء اصطناعي مميزة للعمل والإبداع وتوفير الوقت.' } },
  { id: 'gaming-recharge', category: 'Gaming', eyebrow: { fr: 'GAMING', ar: 'الألعاب' }, title: { fr: 'Gaming & Recharge', ar: 'الألعاب والشحن' }, description: { fr: 'Recharges rapides pour vos jeux et comptes préférés.', ar: 'شحن سريع لألعابك وحساباتك المفضلة.' } },
  { id: 'gaming-codes', category: 'Jeux & Codes', eyebrow: { fr: 'JEUX & CODES', ar: 'الألعاب والأكواد' }, title: { fr: 'Jeux & Codes', ar: 'الألعاب والأكواد' }, description: { fr: 'Cartes et codes numériques pour gaming.', ar: 'بطاقات وأكواد رقمية للألعاب.' } },
  { id: 'streaming', category: 'Streaming', eyebrow: { fr: 'DIVERTISSEMENT', ar: 'الترفيه' }, title: { fr: 'Streaming', ar: 'البث والترفيه' }, description: { fr: 'Films, séries, musique et divertissement premium.', ar: 'أفلام ومسلسلات وموسيقى وترفيه مميز.' } },
  { id: 'design', category: 'Design & Création', eyebrow: { fr: 'CRÉATION', ar: 'التصميم والإبداع' }, title: { fr: 'Design & Création', ar: 'التصميم والإبداع' }, description: { fr: 'Outils premium pour vos créations, vidéos et contenus.', ar: 'أدوات مميزة للتصميم والفيديو وصناعة المحتوى.' } },
  { id: 'logiciels-securite', category: 'Logiciels & Sécurité', eyebrow: { fr: 'LOGICIELS', ar: 'البرامج' }, title: { fr: 'Logiciels & Sécurité', ar: 'البرامج والأمان' }, description: { fr: 'Licences, outils professionnels et protection numérique.', ar: 'تراخيص وأدوات احترافية وحماية رقمية.' } },
  { id: 'gift-cards', category: 'Gift Cards', eyebrow: { fr: 'CARTES NUMÉRIQUES', ar: 'البطاقات الرقمية' }, title: { fr: 'Gift Cards', ar: 'بطاقات الهدايا' }, description: { fr: 'Cartes numériques pour vos plateformes et boutiques préférées.', ar: 'بطاقات رقمية لمنصاتك ومتاجرك المفضلة.' } },
  { id: 'social-premium', category: 'Social & Premium', eyebrow: { fr: 'SOCIAL', ar: 'التواصل' }, title: { fr: 'Social & Premium', ar: 'التواصل والخدمات المميزة' }, description: { fr: 'Abonnements premium pour vos réseaux et communautés.', ar: 'اشتراكات مميزة لشبكات التواصل والمجتمعات.' } },
]

function ProductRail({ services }: { services: PublicServiceCatalogItem[] }) {
  const { language } = useLanguage()
  const railRef = useRef<HTMLDivElement>(null)
  const isArabic = language === 'ar'
  const [canScrollBack, setCanScrollBack] = useState(false)
  const [canScrollForward, setCanScrollForward] = useState(false)

  const updateArrows = () => {
    const rail = railRef.current
    if (!rail) return
    setCanScrollBack(rail.scrollLeft > 3)
    setCanScrollForward(rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 3)
  }

  useEffect(() => {
    const rail = railRef.current
    if (!rail) return
    const frame = requestAnimationFrame(updateArrows)
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateArrows) : null
    observer?.observe(rail)
    window.addEventListener('resize', updateArrows)
    return () => {
      cancelAnimationFrame(frame)
      observer?.disconnect()
      window.removeEventListener('resize', updateArrows)
    }
  }, [services.length])

  const scrollCards = (direction: -1 | 1) => {
    const rail = railRef.current
    if (!rail) return
    const card = rail.querySelector<HTMLElement>('[data-product-card="true"]')
    const gap = parseFloat(getComputedStyle(rail).gap) || 12
    rail.scrollBy({ left: direction * ((card?.offsetWidth || 200) + gap) * 2, behavior: 'smooth' })
  }

  return (
    <div className="relative min-w-0 max-w-full overflow-hidden">
      <div className="mb-3 flex items-center justify-end gap-2">
        <span className="me-auto text-[11px] font-medium text-slate-500">{isArabic ? 'اسحب لاستكشاف المنتجات' : 'Glissez pour explorer les produits'}</span>
        <button type="button" onClick={() => scrollCards(-1)} disabled={!canScrollBack} aria-label={isArabic ? 'المنتجات السابقة' : 'Produits précédents'} className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-30"><ChevronLeft size={18}/></button>
        <button type="button" onClick={() => scrollCards(1)} disabled={!canScrollForward} aria-label={isArabic ? 'المنتجات التالية' : 'Produits suivants'} className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-30"><ChevronRight size={18}/></button>
      </div>
      <div
        ref={railRef}
        dir="ltr"
        onScroll={updateArrows}
        className="flex w-full max-w-full snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-3 touch-pan-x [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent] sm:gap-4"
      >
      {flattenDigitalPlans(services).map(item=><div key={item.plan.databaseId??`${item.service.slug}:${item.group.id}:${item.plan.id}`} data-product-card="true" className="w-[min(43vw,190px)] shrink-0 snap-start sm:w-[190px] lg:w-[205px] xl:w-[210px]"><DigitalPlanCard item={item} className="h-full"/></div>)}
      </div>
    </div>
  )
}

function DigitalProductsSection() {
  const { language } = useLanguage()
  const [catalogServices, setCatalogServices] = useState<PublicServiceCatalogItem[]>([])
  const isArabic = language === 'ar'

  useEffect(() => {
    let mounted = true
    const load = async () => {
      try {const catalog=await fetchPublicServiceCatalog();if(mounted)setCatalogServices(catalog)} catch(error){console.error('Unable to load digital catalog:',error)}
    }
    void load()
    return () => { mounted = false }
  }, [])

  const sections = useMemo(() => {
    const knownCategories = new Set(sectionDefinitions.map((section) => section.category))
    const categories = Array.from(new Set(catalogServices.map((service) => service.category)))
    const extraSections: SectionDefinition[] = categories
      .filter((category) => !knownCategories.has(category))
      .map((category, index) => ({
        id: `category-${index}`,
        category,
        eyebrow: { fr: 'SERVICES NUMÉRIQUES', ar: 'الخدمات الرقمية' },
        title: { fr: category, ar: category },
        description: { fr: 'Découvrez nos services numériques.', ar: 'اكتشف خدماتنا الرقمية.' },
      }))
    return [...sectionDefinitions, ...extraSections]
      .map((section) => ({
        ...section,
        services: catalogServices.filter((service) => service.category === section.category),
      }))
      .filter((section) => section.services.length > 0)
  }, [catalogServices])


  return (
    <section className="bg-white py-10 sm:py-16 lg:py-20">
      <Container>
        <div className="mx-auto max-w-[1440px]">
          <div className="space-y-12 sm:space-y-16 lg:space-y-20">
            {sections.map((section) => (
              <section key={section.id} id={section.id} className="scroll-mt-28 overflow-hidden">
                <div className="flex items-end justify-between gap-5">
                  <div className="max-w-2xl">
                    <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-600">{section.eyebrow[language]}</p>
                    <h2 className="mt-1.5 text-[22px] font-black tracking-[-0.03em] text-slate-950 sm:text-3xl lg:text-[32px]">{section.title[language]}</h2>
                    <p className="mt-1 max-w-xl text-sm leading-6 text-slate-500">{section.description[language]}</p>
                  </div>
                  <span className="hidden shrink-0 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-black uppercase tracking-wide text-slate-500 lg:block">{section.services.length} {isArabic ? 'خدمات' : 'services'}</span>
                </div>
                <ProductRail services={section.services} />
              </section>
            ))}
          </div>
        </div>
      </Container>
    </section>
  )
}

export default DigitalProductsSection
