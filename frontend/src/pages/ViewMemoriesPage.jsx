import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  createForumPost,
  deleteMemory,
  getForumPosts,
  getMemories,
  updateMemory,
  updateOwnershipStory,
  uploadMemories,
} from '../services/api'
import ArtifactInfo from '../components/ArtifactInfo'
import MemoryGallery from '../components/MemoryGallery'
import { useLanguage } from '../LanguageContext'
import { useAuth } from '../AuthContext'

export default function ViewMemoriesPage() {
  const { tokenId } = useParams()
  const navigate = useNavigate()
  const { t } = useLanguage()
  const { user } = useAuth()
  const tm = t.memories
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [forumPosts, setForumPosts] = useState([])
  const [forumContent, setForumContent] = useState('')
  const [storySavingId, setStorySavingId] = useState(null)

  function fetchAll() {
    getMemories(tokenId)
      .then(setData)
      .catch((err) => {
        setError(err.response?.data?.error || tm.loadError)
      })
    getForumPosts(tokenId)
      .then((res) => setForumPosts(res.posts || []))
      .catch(() => setForumPosts([]))
  }

  useEffect(() => {
    fetchAll()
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

  const { artifact, memories, ownership, myOwnerships } = data

  async function handleUpdateMemory(memoryId, payload) {
    try {
      let formData
      if (payload instanceof FormData) {
        formData = payload
      } else {
        formData = new FormData()
        if (payload.caption !== undefined) formData.append('caption', payload.caption)
      }
      await updateMemory(memoryId, formData)
      fetchAll()
    } catch (err) {
      setError(err.response?.data?.error || 'Không thể cập nhật ký ức')
    }
  }

  async function handleDeleteMemory(memoryId) {
    try {
      await deleteMemory(memoryId)
      fetchAll()
    } catch (err) {
      setError(err.response?.data?.error || 'Không thể xóa ký ức')
    }
  }

  async function handleStorySave(ownershipId, story) {
    setStorySavingId(ownershipId)
    try {
      await updateOwnershipStory(ownershipId, story)
      fetchAll()
    } catch (err) {
      setError(err.response?.data?.error || 'Không thể cập nhật câu chuyện')
    } finally {
      setStorySavingId(null)
    }
  }

  async function handleAddMoreMedia(ownershipId, files) {
    if (!files?.length) return
    try {
      const formData = new FormData()
      files.forEach((file) => formData.append('files', file))
      formData.append('ownershipId', String(ownershipId))
      await uploadMemories(tokenId, formData)
      fetchAll()
    } catch (err) {
      setError(err.response?.data?.error || 'Không thể tải thêm media')
    }
  }

  async function handleCreatePost(e) {
    e.preventDefault()
    if (!forumContent.trim()) return
    try {
      await createForumPost(tokenId, { content: forumContent.trim(), ownershipId: myOwnerships?.[0]?.id || null })
      setForumContent('')
      fetchAll()
    } catch (err) {
      setError(err.response?.data?.error || 'Không thể chia sẻ bài viết')
    }
  }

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

      {myOwnerships?.length > 0 && (
        <div className="mt-6 space-y-4">
          <h3 className="text-lg font-bold text-heritage-800">Quản lý NFT đã sở hữu</h3>
          {myOwnerships.map((item) => (
            <OwnershipEditor
              key={item.id}
              ownership={item}
              saving={storySavingId === item.id}
              onSaveStory={handleStorySave}
              onUpload={handleAddMoreMedia}
            />
          ))}
        </div>
      )}

      <div className="mt-8">
        <h2 className="text-xl font-serif font-bold text-heritage-800 mb-4">
          {tm.memoriesTitle(memories.length)}
        </h2>
        <MemoryGallery memories={memories} onUpdate={handleUpdateMemory} onDelete={handleDeleteMemory} />
      </div>

      <div className="mt-10 bg-white border border-heritage-100 rounded-2xl p-4">
        <h2 className="text-lg font-bold text-heritage-800">Diễn đàn chia sẻ</h2>
        {user ? (
          <form onSubmit={handleCreatePost} className="mt-3 space-y-2">
            <textarea
              value={forumContent}
              onChange={(e) => setForumContent(e.target.value)}
              rows={3}
              className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm"
              placeholder="Viết chia sẻ của bạn..."
            />
            <button className="px-4 py-2 bg-heritage-600 text-white rounded-xl text-sm font-semibold">
              Chia sẻ
            </button>
          </form>
        ) : (
          <p className="text-sm text-gray-500 mt-2">Đăng nhập để tham gia chia sẻ.</p>
        )}
        <div className="mt-4 space-y-3">
          {forumPosts.map((post) => (
            <div key={post.id} className="border border-heritage-100 rounded-xl p-3 bg-heritage-50">
              <p className="text-sm font-semibold text-heritage-700">{post.user_name}</p>
              <p className="text-sm text-gray-700 mt-1 whitespace-pre-wrap">{post.content}</p>
              <p className="text-xs text-gray-400 mt-2">{new Date(post.created_at).toLocaleString(tm.locale)}</p>
            </div>
          ))}
          {forumPosts.length === 0 && <p className="text-sm text-gray-400">Chưa có bài chia sẻ nào.</p>}
        </div>
      </div>
    </div>
  )
}

function OwnershipEditor({ ownership, onSaveStory, onUpload, saving }) {
  const [story, setStory] = useState(ownership.story || '')

  return (
    <div className="bg-white border border-heritage-100 rounded-2xl p-4">
      <p className="text-sm font-semibold text-heritage-800">NFT: {ownership.nft_token_id}</p>
      <textarea
        value={story}
        onChange={(e) => setStory(e.target.value)}
        rows={3}
        className="w-full mt-2 border border-gray-300 rounded-xl px-3 py-2 text-sm"
        placeholder="Viết câu chuyện của bạn về mẫu hiện vật này..."
      />
      <div className="flex flex-wrap gap-2 mt-2">
        <button
          onClick={() => onSaveStory(ownership.id, story)}
          className="px-3 py-2 text-xs rounded-lg bg-heritage-600 text-white"
          disabled={saving}
        >
          {saving ? 'Đang lưu...' : 'Lưu câu chuyện'}
        </button>
        <label className="px-3 py-2 text-xs rounded-lg border border-heritage-300 text-heritage-700 cursor-pointer">
          Tải thêm ảnh/video
          <input
            type="file"
            accept="image/*,video/*"
            multiple
            className="hidden"
            onChange={(e) => onUpload(ownership.id, Array.from(e.target.files || []))}
          />
        </label>
      </div>
    </div>
  )
}
