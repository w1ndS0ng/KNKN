import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import BackToHome from "../components/BackToHome";
import { getMyOwnerships } from "../services/api";
import { useAuth } from "../AuthContext";

export default function MyNftsPage() {
  const { user } = useAuth();
  const [ownerships, setOwnerships] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    getMyOwnerships()
      .then((res) => setOwnerships(res.ownerships || []))
      .catch((err) =>
        setError(err.response?.data?.error || "Không thể tải NFT của bạn"),
      );
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <p className="text-gray-600">Vui lòng đăng nhập để xem NFT của bạn.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-4">
        <BackToHome />
      </div>
      <div className="flex items-center gap-3 mb-6">
    {/* Icon tiêu đề trang */}
    <div className="p-2 bg-heritage-100 rounded-xl">
    <svg 
          xmlns="http://www.w3.org/2000/svg" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="2" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          className="w-4 h-4 text-heritage-500 group-hover:rotate-12 transition-transform"
        >
          <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
        </svg>
    </div>
    <h1 className="text-2xl font-serif font-bold text-heritage-900">
      NFT của tôi
    </h1>
  </div>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      <div className="mt-6 grid gap-4">
        {ownerships.map((item) => (
          <article
            key={item.id}
            className="bg-white border border-heritage-100 rounded-2xl p-4 shadow-sm"
          >
            <p className="text-xs text-heritage-500">NFT ID</p>
            <p className="font-mono text-sm text-heritage-700 break-all">
              {item.nft_token_id}
            </p>
            <h2 className="mt-2 text-lg font-semibold text-heritage-800">
              {item.artifact_name}
            </h2>
            <p className="text-sm text-gray-500">
              Ký ức: {item.memories_count}
            </p>
           <Link
            to={`/artifact/${item.artifact_token_id}/memories`}
            className="mt-5 w-full py-2.5 text-center text-sm font-semibold rounded-xl bg-heritage-600 text-white hover:bg-heritage-700 transition-colors flex items-center justify-center gap-2 shadow-sm active:scale-[0.98]"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
            Quản lý nội dung
          </Link>
          </article>
        ))}
        {ownerships.length === 0 && (
          <p className="text-gray-400">Bạn chưa sở hữu NFT nào.</p>
        )}
      </div>
    </div>
  );
}
