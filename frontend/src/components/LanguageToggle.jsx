import React, { useState, useRef, useEffect } from 'react'
import { useLanguage } from '../LanguageContext'

const LANGUAGES = [
  { code: 'vi', flag: '🇻🇳', label: 'Tiếng Việt' },
  { code: 'en', flag: '🇬🇧', label: 'English' },
]

export default function LanguageToggle() {
  const { lang, setLang } = useLanguage()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const current = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0]

  return (
    <div ref={ref} className="fixed top-4 right-4 z-50">
      {/* Settings button */}
      <button
        onClick={() => setOpen((prev) => !prev)}
        title={lang === 'vi' ? 'Cài đặt' : 'Settings'}
        aria-haspopup="true"
        aria-expanded={open}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-heritage-200 rounded-full shadow-md text-sm font-semibold text-heritage-700 hover:bg-heritage-50 transition-all select-none"
      >
        <span>⚙️</span>
        <span>{current.flag} {current.label}</span>
        <svg
          className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown menu */}
      {open && (
        <div role="menu" className="absolute right-0 mt-2 w-48 bg-white border border-heritage-200 rounded-xl shadow-lg overflow-hidden">
          <p className="px-3 py-2 text-xs font-semibold text-heritage-400 uppercase tracking-wider border-b border-heritage-100">
            {lang === 'vi' ? 'Ngôn ngữ' : 'Language'}
          </p>
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              role="menuitem"
              aria-label={l.code === 'vi' ? 'Chọn Tiếng Việt' : 'Select English'}
              onClick={() => { setLang(l.code); setOpen(false) }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium transition-colors hover:bg-heritage-50 ${
                lang === l.code
                  ? 'text-heritage-700 bg-heritage-50'
                  : 'text-gray-600'
              }`}
            >
              <span className="text-base">{l.flag}</span>
              <span className="flex-1 text-left">{l.label}</span>
              {lang === l.code && (
                <svg className="w-4 h-4 text-heritage-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
