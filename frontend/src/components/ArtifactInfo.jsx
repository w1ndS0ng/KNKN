import React from 'react'
import { useLanguage } from '../LanguageContext'

export default function ArtifactInfo({ artifact }) {
  const { lang, t } = useLanguage()
  const ti = t.artifactInfo

  if (!artifact) return null

  const description = lang === 'en'
    ? (artifact.description_en || artifact.description)
    : artifact.description
  const culturalInfo = lang === 'en'
    ? (artifact.cultural_info_en || artifact.cultural_info)
    : artifact.cultural_info

  return (
    <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-heritage-50 group">
  {/* Khu vực hình ảnh với Overlay mờ */}
  {artifact.image_url && (
    <div className="relative h-64 sm:h-80 overflow-hidden">
      <img
        src={artifact.image_url}
        alt={artifact.name}
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        onError={(e) => { e.target.parentElement.style.display = 'none' }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
    </div>
  )}

  <div className="p-8">
    {/* Tiêu đề và Vị trí */}
    <header className="mb-6">
      <h1 className="text-3xl font-serif font-bold text-heritage-900 mb-2 leading-tight">
        {artifact.name}
      </h1>
      
      {artifact.location && (
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-heritage-50 text-heritage-600 rounded-full border border-heritage-100">
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2.5" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            className="w-3.5 h-3.5"
          >
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <span className="text-xs font-bold uppercase tracking-wider">{artifact.location}</span>
        </div>
      )}
    </header>

    {/* Mô tả chính */}
    {description && (
      <div className="relative mb-8">
       
        <p className="text-gray-700 leading-relaxed italic text-lg font-serif">
          {description}
        </p>
      </div>
    )}

    {/* Thông tin văn hóa (Accordion tinh tế) */}
    {culturalInfo && (
      <details className="group border-t border-heritage-100 pt-4">
        <summary className="flex items-center justify-between cursor-pointer list-none">
          <span className="text-heritage-800 font-bold text-sm uppercase tracking-widest flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 text-heritage-400">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
            {ti.culturalInfo}
          </span>
          <span className="text-heritage-400 transition-transform duration-300 group-open:rotate-180">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4">
              <path d="m6 9 6 6 6-6"/>
            </svg>
          </span>
        </summary>
        <div className="mt-4 bg-heritage-50/50 p-4 rounded-2xl border border-heritage-100">
          <p className="text-gray-600 text-sm leading-relaxed">
            {culturalInfo}
          </p>
        </div>
      </details>
    )}
  </div>
</div>
  )
}
