import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getArtifact } from '../services/api'
import ArtifactInfo from '../components/ArtifactInfo'

export default function ArtifactPage() {
  const { tokenId } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    getArtifact(tokenId)
      .then(setData)
      .catch((err) => {
        setError(err.response?.data?.error || 'Không thể tải thông tin hiện vật')
      })
  }, [tokenId])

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

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-6">
        <p className="text-xs text-heritage-500 uppercase tracking-widest font-semibold">
          Di Sản Văn Hóa KNKN
        </p>
        <div className="mt-1 h-0.5 w-16 bg-heritage-300 mx-auto rounded-full" />
      </div>

      <ArtifactInfo artifact={artifact} />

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
