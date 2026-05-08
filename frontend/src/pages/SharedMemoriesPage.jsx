import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getSharedMemories } from "../services/api";
import ArtifactInfo from "../components/ArtifactInfo";
import MemoryGallery from "../components/MemoryGallery";
import BackToHome from "../components/BackToHome";
import { useLanguage } from "../LanguageContext";

export default function SharedMemoriesPage() {
  const { tokenId } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const tm = t.memories;
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getSharedMemories(tokenId)
      .then(setData)
      .catch((err) => setError(err.response?.data?.error || tm.loadError));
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

  const { artifact, memories = [], ownerships = [] } = data;
  const sections = ownerships.map((ownership) => ({
    ...ownership,
    memories: memories.filter((memory) => memory.ownership_id === ownership.id),
  }));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-5 py-6 sm:py-8">
      <div className="flex flex-wrap items-center gap-2 mb-5 sm:mb-6">
        <BackToHome />
        <span className="text-heritage-300">•</span>
        <button
          onClick={() => navigate(`/artifact/${tokenId}/memories`)}
          className="text-heritage-600 text-sm font-medium hover:text-heritage-800"
        >
          {tm.back}
        </button>
        <span className="text-heritage-300">•</span>
        <span className="text-xs sm:text-sm text-heritage-600">
          {tm.sharedPageLabel}
        </span>
      </div>

      <ArtifactInfo artifact={artifact} />

      <div className="mt-6 sm:mt-8 space-y-5 sm:space-y-6">
        {sections.map((item) => (
          <section
            key={item.id}
            className="bg-white border border-heritage-100 rounded-2xl p-4 sm:p-5 shadow-sm"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-widest text-heritage-500 font-semibold">
                  {tm.sharedByLabel}
                </p>
                <p className="mt-1 text-sm font-semibold text-heritage-800">
                  {item.user_name}
                </p>
              </div>
              <div className="text-xs sm:text-sm text-gray-500 sm:text-right">
                <p>{tm.memoriesPerNft(item.memories.length)}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {tm.ownedSinceLabel}{" "}
                  {new Date(item.owned_at).toLocaleDateString(tm.locale)}
                </p>
              </div>
            </div>

            <div className="mt-3 sm:mt-4">
              <p className="text-sm font-semibold text-heritage-800">
                {tm.storyLabel}
              </p>
              <p className="mt-1 text-sm text-gray-600 whitespace-pre-wrap">
                {item.story}
              </p>
            </div>

            <div className="mt-4 sm:mt-5">
              <MemoryGallery memories={item.memories} />
            </div>
          </section>
        ))}
        {sections.length === 0 && (
          <div className="rounded-2xl border border-dashed border-heritage-200 bg-white px-4 py-8 text-center text-sm text-gray-400">
            {tm.noSharedMemories}
          </div>
        )}
      </div>
    </div>
  );
}
