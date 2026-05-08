import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getArtifacts } from "../services/api";
import { useLanguage } from "../LanguageContext";
import { useAuth } from "../AuthContext";

function handleArtifactImageError(event) {
  event.currentTarget.style.display = "none";
}

function ArtifactCard({ artifact, onOpen, t, lang }) {
  const statusLabel = artifact.soldOut
    ? t.soldOut
    : t.inStock(artifact.remaining_stock);
  const statusClass = artifact.soldOut
    ? "bg-red-50 text-red-700 border-red-200"
    : "bg-emerald-50 text-emerald-700 border-emerald-200";

  const description =
    lang === "en"
      ? artifact.description_en || artifact.description
      : artifact.description;

  return (
    <article className="bg-white/90 border border-heritage-100 rounded-3xl shadow-sm overflow-hidden flex flex-col">
      <div className="relative">
        {artifact.image_url ? (
          <img
            src={artifact.image_url}
            alt={artifact.name}
            className="h-52 w-full object-cover"
            onError={handleArtifactImageError}
          />
        ) : (
          <div className="h-52 bg-heritage-100 flex items-center justify-center text-4xl">
            🏺
          </div>
        )}
        <span
          className={`absolute top-2 right-3 left-auto inline-flex w-fit whitespace-nowrap text-xs font-semibold px-3 py-1 rounded-full border leading-none ${statusClass}`}
        >
          {statusLabel}
        </span>
      </div>
      <div className="p-5 flex flex-col gap-3 flex-1">
        <div>
          <h3 className="text-xl font-serif font-bold text-heritage-800 leading-tight">
            {artifact.name}
          </h3>
          {artifact.location && (
            <p className="text-sm text-heritage-500 mt-1.5 mb-3 flex items-center gap-1.5">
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
              <span className="font-medium">{artifact.location}</span>
            </p>
          )}
        </div>

        {description && (
          <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">
            {description}
          </p>
        )}

        <div className="mt-auto pt-4 border-t border-heritage-50">
          {/* Phần hiển thị Stock/Số lượng */}
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-semibold text-heritage-600 bg-heritage-50 px-2 py-0.5 rounded-full">
              {t.stock(artifact.remaining_stock, artifact.total_supply)}
            </span>
          </div>

          {/* Khối Identifier thiết kế dạng Serial Card */}
          <div className="bg-heritage-50/80 rounded-xl p-3 border border-heritage-100 group/id">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] uppercase tracking-widest font-bold text-heritage-500">
                {t.identifier}
              </span>
              {/* Icon khóa nhỏ để tăng tính bảo mật/xác thực */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-3 h-3 text-heritage-300"
              >
                <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>
            <p className="font-mono text-[12px] text-heritage-700 break-all leading-tight">
              {artifact.id}
            </p>
          </div>
        </div>

        <button
          onClick={() => onOpen(artifact.id)}
          className="mt-2 w-full py-3 bg-heritage-600 hover:bg-heritage-700 text-white font-semibold rounded-2xl transition-all active:scale-95 flex items-center justify-center gap-2 group shadow-md hover:shadow-lg"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-5 h-5 group-hover:rotate-[30deg] transition-transform duration-300"
          >
            <circle cx="12" cy="12" r="10" />
            <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
          </svg>
          <span>{t.exploreArtifact}</span>
        </button>
      </div>
    </article>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const { lang, t } = useLanguage();
  const { user } = useAuth();
  const th = t.home;
  const [data, setData] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const primaryArtifactId = data[0]?.id;
  const hasArtifacts = Boolean(primaryArtifactId);
  const exampleUrl = `${window.location.origin}/artifact/<token-id>`;

  const handleViewArtifact = (artifactId) => {
    if (!user) {
      navigate("/login", { state: { from: `/artifact/${artifactId}` } });
    } else {
      navigate(`/artifact/${artifactId}`);
    }
  };

  useEffect(() => {
    setLoading(true);
    getArtifacts()
      .then((res) => {
        setData(res.artifacts || []);
        setError(null);
      })
      .catch((err) => {
        setError(err.response?.data?.error || th.loadError);
      })
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#fdf8f0,#f4dbb0,#e2994b)] opacity-60" />
        <div className="relative max-w-6xl mx-auto px-6 py-16">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.4em] uppercase text-heritage-700">
            <span className="w-10 h-px bg-heritage-400" />
            {th.tagline}
            <span className="w-10 h-px bg-heritage-400" />
          </div>
          <h1 className="mt-5 text-4xl md:text-5xl font-serif font-bold text-heritage-900 leading-tight">
            {th.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base md:text-lg text-heritage-800 leading-relaxed">
            {th.subtitle}
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            {/* Nút Khám phá ngay - Primary Button */}
            <button
              onClick={() => {
                if (primaryArtifactId)
                  navigate(`/artifact/${primaryArtifactId}`);
              }}
              disabled={!hasArtifacts}
              className={`px-8 py-3.5 font-bold rounded-2xl shadow-lg transition-all active:scale-95 flex items-center gap-2 group ${
                hasArtifacts
                  ? "bg-heritage-700 hover:bg-heritage-800 text-white shadow-heritage-200"
                  : "bg-heritage-200 text-heritage-400 cursor-not-allowed shadow-none"
              }`}
            >
              <span>{th.exploreNow}</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`w-4 h-4 transition-transform ${hasArtifacts && "group-hover:translate-x-1"}`}
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </button>

            {/* Nút Xem cổ vật - Secondary Button (chỉ hiển thị khi đã đăng nhập) */}
            {user && (
              <button
                onClick={() => {
                  if (primaryArtifactId) handleViewArtifact(primaryArtifactId);
                }}
                disabled={!hasArtifacts}
                className={`px-8 py-3.5 border-2 font-bold rounded-2xl transition-all flex items-center gap-2 ${
                  hasArtifacts
                    ? "border-heritage-400 text-heritage-700 hover:bg-heritage-50"
                    : "border-heritage-200 text-heritage-300 cursor-not-allowed"
                }`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-4 h-4"
                >
                  <rect width="7" height="7" x="3" y="3" rx="1" />
                  <rect width="7" height="7" x="14" y="3" rx="1" />
                  <rect width="7" height="7" x="14" y="14" rx="1" />
                  <rect width="7" height="7" x="3" y="14" rx="1" />
                </svg>
                <span>{th.viewArtifacts}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Khối NFC */}
          <div className="bg-white/80 border border-heritage-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow group">
            {/* Cấu trúc mới: Icon và Label nằm cạnh nhau */}
            <div className="flex items-center gap-3">
              <div className="p-2 bg-heritage-50 rounded-xl text-heritage-600 group-hover:scale-110 transition-transform">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-5 h-5"
                >
                  {/* Thẻ chip/Điện thoại trung tâm */}
                  <rect width="7" height="12" x="2" y="6" rx="1" />

                  {/* Các đường sóng NFC */}
                  <path d="M13 8a5 5 0 0 1 0 8" />
                  <path d="M17 5a9 9 0 0 1 0 14" />
                  <path d="M21 2a13 13 0 0 1 0 20" />
                </svg>
              </div>
              <span className="text-[10px] font-bold text-heritage-400 uppercase tracking-[0.2em] leading-none">
                {th.nfcLabel}
              </span>
            </div>

            <h2 className="mt-5 text-2xl font-serif font-bold text-heritage-800">
              {th.nfcTitle}
            </h2>
            <p className="mt-3 text-sm text-gray-600 leading-relaxed">
              {th.nfcDesc}
            </p>
          </div>

          {/* Khối QR Code */}
          <div className="bg-white/80 border border-heritage-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow group">
            {/* Cấu trúc mới: Icon và Label nằm cạnh nhau */}
            <div className="flex items-center gap-3">
              <div className="p-2 bg-heritage-50 rounded-xl text-heritage-600 group-hover:scale-110 transition-transform">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-5 h-5"
                >
                  <rect width="5" height="5" x="3" y="3" rx="1" />
                  <rect width="5" height="5" x="16" y="3" rx="1" />
                  <rect width="5" height="5" x="3" y="16" rx="1" />
                  <path d="M21 16h-3a2 2 0 0 0-2 2v3" />
                  <path d="M12 7v3a2 2 0 0 1-2 2H7" />
                  <path d="M12 16v5" />
                  <path d="M16 12h5" />
                </svg>
              </div>
              <span className="text-[10px] font-bold text-heritage-400 uppercase tracking-[0.2em] leading-none">
                {th.qrLabel}
              </span>
            </div>

            <h2 className="mt-5 text-2xl font-serif font-bold text-heritage-800">
              {th.qrTitle}
            </h2>
            <p className="mt-3 text-sm text-gray-600 leading-relaxed">
              {th.qrDesc}
            </p>

            <div
              onClick={() => {
                navigator.clipboard.writeText(exampleUrl);
              }}
              className="mt-4 bg-heritage-50/50 border border-heritage-100 rounded-2xl px-4 py-3 flex items-center gap-3 cursor-pointer hover:bg-heritage-100 transition-colors group/copy"
            >
              <div className="flex-1 font-mono text-[11px] text-heritage-500 break-all line-clamp-1">
                {exampleUrl}
              </div>

              {/* Nút copy với hiệu ứng phản hồi */}
              <div className="relative">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-4 h-4 text-heritage-300 group-hover/copy:text-heritage-600 transition-colors"
                >
                  <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                  <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-16">
        <div className="flex items-end justify-between mb-8 border-b border-heritage-100 pb-6">
          <div>
            {/* Icon và Label sát nhau */}
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 bg-heritage-100 rounded-lg text-heritage-600">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-4 h-4"
                >
                  <path d="M3 3v18h18" />
                  <rect width="12" height="12" x="7" y="5" rx="1" />
                  <path d="M7 9h12" />
                  <path d="M7 13h12" />
                </svg>
              </div>
              <p className="text-[10px] font-bold text-heritage-500 uppercase tracking-[0.2em] leading-none">
                {th.collectionLabel}
              </p>
            </div>

            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-heritage-900 tracking-tight">
              {th.collectionTitle}
            </h2>
          </div>

          {/* Phần hiển thị số lượng bên phải */}
          <div className="hidden md:flex flex-col items-end gap-1">
            <div className="flex items-center gap-2 text-sm font-medium text-heritage-700">
              <span className="text-2xl font-serif italic text-heritage-300">
                #
              </span>
              <span>{th.artifactCount(data.length)}</span>
            </div>
            <span className="w-24 h-1 bg-heritage-600 rounded-full" />
          </div>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-16">
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 border-4 border-heritage-400 border-t-transparent rounded-full animate-spin" />
              <p className="text-heritage-600 font-medium">{th.loading}</p>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.map((artifact) => (
              <ArtifactCard
                key={artifact.id}
                artifact={artifact}
                onOpen={handleViewArtifact}
                t={th}
                lang={lang}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
