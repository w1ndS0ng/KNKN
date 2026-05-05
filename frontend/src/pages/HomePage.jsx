import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getArtifacts } from '../services/api'

function handleArtifactImageError(event) {
  event.currentTarget.style.display = 'none'
}

function ArtifactCard({ artifact, onOpen }) {
  const statusLabel =
    artifact.ownershipCount > 0 ? 'Đã được ghi danh' : 'Chưa có chủ sở hữu'
  const statusClass =
    artifact.ownershipCount > 0
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : 'bg-amber-50 text-amber-700 border-amber-200'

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
          <div className="h-52 bg-heritage-100 flex items-center justify-center text-4xl">🏺</div>
        )}
        <span
          className={`absolute top-3 left-3 text-xs font-semibold px-3 py-1 rounded-full border ${statusClass}`}
        >
          {statusLabel}
        </span>
      </div>
      <div className="p-5 flex flex-col gap-3 flex-1">
        <div>
          <h3 className="text-xl font-serif font-bold text-heritage-800">{artifact.name}</h3>
          {artifact.location && (
            <p className="text-sm text-heritage-500 mt-1 flex items-center gap-1">
              <span>📍</span>
              {artifact.location}
            </p>
          )}
        </div>
        {artifact.description && (
          <p className="text-sm text-gray-600 leading-relaxed">
            {artifact.description}
          </p>
        )}
        <div className="mt-auto">
          <div className="text-xs text-heritage-500 uppercase tracking-widest font-semibold">
            Mã định danh
          </div>
          <p className="font-mono text-sm text-heritage-700 break-all">{artifact.id}</p>
        </div>
        <button
          onClick={() => onOpen(artifact.id)}
          className="mt-2 w-full py-3 bg-heritage-600 hover:bg-heritage-700 text-white font-semibold rounded-2xl transition-all active:scale-95"
        >
          Khám phá hiện vật →
        </button>
      </div>
    </article>
  )
}

export default function HomePage() {
  const navigate = useNavigate()
  const [data, setData] = useState([])
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)
  const primaryArtifactId = data[0]?.id
  const hasArtifacts = Boolean(primaryArtifactId)
  const exampleUrl = `${window.location.origin}/artifact/<token-id>`

  useEffect(() => {
    setLoading(true)
    getArtifacts()
      .then((res) => {
        setData(res.artifacts || [])
        setError(null)
      })
      .catch((err) => {
        setError(err.response?.data?.error || 'Không thể tải danh sách hiện vật')
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#fdf8f0,#f4dbb0,#e2994b)] opacity-60" />
        <div className="relative max-w-6xl mx-auto px-6 py-16">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.4em] uppercase text-heritage-700">
            <span className="w-10 h-px bg-heritage-400" />
            Di Sản Văn Hóa Việt Nam
            <span className="w-10 h-px bg-heritage-400" />
          </div>
          <h1 className="mt-5 text-4xl md:text-5xl font-serif font-bold text-heritage-900 leading-tight">
            KNKN – Hành trình kể chuyện lịch sử qua từng hiện vật
          </h1>
          <p className="mt-4 max-w-2xl text-base md:text-lg text-heritage-800 leading-relaxed">
            Kết nối di sản bằng công nghệ NFC và QR. Chạm nhẹ hoặc quét mã để mở WebApp
            ngay trên điện thoại, không cần tải ứng dụng.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <button
              onClick={() => {
                if (primaryArtifactId) navigate(`/artifact/${primaryArtifactId}`)
              }}
              disabled={!hasArtifacts}
              className={`px-6 py-3 font-semibold rounded-2xl shadow-lg transition-all active:scale-95 ${
                hasArtifacts
                  ? 'bg-heritage-700 hover:bg-heritage-800 text-white'
                  : 'bg-heritage-200 text-heritage-400 cursor-not-allowed'
              }`}
            >
              Khám phá ngay
            </button>
            <button
              onClick={() => {
                const first = data[0]?.id
                if (first) navigate(`/artifact/${first}`)
              }}
              disabled={!hasArtifacts}
              className={`px-6 py-3 border font-semibold rounded-2xl transition-all ${
                hasArtifacts
                  ? 'border-heritage-400 text-heritage-700 hover:bg-heritage-50'
                  : 'border-heritage-200 text-heritage-300 cursor-not-allowed'
              }`}
            >
              Xem hiện vật đang có
            </button>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white/80 border border-heritage-100 rounded-3xl p-6 shadow-sm">
            <p className="text-xs font-semibold text-heritage-500 uppercase tracking-[0.3em]">
              Kích hoạt bằng NFC
            </p>
            <h2 className="mt-2 text-2xl font-serif font-bold text-heritage-800">
              Chạm nhẹ để đánh thức câu chuyện
            </h2>
            <p className="mt-3 text-sm text-gray-600 leading-relaxed">
              Thiết bị NFC gắn tại hiện vật cho phép mở ngay trang thông tin. Chỉ cần chạm
              điện thoại vào tem NFC để truy cập.
            </p>
          </div>
          <div className="bg-white/80 border border-heritage-100 rounded-3xl p-6 shadow-sm">
            <p className="text-xs font-semibold text-heritage-500 uppercase tracking-[0.3em]">
              Kích hoạt bằng QR
            </p>
            <h2 className="mt-2 text-2xl font-serif font-bold text-heritage-800">
              Quét QR – mở WebApp tức thì
            </h2>
            <p className="mt-3 text-sm text-gray-600 leading-relaxed">
              Mã QR chứa đường link URL với Token ID của hiện vật. Khi quét, trình duyệt
              sẽ tự động mở trang chi tiết trên điện thoại mà không cần tải app.
            </p>
            <div className="mt-4 bg-heritage-50 border border-heritage-200 rounded-2xl px-4 py-3 text-xs font-mono text-heritage-700 break-all">
              {exampleUrl}
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-16">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-xs font-semibold text-heritage-500 uppercase tracking-[0.3em]">
              Bộ sưu tập
            </p>
            <h2 className="text-3xl font-serif font-bold text-heritage-900">
              Các hiện vật tiêu biểu
            </h2>
          </div>
          <div className="hidden md:flex items-center gap-2 text-sm text-heritage-600">
            <span className="w-12 h-px bg-heritage-300" />
            {data.length} hiện vật
          </div>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-16">
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 border-4 border-heritage-400 border-t-transparent rounded-full animate-spin" />
              <p className="text-heritage-600 font-medium">Đang tải danh sách hiện vật...</p>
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
                onOpen={(id) => navigate(`/artifact/${id}`)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
