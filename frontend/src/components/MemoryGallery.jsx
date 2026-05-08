import React, { useRef, useState } from "react";
import { useLanguage } from "../LanguageContext";
import { resolveMediaUrl } from "../services/api";

function MediaItem({ memory, tg, onUpdate, onDelete }) {
  const src = resolveMediaUrl(memory.file_url);
  const [caption, setCaption] = useState(memory.caption || "");
  const fileInputRef = useRef(null);

  return (
    <div className="rounded-xl overflow-hidden shadow-md bg-white">
      {memory.file_type === "video" ? (
        <video src={src} controls className="w-full h-48 object-cover" />
      ) : (
        <img
          src={src}
          alt={memory.caption || tg.memoryAlt}
          className="w-full h-48 object-cover"
          onError={(e) => {
            e.target.src = `https://placehold.co/400x300?text=${encodeURIComponent(tg.memoryAlt)}`;
          }}
        />
      )}
      {memory.caption && (
        <p className="px-3 py-2 text-sm text-gray-600 italic">
          {memory.caption}
        </p>
      )}
      <p className="px-3 pb-2 text-xs text-gray-400">
        {new Date(memory.uploaded_at).toLocaleString(tg.locale)}
      </p>
      {memory.canEdit && (
        <div className="px-3 pb-3 space-y-2">
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            rows={2}
            className="w-full border border-gray-300 rounded-lg px-2 py-1 text-sm"
            placeholder="Chỉnh sửa chú thích..."
          />
          <div className="flex gap-2">
            <button
              onClick={() => onUpdate(memory.id, { caption })}
              className="px-3 py-1 text-xs rounded-lg bg-heritage-600 text-white"
            >
              Ký bút
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1 text-xs rounded-lg border border-heritage-300 text-heritage-700"
            >
              Đổi file
            </button>
            <button
              onClick={() => onDelete(memory.id)}
              className="px-3 py-1 text-xs rounded-lg border border-red-300 text-red-700"
            >
              Xóa
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const formData = new FormData();
              formData.append("file", file);
              formData.append("caption", caption);
              onUpdate(memory.id, formData);
            }}
          />
        </div>
      )}
    </div>
  );
}

export default function MemoryGallery({ memories, onUpdate, onDelete }) {
  const { t } = useLanguage();
  const tg = t.gallery;
  const [filter, setFilter] = useState("all");

  const filtered = memories.filter((m) => {
    if (filter === "image") return m.file_type === "image";
    if (filter === "video") return m.file_type === "video";
    return true;
  });

  if (memories.length === 0) {
    return (
      <div className="text-center py-16 px-4 border-2 border-dashed border-heritage-100 rounded-3xl bg-heritage-50/20">
        {/* Icon minh họa trống trải - dạng nét vẽ mảnh (Fine-line) */}
        <div className="flex justify-center mb-4">
          <div className="relative">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-16 h-16 text-heritage-200"
            >
              <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
            </svg>
            {/* Một dấu hỏi nhỏ trang trí */}
            <div className="absolute -top-1 -right-1 bg-white rounded-full p-1 shadow-sm border border-heritage-50">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                className="w-3 h-3 text-heritage-300"
              >
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <path d="M12 17h.01" />
              </svg>
            </div>
          </div>
        </div>

        {/* Văn bản thông báo */}
      
        <p className="text-sm text-gray-500 max-w-[240px] mx-auto leading-relaxed">
          {tg.noMemories}
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex gap-2 mb-4">
        {["all", "image", "video"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all flex items-center gap-1.5 ${
              filter === f
                ? "bg-heritage-600 text-white shadow-md"
                : "bg-heritage-100 text-heritage-700 hover:bg-heritage-200"
            }`}
          >
            {/* Icon cho từng bộ lọc */}
            {f === "all" && (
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
                <rect width="7" height="7" x="3" y="3" rx="1" />
                <rect width="7" height="7" x="14" y="3" rx="1" />
                <rect width="7" height="7" x="14" y="14" rx="1" />
                <rect width="7" height="7" x="3" y="14" rx="1" />
              </svg>
            )}
            {f === "image" && (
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
                <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                <circle cx="9" cy="9" r="2" />
                <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
              </svg>
            )}
            {f === "video" && (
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
                <path d="m22 8-6 4 6 4V8Z" />
                <rect width="14" height="12" x="2" y="6" rx="2" ry="2" />
              </svg>
            )}

            <span>
              {f === "all" ? tg.all : f === "image" ? tg.image : tg.video}
            </span>
          </button>
        ))}

        <span className="ml-auto text-sm text-heritage-400 self-center font-medium">
          {tg.count(filtered.length)}
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((m) => (
          <MediaItem
            key={m.id}
            memory={m}
            tg={tg}
            onUpdate={onUpdate}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
}
