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
      <h1 className="text-2xl font-serif font-bold text-heritage-900">
        NFT của tôi
      </h1>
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
              className="inline-block mt-3 px-4 py-2 text-sm rounded-xl bg-heritage-600 text-white"
            >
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
