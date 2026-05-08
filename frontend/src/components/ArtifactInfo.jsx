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
    <div className="bg-white rounded-2xl shadow-md overflow-hidden">
      {artifact.image_url && (
        <img
          src={artifact.image_url}
          alt={artifact.name}
          className="w-full h-56 object-cover"
          onError={(e) => { e.target.style.display = 'none' }}
        />
      )}
      <div className="p-6">
        <h1 className="text-2xl font-serif font-bold text-heritage-800 mb-1">
          {artifact.name}
        </h1>
        {artifact.location && (
         <p className="text-sm text-heritage-500 mb-3 flex items-center gap-1.5">
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className="w-3.5 h-3.5"
  >
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
  <span>{artifact.location}</span>
</p>
        )}
        {description && (
          <p className="text-gray-700 mb-4 leading-relaxed">{description}</p>
        )}
        {culturalInfo && (
          <details className="group">
            <summary className="cursor-pointer text-heritage-700 font-semibold text-sm select-none">
              {ti.culturalInfo}
            </summary>
            <p className="mt-2 text-gray-600 text-sm leading-relaxed">
              {culturalInfo}
            </p>
          </details>
        )}
      </div>
    </div>
  )
}
