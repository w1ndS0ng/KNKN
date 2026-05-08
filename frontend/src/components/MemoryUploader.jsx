import React, { useRef, useState } from "react";
import { useLanguage } from "../LanguageContext";

/**
 * Returns a validated blob: URL or empty string.
 * Uses the URL constructor to parse and normalise the URL, then checks the
 * protocol so only browser-generated blob: URLs reach the DOM.
 */
function sanitizeBlobUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "blob:" ? parsed.href : "";
  } catch {
    return "";
  }
}

export default function MemoryUploader({ onFilesChange }) {
  const { t } = useLanguage();
  const tu = t.uploader;
  const inputRef = useRef(null);
  const [previews, setPreviews] = useState([]);
  // Keep track of object URLs that need revoking when they are replaced
  const prevUrlsRef = useRef([]);

  function handleChange(e) {
    const files = Array.from(e.target.files);
    onFilesChange(files);

    // Reset the input value so selecting the same file again triggers onChange
    if (inputRef.current) inputRef.current.value = "";

    // Revoke the previous set of blob URLs before creating new ones
    prevUrlsRef.current.forEach((url) => {
      if (url) URL.revokeObjectURL(url);
    });

    const newPreviews = files.map((file) => {
      const objectUrl = URL.createObjectURL(file);
      return {
        name: file.name,
        url: sanitizeBlobUrl(objectUrl),
        isVideo: file.type.startsWith("video/"),
      };
    });
    prevUrlsRef.current = newPreviews.map((p) => p.url);
    setPreviews(newPreviews);
  }

  function removePreview(index) {
    const removed = previews[index];
    if (removed?.url) URL.revokeObjectURL(removed.url);
    const updated = previews.filter((_, i) => i !== index);
    prevUrlsRef.current = updated.map((p) => p.url);
    setPreviews(updated);
    // Reset input so user can re-select if needed
    if (updated.length === 0 && inputRef.current) {
      inputRef.current.value = "";
      onFilesChange([]);
    }
  }

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {tu.selectLabel}
      </label>
      <div
        onClick={() => inputRef.current?.click()}
        className="group border-2 border-dashed border-heritage-200 rounded-2xl p-10 text-center cursor-pointer hover:border-heritage-500 hover:bg-heritage-100/50 transition-all duration-300 bg-heritage-50/50 relative overflow-hidden"
      >
        {/* Icon minh họa với hiệu ứng hover động */}
        <div className="flex justify-center mb-4">
          <div className="p-4 bg-white rounded-full shadow-sm border border-heritage-100 text-heritage-400 group-hover:text-heritage-600 group-hover:scale-110 transition-all duration-300">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-8 h-8"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" x2="12" y1="3" y2="15" />
            </svg>
          </div>
        </div>

        <div className="relative z-10">
          <p className="text-heritage-700 font-bold group-hover:text-heritage-900 transition-colors">
            {tu.clickToSelect}
          </p>
          <p className="text-[11px] text-heritage-400 mt-2 font-medium uppercase tracking-wider">
            {tu.fileTypes}
          </p>
        </div>

        {/* Hiệu ứng trang trí góc (tùy chọn) */}
        <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
          <svg
            width="40"
            height="40"
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M0 2H38V40" stroke="currentColor" strokeWidth="4" />
          </svg>
        </div>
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
        <div className="mt-8 grid grid-cols-3 gap-3">
          {previews.map((p, i) => (
            <div
              key={i}
              className="relative rounded-lg overflow-hidden shadow-sm group"
            >
              {p.isVideo ? (
                <video
                  src={sanitizeBlobUrl(p.url)}
                  className="w-full h-48 object-cover"
                  muted
                />
              ) : (
                <img
                  src={sanitizeBlobUrl(p.url)}
                  alt={tu.previewAlt}
                  className="w-full h-48 object-cover"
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
  );
}
