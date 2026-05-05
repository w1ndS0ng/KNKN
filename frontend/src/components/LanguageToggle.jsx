import React from 'react'
import { useLanguage } from '../LanguageContext'

export default function LanguageToggle() {
  const { lang, setLang } = useLanguage()

  return (
    <button
      onClick={() => setLang(lang === 'vi' ? 'en' : 'vi')}
      title={lang === 'vi' ? 'Switch to English' : 'Chuyển sang Tiếng Việt'}
      className="fixed top-4 right-4 z-50 flex items-center gap-1.5 px-3 py-1.5 bg-white border border-heritage-200 rounded-full shadow-md text-sm font-semibold text-heritage-700 hover:bg-heritage-50 transition-all"
    >
      {lang === 'vi' ? '🇬🇧 EN' : '🇻🇳 VI'}
    </button>
  )
}
