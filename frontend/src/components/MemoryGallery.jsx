import React, { useState } from 'react'
import { useLanguage } from '../LanguageContext'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001'

function MediaItem({ memory, tg }) {
  const src = memory.file_url.startsWith('http')
    ? memory.file_url
    : `${API_BASE}${memory.file_url}`

  return (
    <div className="rounded-xl overflow-hidden shadow-md bg-white">
      {memory.file_type === 'video' ? (
        <video src={src} controls className="w-full h-48 object-cover" />
      ) : (
        <img
          src={src}
          alt={memory.caption || tg.memoryAlt}
          className="w-full h-48 object-cover"
          onError={(e) => { e.target.src = `https://placehold.co/400x300?text=${encodeURIComponent(tg.memoryAlt)}` }}
        />
      )}
      {memory.caption && (
        <p className="px-3 py-2 text-sm text-gray-600 italic">{memory.caption}</p>
      )}
      <p className="px-3 pb-2 text-xs text-gray-400">
        {new Date(memory.uploaded_at).toLocaleString(tg.locale)}
      </p>
    </div>
  )
}

export default function MemoryGallery({ memories }) {
  const { t } = useLanguage()
  const tg = t.gallery
  const [filter, setFilter] = useState('all')

  const filtered = memories.filter((m) => {
    if (filter === 'image') return m.file_type === 'image'
    if (filter === 'video') return m.file_type === 'video'
    return true
  })

  if (memories.length === 0) {
    return (
      <div className="text-center py-10 text-gray-400">
        <p className="text-4xl mb-2">🖼️</p>
        <p>{tg.noMemories}</p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex gap-2 mb-4">
        {['all', 'image', 'video'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
              filter === f
                ? 'bg-heritage-600 text-white'
                : 'bg-heritage-100 text-heritage-700 hover:bg-heritage-200'
            }`}
          >
            {f === 'all' ? tg.all : f === 'image' ? tg.image : tg.video}
          </button>
        ))}
        <span className="ml-auto text-sm text-gray-400 self-center">{tg.count(filtered.length)}</span>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {filtered.map((m) => (
          <MediaItem key={m.id} memory={m} tg={tg} />
        ))}
      </div>
    </div>
  )
}
