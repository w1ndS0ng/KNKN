import React, { useEffect, useState } from "react";
import BackToHome from "../components/BackToHome";
import { useParams, useNavigate } from "react-router-dom";
import {
  createForumPost,
  deleteMemory,
  getForumPosts,
  getMemories,
  updateMemory,
  updateOwnershipStory,
  uploadMemories,
} from "../services/api";
import ArtifactInfo from "../components/ArtifactInfo";
import MemoryGallery from "../components/MemoryGallery";
import { useLanguage } from "../LanguageContext";
import { useAuth } from "../AuthContext";

export default function ViewMemoriesPage() {
  const { tokenId } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user } = useAuth();
  const tm = t.memories;
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [forumPosts, setForumPosts] = useState([]);
  const [forumContent, setForumContent] = useState("");
  const [storySavingId, setStorySavingId] = useState(null);

  function fetchAll() {
    getMemories(tokenId)
      .then(setData)
      .catch((err) => {
        setError(err.response?.data?.error || tm.loadError);
      });
    getForumPosts(tokenId)
      .then((res) => setForumPosts(res.posts || []))
      .catch(() => setForumPosts([]));
  }

  useEffect(() => {
    fetchAll();
  }, [tokenId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) {
    return (
      <div className="max-w-lg mx-auto mt-16 px-4 text-center">
        <p className="text-4xl mb-4">⚠️</p>
        <p className="text-red-600 font-semibold">{error}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-heritage-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-heritage-600 font-medium">{tm.loading}</p>
        </div>
      </div>
    );
  }

  const { artifact, memories, ownerships = [], myOwnerships } = data;
  const ownershipSections = ownerships.map((ownership) => ({
    ...ownership,
    memories: memories.filter((memory) => memory.ownership_id === ownership.id),
    isOwnedByCurrentUser: ownership.user_id === user?.id,
  }));

  async function handleUpdateMemory(memoryId, payload) {
    try {
      let formData;
      if (payload instanceof FormData) {
        formData = payload;
      } else {
        formData = new FormData();
        if (payload.caption !== undefined)
          formData.append("caption", payload.caption);
      }
      await updateMemory(memoryId, formData);
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.error || "Không thể cập nhật ký ức");
    }
  }

  async function handleDeleteMemory(memoryId) {
    try {
      await deleteMemory(memoryId);
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.error || "Không thể xóa ký ức");
    }
  }

  async function handleStorySave(ownershipId, story) {
    setStorySavingId(ownershipId);
    try {
      await updateOwnershipStory(ownershipId, story);
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.error || "Không thể cập nhật câu chuyện");
    } finally {
      setStorySavingId(null);
    }
  }

  async function handleAddMoreMedia(ownershipId, files) {
    if (!files?.length) return;
    try {
      const formData = new FormData();
      files.forEach((file) => formData.append("files", file));
      formData.append("ownershipId", String(ownershipId));
      await uploadMemories(tokenId, formData);
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.error || "Không thể tải thêm media");
    }
  }

  async function handleCreatePost(e) {
    e.preventDefault();
    if (!forumContent.trim()) return;
    try {
      await createForumPost(tokenId, {
        content: forumContent.trim(),
        ownershipId: myOwnerships?.[0]?.id || null,
      });
      setForumContent("");
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.error || "Không thể chia sẻ bài viết");
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-5 py-6 sm:py-8">
      <div className="mb-6 flex items-center gap-4">
        <BackToHome />
        <button
          onClick={() => navigate(`/artifact/${tokenId}`)}
          className="text-heritage-600 text-sm font-medium mb-0 flex items-center gap-1.5 hover:text-heritage-800 transition-colors group"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-4 h-4 transition-transform group-hover:-translate-x-0.5"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>

          <span>{tm.back}</span>
        </button>
      </div>

      <div className="text-center mb-8">
        <p className="text-xs text-heritage-500 uppercase tracking-widest font-semibold">
          {tm.pageLabel}
        </p>
        <div className="mt-2 h-0.5 w-20 bg-heritage-300 mx-auto rounded-full" />
      </div>

      <ArtifactInfo artifact={artifact} />

      <div className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
         <div className="flex items-center gap-3">
  <svg 
  xmlns="http://www.w3.org/2000/svg" 
  viewBox="0 0 24 24" 
  fill="none" 
  stroke="currentColor" 
  strokeWidth="2" 
  strokeLinecap="round" 
  strokeLinejoin="round" 
  className="w-6 h-6 text-heritage-600"
>
  <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
  <circle cx="9" cy="9" r="2" />
  <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
</svg>

  <h2 className="text-xl font-serif font-bold text-heritage-800 tracking-wide">
    {tm.memoriesTitle(memories.length)}
  </h2>
</div>
          <button
            onClick={() => navigate(`/artifact/${tokenId}/shared-memories`)}
            className="px-3 py-2 text-xs sm:text-sm rounded-xl border border-heritage-300 text-heritage-700 hover:bg-heritage-50 hover:border-heritage-400 flex items-center gap-1.5 transition-all active:scale-95 group"
          >
            {/* Icon Nhóm người / Chia sẻ kỷ niệm */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-heritage-500 group-hover:scale-110 transition-transform"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>

            <span>{tm.viewSharedMemories}</span>
          </button>
        </div>
        <div className="space-y-6">
          {ownershipSections.map((item) => (
            <OwnershipMemorySection
              key={item.id}
              ownership={item}
              saving={storySavingId === item.id}
              onSaveStory={handleStorySave}
              onUpload={handleAddMoreMedia}
              onUpdateMemory={handleUpdateMemory}
              onDeleteMemory={handleDeleteMemory}
              tm={tm}
            />
          ))}
          {ownershipSections.length === 0 && (
            <div className="rounded-2xl border border-dashed border-heritage-200 bg-white px-4 py-8 text-center text-sm text-gray-400">
              {tm.noOwnMemories}
            </div>
          )}
        </div>
      </div>

      <div className="mt-10 bg-white border border-heritage-100 rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-4">
          {/* Icon Diễn đàn / Chia sẻ */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-5 h-5 text-heritage-600"
          >
            <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
            <path d="M8 12h.01" />
            <path d="M12 12h.01" />
            <path d="M16 12h.01" />
          </svg>

          <h2 className="text-lg font-bold text-heritage-800">
            {tm.forumTitle}
          </h2>
        </div>
        {user ? (
          <form onSubmit={handleCreatePost} className="mt-3 space-y-2">
            <textarea
              value={forumContent}
              onChange={(e) => setForumContent(e.target.value)}
              rows={3}
              className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm"
              placeholder={tm.forumPlaceholder}
            />
            <button className="px-4 py-2 bg-heritage-600 text-white rounded-xl text-sm font-semibold">
              {tm.forumSubmit}
            </button>
          </form>
        ) : (
          <p className="text-sm text-gray-500 mt-2">{tm.forumLoginNote}</p>
        )}
        <div className="mt-4 space-y-3">
          {forumPosts.map((post) => (
            <div
              key={post.id}
              className="border border-heritage-100 rounded-xl p-3 bg-heritage-50"
            >
              <p className="text-sm font-semibold text-heritage-700">
                {post.user_name}
              </p>
              <p className="text-sm text-gray-700 mt-1 whitespace-pre-wrap">
                {post.content}
              </p>
              <p className="text-xs text-gray-400 mt-2">
                {new Date(post.created_at).toLocaleString(tm.locale)}
              </p>
            </div>
          ))}
          {forumPosts.length === 0 && (
            <p className="text-sm text-gray-400">{tm.forumEmpty}</p>
          )}
        </div>
      </div>
    </div>
  );
}

function OwnershipMemorySection({
  ownership,
  onSaveStory,
  onUpload,
  onUpdateMemory,
  onDeleteMemory,
  saving,
  tm,
}) {
  const [story, setStory] = useState(ownership.story || "");

  useEffect(() => {
    setStory(ownership.story || "");
  }, [ownership.id, ownership.story]);

  return (
    <section className="bg-white border border-heritage-100 rounded-2xl p-5 shadow-sm">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-widest text-heritage-500 font-semibold">
            {tm.nftLabel}
          </p>
          <p className="mt-1 text-sm font-semibold text-heritage-800">
            {ownership.user_name}
          </p>
          {ownership.nft_token_id && (
            <p className="mt-1 text-xs text-heritage-500 font-mono break-all">
              {ownership.nft_token_id}
            </p>
          )}
        </div>
        <div className="text-sm text-gray-500 md:text-right">
          <p>{tm.memoriesPerNft(ownership.memories.length)}</p>
          <p className="text-xs text-gray-400 mt-1">
            {tm.ownedSinceLabel}{" "}
            {new Date(ownership.owned_at).toLocaleDateString(tm.locale)}
          </p>
        </div>
      </div>

      <div className="mt-4">
        <p className="text-sm font-semibold text-heritage-800">
          {tm.storyLabel}
        </p>
        {ownership.isOwnedByCurrentUser ? (
          <>
            <textarea
              value={story}
              onChange={(e) => setStory(e.target.value)}
              rows={3}
              className="w-full mt-2 border border-gray-300 rounded-xl px-3 py-2 text-sm"
              placeholder={tm.storyPlaceholder}
            />
            <div className="flex flex-wrap gap-2 mt-2">
              <button
                onClick={() => onSaveStory(ownership.id, story)}
                className="px-3 py-2 text-xs rounded-lg bg-heritage-600 text-white"
                disabled={saving}
              >
                {saving ? tm.savingStory : tm.saveStory}
              </button>
              <label className="px-3 py-2 text-xs rounded-lg border border-heritage-300 text-heritage-700 cursor-pointer">
                {tm.uploadMore}
                <input
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  className="hidden"
                  onChange={(e) =>
                    onUpload(ownership.id, Array.from(e.target.files || []))
                  }
                />
              </label>
            </div>
          </>
        ) : (
          <p className="mt-2 text-sm text-gray-600 whitespace-pre-wrap">
            {ownership.story || tm.noStory}
          </p>
        )}
      </div>

      <div className="mt-5">
        <MemoryGallery
          memories={ownership.memories}
          onUpdate={onUpdateMemory}
          onDelete={onDeleteMemory}
        />
      </div>
    </section>
  );
}
