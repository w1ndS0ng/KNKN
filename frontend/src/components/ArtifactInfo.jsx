import React from 'react'
import { useLanguage } from '../LanguageContext'

export default function ArtifactInfo({ artifact }) {
  const { t } = useLanguage()
  const ti = t.artifactInfo

  if (!artifact) return null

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
          <p className="text-sm text-heritage-500 mb-3 flex items-center gap-1">
            <span>📍</span> {artifact.location}
          </p>
        )}
        {artifact.description && (
          <p className="text-gray-700 mb-4 leading-relaxed">{artifact.description}</p>
        )}
        {artifact.cultural_info && (
          <details className="group">
            <summary className="cursor-pointer text-heritage-700 font-semibold text-sm select-none">
              {ti.culturalInfo}
            </summary>
            <p className="mt-2 text-gray-600 text-sm leading-relaxed">
              {artifact.cultural_info}
            </p>
          </details>
        )}
      </div>
    </div>
  )
}
