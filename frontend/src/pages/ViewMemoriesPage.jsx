import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getMemories } from '../services/api'
import ArtifactInfo from '../components/ArtifactInfo'
import MemoryGallery from '../components/MemoryGallery'
import { useLanguage } from '../LanguageContext'

export default function ViewMemoriesPage() {
  const { tokenId } = useParams()
  const navigate = useNavigate()
  const { t } = useLanguage()
  const tm = t.memories
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    getMemories(tokenId)
      .then(setData)
      .catch((err) => {
        setError(err.response?.data?.error || tm.loadError)
      })
  }, [tokenId]) // eslint-disable-line react-hooks/exhaustive-deps

  if (error) {
    return (
      <div className="max-w-lg mx-auto mt-16 px-4 text-center">
        <p className="text-4xl mb-4">⚠️</p>
        <p className="text-red-600 font-semibold">{error}</p>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-heritage-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-heritage-600 font-medium">{tm.loading}</p>
        </div>
      </div>
    )
  }

  const { artifact, memories, ownership } = data

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate(`/artifact/${tokenId}`)}
        className="text-heritage-600 text-sm font-medium mb-6 flex items-center gap-1 hover:text-heritage-800"
      >
        {tm.back}
      </button>

      <div className="text-center mb-8">
        <p className="text-xs text-heritage-500 uppercase tracking-widest font-semibold">
          {tm.pageLabel}
        </p>
        <div className="mt-2 h-0.5 w-20 bg-heritage-300 mx-auto rounded-full" />
      </div>

      <ArtifactInfo artifact={artifact} />

      {ownership && (
        <div className="mt-4 flex items-center gap-3 bg-white border border-heritage-100 rounded-xl px-4 py-3 shadow-sm">
          <div className="w-10 h-10 rounded-full bg-heritage-100 flex items-center justify-center text-xl">
            🧑
          </div>
          <div>
            <p className="font-semibold text-heritage-800 text-sm">{ownership.user_name}</p>
            {ownership.nft_token_id && (
              <p className="text-xs text-heritage-500 font-mono">{ownership.nft_token_id}</p>
            )}
          </div>
          <div className="ml-auto text-right">
            <p className="text-xs text-gray-400">
              {new Date(ownership.owned_at).toLocaleDateString(tm.locale)}
            </p>
          </div>
        </div>
      )}

      <div className="mt-8">
        <h2 className="text-xl font-serif font-bold text-heritage-800 mb-4">
          {tm.memoriesTitle(memories.length)}
        </h2>
        <MemoryGallery memories={memories} />
      </div>
    </div>
  )
}
