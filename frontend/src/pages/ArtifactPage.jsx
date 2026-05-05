import React, { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getArtifact } from '../services/api'
import ArtifactInfo from '../components/ArtifactInfo'

const QR_SIZE = 220
const QR_BASE_URL = 'https://api.qrserver.com/v1/create-qr-code/'

export default function ArtifactPage() {
  const { tokenId } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(false)
  const copyTimeoutRef = useRef(null)

  useEffect(() => {
    getArtifact(tokenId)
      .then(setData)
      .catch((err) => {
        setError(err.response?.data?.error || 'Không thể tải thông tin hiện vật')
      })
  }, [tokenId])

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current)
      }
    }
  }, [])

  if (error) {
    return (
      <div className="max-w-lg mx-auto mt-16 px-4 text-center">
        <p className="text-4xl mb-4">⚠️</p>
        <p className="text-red-600 font-semibold text-lg">{error}</p>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-heritage-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-heritage-600 font-medium">Đang tải hiện vật...</p>
        </div>
      </div>
    )
  }

  const { status, artifact, ownership, memoriesCount, blockchain } = data
  const artifactUrl = `${window.location.origin}/artifact/${tokenId}`
  const qrUrl = `${QR_BASE_URL}?size=${QR_SIZE}x${QR_SIZE}&data=${encodeURIComponent(artifactUrl)}`

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(artifactUrl)
      setCopied(true)
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current)
      }
      copyTimeoutRef.current = setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-6">
        <p className="text-xs text-heritage-500 uppercase tracking-widest font-semibold">
          Di Sản Văn Hóa KNKN
        </p>
        <div className="mt-1 h-0.5 w-16 bg-heritage-300 mx-auto rounded-full" />
      </div>

      <ArtifactInfo artifact={artifact} />

      <div className="mt-6 grid md:grid-cols-[1.1fr_0.9fr] gap-4">
        <div className="bg-white/90 border border-heritage-100 rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-semibold text-heritage-500 uppercase tracking-[0.3em]">
            Kích hoạt WebApp
          </p>
          <h2 className="mt-2 text-xl font-serif font-bold text-heritage-800">
            NFC &amp; QR cho trải nghiệm tức thì
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-gray-600">
            <li className="flex gap-2">
              <span>📳</span>
              Chạm điện thoại vào tem NFC để mở trang hiện vật ngay lập tức.
            </li>
            <li className="flex gap-2">
              <span>📷</span>
              Quét mã QR để mở đường link chứa Token ID — không cần tải ứng dụng.
            </li>
          </ul>
          <div className="mt-4 bg-heritage-50 border border-heritage-200 rounded-2xl p-3">
            <p className="text-xs uppercase text-heritage-500 font-semibold tracking-widest">
              Link hiện vật
            </p>
            <p className="mt-1 text-xs font-mono text-heritage-700 break-all">{artifactUrl}</p>
            <button
              onClick={handleCopyLink}
              className="mt-3 w-full py-2 text-sm font-semibold text-heritage-700 border border-heritage-300 rounded-xl hover:bg-heritage-100 transition-all"
            >
              {copied ? 'Đã sao chép' : 'Sao chép link'}
            </button>
          </div>
        </div>
        <div className="bg-white/90 border border-heritage-100 rounded-2xl p-5 shadow-sm text-center">
          <p className="text-xs font-semibold text-heritage-500 uppercase tracking-[0.3em]">
            Mã QR
          </p>
          <div className="mt-3 flex items-center justify-center">
            <img
              src={qrUrl}
              alt={`QR mở hiện vật ${artifact.name}`}
              className="rounded-xl border border-heritage-200 bg-white"
              style={{ width: QR_SIZE, height: QR_SIZE }}
            />
          </div>
          <p className="mt-3 text-xs text-gray-500">
            Quét QR để mở trang hiện vật trong trình duyệt điện thoại.
          </p>
        </div>
      </div>

      {/* Blockchain badge */}
      {blockchain?.valid && (
        <div className="mt-3 flex items-center gap-2 text-xs text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
          <span>✅</span>
          <span>Đã xác thực trên blockchain</span>
          <span className="ml-auto font-mono text-green-500 truncate max-w-[120px]">
            {blockchain.contractAddress}
          </span>
        </div>
      )}

      {/* Action */}
      <div className="mt-8">
        {status === 'new' ? (
          <div className="text-center">
            <p className="text-gray-500 mb-5 text-sm">
              Hiện vật này chưa có chủ sở hữu. Hãy là người đầu tiên nhận sở hữu!
            </p>
            <button
              onClick={() => navigate(`/artifact/${tokenId}/upload`)}
              className="w-full py-4 bg-heritage-600 hover:bg-heritage-700 text-white font-bold text-lg rounded-2xl shadow-lg transition-all active:scale-95"
            >
              🏺 Nhận Sở Hữu
            </button>
          </div>
        ) : (
          <div className="text-center">
            <div className="bg-white rounded-xl p-4 mb-5 shadow-sm border border-heritage-100">
              <p className="text-sm text-gray-500">Chủ sở hữu</p>
              <p className="font-semibold text-heritage-800">{ownership?.user_name}</p>
              {ownership?.nft_token_id && (
                <p className="text-xs text-heritage-500 mt-1 font-mono">{ownership.nft_token_id}</p>
              )}
              <p className="text-xs text-gray-400 mt-1">
                {memoriesCount} kỷ niệm đã lưu
              </p>
            </div>
            <button
              onClick={() => navigate(`/artifact/${tokenId}/memories`)}
              className="w-full py-4 bg-heritage-600 hover:bg-heritage-700 text-white font-bold text-lg rounded-2xl shadow-lg transition-all active:scale-95"
            >
              📸 Xem Ký Ức
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
