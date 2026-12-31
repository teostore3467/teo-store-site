import { Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLanguage } from '../../../i18n/LanguageContext'
import { readTheme, toggleTheme } from '../../../components/layout/ThemeSwitch'
import './AdminPreferencesV22.css'

export default function AdminPreferencesV22(){
 const {language,toggleLanguage}=useLanguage()
 const ar=language==='ar'
 const [dark,setDark]=useState(()=>readTheme())
 useEffect(()=>{
  const sync=()=>setDark(readTheme())
  const observer=new MutationObserver(sync)
  observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-teo-theme']})
  window.addEventListener('teo-theme-change',sync)
  sync()
  return ()=>{observer.disconnect();window.removeEventListener('teo-theme-change',sync)}
 },[])
 const Icon=dark?Sun:Moon
 return <div className="teo-admin-pref-v22" role="group" aria-label={ar?'اللغة والمظهر':'Langue et apparence'}>
   <button type="button" title={ar?'Français':'العربية'} aria-label={ar?'التبديل إلى الفرنسية':'Passer en arabe'} onClick={toggleLanguage}>{ar?'FR':'AR'}</button>
   <button type="button" title={dark?(ar?'الوضع النهاري':'Mode clair'):(ar?'الوضع الليلي':'Mode sombre')} aria-label={dark?(ar?'تفعيل الوضع النهاري':'Activer le mode clair'):(ar?'تفعيل الوضع الليلي':'Activer le mode sombre')} onClick={toggleTheme}><Icon size={19} aria-hidden="true"/></button>
 </div>
}
