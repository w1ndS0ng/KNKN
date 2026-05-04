import React, { useRef, useState } from 'react'

export default function MemoryUploader({ onFilesChange }) {
  const inputRef = useRef(null)
  const [previews, setPreviews] = useState([])

  function handleChange(e) {
    const files = Array.from(e.target.files)
    onFilesChange(files)

    // Reset the input value so selecting the same file again triggers onChange
    if (inputRef.current) inputRef.current.value = ''

    const newPreviews = files.map((file) => {
      const objectUrl = URL.createObjectURL(file)
      // Ensure only blob: URLs are used to prevent any XSS via crafted URLs
      const safeUrl = objectUrl.startsWith('blob:') ? objectUrl : ''
      return {
        name: file.name,
        url: safeUrl,
        isVideo: file.type.startsWith('video/'),
      }
    })
    setPreviews(newPreviews)
  }

  function removePreview(index) {
    const updated = previews.filter((_, i) => i !== index)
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
        Chọn ảnh / video kỷ niệm
      </label>
      <div
        onClick={() => inputRef.current?.click()}
        className="border-2 border-dashed border-heritage-300 rounded-xl p-6 text-center cursor-pointer hover:border-heritage-500 transition-colors bg-heritage-50"
      >
        <p className="text-heritage-600 font-medium">📸 Nhấn để chọn file</p>
        <p className="text-xs text-gray-400 mt-1">JPEG, PNG, GIF, WebP, MP4, MOV — tối đa 50MB/file</p>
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
                  src={p.url}
                  className="w-full h-24 object-cover"
                  muted
                />
              ) : (
                <img
                  src={p.url}
                  alt={p.name}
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
