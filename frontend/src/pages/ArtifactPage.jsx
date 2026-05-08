import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getArtifact } from "../services/api";
import ArtifactInfo from "../components/ArtifactInfo";
import BackToHome from "../components/BackToHome";
import { useLanguage } from "../LanguageContext";
import { useAuth } from "../AuthContext";

const QR_SIZE = 220;
const QR_BASE_URL = "https://api.qrserver.com/v1/create-qr-code/";

export default function ArtifactPage() {
  console.log(import.meta.env);

  const { tokenId } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user } = useAuth();
  const ta = t.artifact;
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const copyTimeoutRef = useRef(null);

  useEffect(() => {
    getArtifact(tokenId)
      .then(setData)
      .catch((err) => {
        setError(err.response?.data?.error || ta.loadError);
      });
  }, [tokenId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  if (error) {
    return (
      <div className="max-w-lg mx-auto mt-16 px-4 text-center">
        <p className="text-4xl mb-4">⚠️</p>
        <p className="text-red-600 font-semibold text-lg">{error}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-heritage-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-heritage-600 font-medium">{ta.loading}</p>
        </div>
      </div>
    );
  }

  const {
    status,
    artifact,
    ownership,
    memoriesCount,
    blockchain,
    soldOut,
    myOwnerships,
  } = data;
  const alreadyOwnedByCurrentUser = (myOwnerships?.length || 0) > 0;
  //const artifactUrl = `${window.location.origin}/artifact/${tokenId}`
  const BASE_URL = import.meta.env.VITE_PUBLIC_URL || window.location.origin;
  const artifactUrl = `${BASE_URL}/artifact/${tokenId}#gallery`;
  const qrUrl = `${QR_BASE_URL}?size=${QR_SIZE}x${QR_SIZE}&data=${encodeURIComponent(artifactUrl)}`;

  // 1. Lấy ID từ URL (ví dụ: ?m=123)
  const params = new URLSearchParams(window.location.search);
  const lastMemoryId = params.get("m");

  // 2. Tạo link an toàn (Dùng tokenId từ useParams)
  // Nếu tokenId không tồn tại, nó sẽ không tạo link lỗi
  const memoryPath = tokenId
    ? `/artifact/${tokenId}/memories${lastMemoryId ? "#memory-" + lastMemoryId : ""}`
    : null; // Quay về trang chủ nếu không có ID hiện vật

  const memoryLink = `${window.location.origin}${memoryPath}`;

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(artifactUrl);
      setCopied(true);
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  console.log("Token ID hiện tại:", tokenId);
  console.log("Link QR tạo ra:", memoryLink);
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-5 py-6 sm:py-8">
      <div className="mb-4">
        <BackToHome />
      </div>
      {/* Header */}
      <div className="text-center mb-6">
        <p className="text-xs text-heritage-500 uppercase tracking-widest font-semibold">
          {ta.headerLabel}
        </p>
        <div className="mt-1 h-0.5 w-16 bg-heritage-300 mx-auto rounded-full" />
      </div>

      <ArtifactInfo artifact={artifact} />

      <div className="mt-6 grid lg:grid-cols-[1.1fr_0.9fr] gap-4">
        <div className="bg-white/90 border border-heritage-100 rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-semibold text-heritage-500 uppercase tracking-[0.3em]">
            {ta.activateLabel}
          </p>
          <h2 className="mt-2 text-xl font-serif font-bold text-heritage-800">
            {ta.activateTitle}
          </h2>
          <ul className="mt-3 space-y-3 text-sm text-gray-600">
            <li className="flex gap-2.5 items-start">
              {/* Icon NFC / Sóng không dây */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4 mt-0.5 text-heritage-600 flex-shrink-0"
              >
                <path d="M12 20h.01" />
                <path d="M7 15.628a6 6 0 1 1 10 0" />
                <path d="M2 11a10 10 0 1 1 20 0" />
              </svg>
              <span>{ta.nfcInstruction}</span>
            </li>

            <li className="flex gap-2.5 items-start">
              {/* Icon Quét QR / Camera Focus */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4 mt-0.5 text-heritage-600 flex-shrink-0"
              >
                <rect width="18" height="18" x="3" y="3" rx="2" />
                <path d="M7 7h.01" />
                <path d="M17 7h.01" />
                <path d="M7 17h.01" />
                <path d="M17 17h.01" />
              </svg>
              <span>{ta.qrInstruction}</span>
            </li>
          </ul>
          <div className="mt-4 bg-heritage-50 border border-heritage-200 rounded-2xl p-3">
            <p className="text-xs uppercase text-heritage-500 font-semibold tracking-widest">
              {ta.linkLabel}
            </p>
            <p className="mt-1 text-xs font-mono text-heritage-700 break-all">
              {artifactUrl}
            </p>
            <button
              onClick={handleCopyLink}
              className="mt-3 w-full py-2 text-sm font-semibold text-heritage-700 border border-heritage-300 rounded-xl hover:bg-heritage-100 transition-all"
            >
              {copied ? ta.copied : ta.copyLink}
            </button>
          </div>
        </div>
        <div className="bg-white/90 border border-heritage-100 rounded-2xl p-5 shadow-sm text-center">
          <p className="text-xs font-semibold text-heritage-500 uppercase tracking-[0.3em]">
            {ta.qrLabel}
          </p>
          <div className="mt-3 flex items-center justify-center">
            <img
              src={qrUrl}
              alt={`QR ${artifact.name}`}
              className="rounded-xl border border-heritage-200 bg-white"
              style={{ width: QR_SIZE, height: QR_SIZE }}
            />
          </div>
          <p className="mt-3 text-xs text-gray-500">{ta.qrScanNote}</p>
        </div>
      </div>

      {/* Blockchain badge */}
      {blockchain?.valid && (
        <div className="mt-3 flex items-center gap-2 text-xs text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
          {/* Icon Verified Checkmark */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-3.5 h-3.5 flex-shrink-0"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="m9 12 2 2 4-4" />
          </svg>

          <span className="font-medium">{ta.blockchainVerified}</span>

          <span className="ml-auto font-mono text-green-500 truncate max-w-[120px]">
            {blockchain.contractAddress}
          </span>
        </div>
      )}

      {/* Action */}
      {/* <div className="mt-8">
        {status === 'new' ? (
          <div className="text-center">
            <p className="text-gray-500 mb-5 text-sm">
              {ta.noOwnerText}
            </p>
            <button
              onClick={() => navigate(`/artifact/${tokenId}/upload`)}
              className="w-full py-4 bg-heritage-600 hover:bg-heritage-700 text-white font-bold text-lg rounded-2xl shadow-lg transition-all active:scale-95"
            >
              {ta.claimBtn}
            </button>
          </div>
        ) : (
          <div className="text-center">
            <div className="bg-white rounded-xl p-4 mb-5 shadow-sm border border-heritage-100">
              <p className="text-sm text-gray-500">{ta.ownerLabel}</p>
              <p className="font-semibold text-heritage-800">{ownership?.user_name}</p>
              {ownership?.nft_token_id && (
                <p className="text-xs text-heritage-500 mt-1 font-mono">{ownership.nft_token_id}</p>
              )}
              <p className="text-xs text-gray-400 mt-1">
                {ta.memoriesCount(memoriesCount)}
              </p>
            </div>
            <button
              onClick={() => navigate(`/artifact/${tokenId}/memories`)}
              className="w-full py-4 bg-heritage-600 hover:bg-heritage-700 text-white font-bold text-lg rounded-2xl shadow-lg transition-all active:scale-95"
            >
              {ta.viewMemoriesBtn}
            </button>
          </div>
        )} */}
      <div className="mt-8">
        {status === "new" ? (
          <div className="text-center">
            <p className="text-gray-500 mb-3 text-sm">
              {soldOut ? ta.soldOutText : ta.noOwnerText}
            </p>
            <p className="text-xs text-heritage-600 mb-5">
              Còn lại: {artifact.remaining_stock}/{artifact.total_supply}
            </p>
            <button
  onClick={() =>
    navigate(
      user ? `/artifact/${tokenId}/upload` : "/login",
      user
        ? undefined
        : { state: { from: `/artifact/${tokenId}/upload` } },
    )
  }
  disabled={soldOut || alreadyOwnedByCurrentUser}
  className="w-full py-4 bg-heritage-600 hover:bg-heritage-700 disabled:bg-heritage-300 disabled:cursor-not-allowed text-white font-bold text-lg rounded-2xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 group"
>
  {/* Icon động: Thay đổi dựa trên trạng thái sở hữu */}
  {alreadyOwnedByCurrentUser ? (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2.5" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className="w-6 h-6"
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ) : (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2.5" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className="w-6 h-6 group-hover:rotate-12 transition-transform"
    >
      <path d="M20 12v10H4V12" />
      <path d="M2 7h20v5H2z" />
      <path d="M12 22V7" />
      <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
      <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
    </svg>
  )}

  <span>{alreadyOwnedByCurrentUser ? ta.alreadyOwned : ta.claimBtn}</span>
</button>
          </div>
        ) : (
          <div className="text-center">
            <div className="bg-white rounded-xl p-5 mb-5 shadow-sm border border-heritage-100 flex items-center gap-4 text-left">
              {/* Thông tin chữ */}
              <div className="flex-1">
                <p className="text-xs text-gray-500 uppercase tracking-wider">
                  {ta.ownerLabel}
                </p>
                <p className="font-serif text-lg font-bold text-heritage-800 leading-tight">
                  {ownership?.user_name}
                </p>
                {ownership?.nft_token_id && (
                  <p className="text-[10px] text-heritage-500 mt-1 font-mono bg-heritage-50 px-2 py-0.5 rounded inline-block">
                    ID: {ownership.nft_token_id}
                  </p>
                )}
                <p className="text-xs text-gray-400 mt-2 flex items-center gap-1.5">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-3 h-3 text-heritage-400"
                  >
                    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
                    <path d="M5 3v4" />
                    <path d="M19 17v4" />
                    <path d="M3 5h4" />
                    <path d="M17 19h4" />
                  </svg>
                  <span>{ta.memoriesCount(memoriesCount)}</span>
                </p>
                <p className="text-xs text-heritage-600 mt-1">
                  Còn lại: {artifact.remaining_stock}/{artifact.total_supply}
                </p>
              </div>

              {/* QR Code Ký ức - Đã sửa lỗi dẫn về trang chủ */}
              <div className="shrink-0 flex flex-col items-center">
                <div
                  className={`p-1 bg-white border rounded-lg shadow-sm ${lastMemoryId ? "border-green-500 ring-2 ring-green-50" : "border-heritage-100"}`}
                >
                  <img
                    src={`${QR_BASE_URL}?size=100x100&data=${encodeURIComponent(memoryLink)}`}
                    alt="Memory QR"
                    className="w-16 h-16"
                  />
                </div>
                {lastMemoryId && (
                  <span className="text-[9px] text-green-600 font-bold mt-1 uppercase">
                    Mới tạo
                  </span>
                )}
              </div>
            </div>

            <button
              onClick={() => navigate(`/artifact/${tokenId}/memories`)}
              className="w-full py-4 bg-heritage-600 hover:bg-heritage-700 text-white font-bold text-base sm:text-lg rounded-2xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <span className="flex items-center gap-1.5">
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
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
                <span>{ta.viewMemoriesBtn}</span>
              </span>
            </button>
            <button
              onClick={() => navigate(`/artifact/${tokenId}/shared-memories`)}
              className="mt-3 w-full py-3 border border-heritage-300 text-heritage-700 font-semibold rounded-2xl flex items-center justify-center gap-2 hover:bg-heritage-50 hover:border-heritage-400 transition-all active:scale-[0.98] group"
            >
              
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5 text-heritage-600 group-hover:scale-110 transition-transform"
              >
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>

              <span>{ta.viewSharedMemoriesBtn}</span>
            </button>
            {!soldOut && !alreadyOwnedByCurrentUser && (
              <button
  onClick={() =>
    navigate(
      user ? `/artifact/${tokenId}/upload` : "/login",
      user
        ? undefined
        : { state: { from: `/artifact/${tokenId}/upload` } },
    )
  }
  className="mt-3 w-full py-3 border border-heritage-300 text-heritage-700 font-semibold rounded-2xl flex items-center justify-center gap-2 hover:bg-heritage-50 hover:border-heritage-400 transition-all active:scale-[0.98] group"
>
  {/* Icon Sparkles - Tạo cảm giác giá trị và đặc biệt */}
 <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2.5" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className="w-6 h-6 group-hover:rotate-12 transition-transform"
    >
      <path d="M20 12v10H4V12" />
      <path d="M2 7h20v5H2z" />
      <path d="M12 22V7" />
      <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
      <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
    </svg>

  <span>{ta.claimBtn}</span>
</button>
            )}
            {alreadyOwnedByCurrentUser && (
              <p className="mt-3 text-xs text-emerald-700 font-semibold">
                {ta.alreadyOwnedMessage(myOwnerships.length)}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
