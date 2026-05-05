import React, { useRef, useState } from 'react'
import { useLanguage } from '../LanguageContext'

/**
 * Returns a validated blob: URL or empty string.
 * Uses the URL constructor to parse and normalise the URL, then checks the
 * protocol so only browser-generated blob: URLs reach the DOM.
 */
function sanitizeBlobUrl(url) {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'blob:' ? parsed.href : ''
  } catch {
    return ''
  }
}

export default function MemoryUploader({ onFilesChange }) {
  const { t } = useLanguage()
  const tu = t.uploader
  const inputRef = useRef(null)
  const [previews, setPreviews] = useState([])
  // Keep track of object URLs that need revoking when they are replaced
  const prevUrlsRef = useRef([])

  function handleChange(e) {
    const files = Array.from(e.target.files)
    onFilesChange(files)

    // Reset the input value so selecting the same file again triggers onChange
    if (inputRef.current) inputRef.current.value = ''

    // Revoke the previous set of blob URLs before creating new ones
    prevUrlsRef.current.forEach((url) => { if (url) URL.revokeObjectURL(url) })

    const newPreviews = files.map((file) => {
      const objectUrl = URL.createObjectURL(file)
      return {
        name: file.name,
        url: sanitizeBlobUrl(objectUrl),
        isVideo: file.type.startsWith('video/'),
      }
    })
    prevUrlsRef.current = newPreviews.map((p) => p.url)
    setPreviews(newPreviews)
  }

  function removePreview(index) {
    const removed = previews[index]
    if (removed?.url) URL.revokeObjectURL(removed.url)
    const updated = previews.filter((_, i) => i !== index)
    prevUrlsRef.current = updated.map((p) => p.url)
    setPreviews(updated)
    // Reset input so user can re-select if needed
    if (updated.length === 0 && inputRef.current) {
      inputRef.current.value = ''
      onFilesChange([])
    }
  }

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {tu.selectLabel}
      </label>
      <div
        onClick={() => inputRef.current?.click()}
        className="border-2 border-dashed border-heritage-300 rounded-xl p-6 text-center cursor-pointer hover:border-heritage-500 transition-colors bg-heritage-50"
      >
        <p className="text-heritage-600 font-medium">{tu.clickToSelect}</p>
        <p className="text-xs text-gray-400 mt-1">{tu.fileTypes}</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*,video/*"
        multiple
        className="hidden"
        onChange={handleChange}
      />

      {previews.length > 0 && (
        <div className="mt-4 grid grid-cols-3 gap-3">
          {previews.map((p, i) => (
            <div key={i} className="relative rounded-lg overflow-hidden shadow-sm group">
              {p.isVideo ? (
                <video
                  src={sanitizeBlobUrl(p.url)}
                  className="w-full h-24 object-cover"
                  muted
                />
              ) : (
                <img
                  src={sanitizeBlobUrl(p.url)}
                  alt={tu.previewAlt}
                  className="w-full h-24 object-cover"
                />
              )}
              <button
                type="button"
                onClick={() => removePreview(i)}
                className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
