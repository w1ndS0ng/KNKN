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
  const [qrSaved, setQrSaved] = useState(false);
  const copyTimeoutRef = useRef(null);
  const saveQrTimeoutRef = useRef(null);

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
      if (saveQrTimeoutRef.current) {
        clearTimeout(saveQrTimeoutRef.current);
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

  async function handleSaveQR() {
    try {
      const response = await fetch(qrUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `artifact-${tokenId}-qr-code.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setQrSaved(true);
      if (saveQrTimeoutRef.current) {
        clearTimeout(saveQrTimeoutRef.current);
      }
      saveQrTimeoutRef.current = setTimeout(() => setQrSaved(false), 2000);
    } catch (err) {
      console.error("Failed to save QR code:", err);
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
        <div className="bg-white/90 border border-heritage-100 rounded-3xl p-6 shadow-sm backdrop-blur-sm transition-all hover:shadow-md">
          <p className="text-[10px] font-bold text-heritage-400 uppercase tracking-[0.3em] mb-1">
            {ta.activateLabel}
          </p>
          <h2 className="text-xl font-serif font-bold text-heritage-800">
            {ta.activateTitle}
          </h2>

          <ul className="mt-5 space-y-4 text-sm text-gray-600">
            {/* NFC Instruction */}
            <li className="flex gap-3 items-start group/item">
              <div className="p-2 bg-heritage-50 rounded-xl text-heritage-600 group-hover/item:bg-heritage-600 group-hover/item:text-white transition-colors">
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
                  <path d="M12 20h.01" />
                  <path d="M7 15.628a6 6 0 1 1 10 0" />
                  <path d="M2 11a10 10 0 1 1 20 0" />
                </svg>
              </div>
              <span className="leading-relaxed py-1">{ta.nfcInstruction}</span>
            </li>

            {/* QR Instruction */}
            <li className="flex gap-3 items-start group/item">
              <div className="p-2 bg-heritage-50 rounded-xl text-heritage-600 group-hover/item:bg-heritage-600 group-hover/item:text-white transition-colors">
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
                  <rect width="18" height="18" x="3" y="3" rx="2" />
                  <path d="M7 7h.01" />
                  <path d="M17 7h.01" />
                  <path d="M7 17h.01" />
                  <path d="M17 17h.01" />
                </svg>
              </div>
              <span className="leading-relaxed py-1">{ta.qrInstruction}</span>
            </li>
          </ul>

          {/* Link & Copy Section */}
          <div className="mt-6 bg-heritage-50/50 border border-heritage-100 rounded-2xl p-4 transition-all group/link hover:border-heritage-300">
            <div className="flex justify-between items-center mb-2">
              <p className="text-[10px] uppercase text-heritage-500 font-bold tracking-widest">
                {ta.linkLabel}
              </p>
              {copied && (
                <span className="text-[10px] text-green-600 font-bold flex items-center gap-1 animate-fade-in">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    className="w-3 h-3"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  SUCCESS
                </span>
              )}
            </div>

            <p className="font-mono text-xs text-heritage-700 break-all leading-tight bg-white p-2 rounded-lg border border-heritage-100 shadow-inner">
              {artifactUrl}
            </p>

            <button
              onClick={handleCopyLink}
              className={`mt-3 w-full py-2.5 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${
                copied
                  ? "bg-green-600 text-white shadow-lg shadow-green-100"
                  : "bg-heritage-700 text-white hover:bg-heritage-800 shadow-md shadow-heritage-100 active:scale-95"
              }`}
            >
              {!copied && (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="w-4 h-4"
                >
                  <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                  <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                </svg>
              )}
              {copied ? ta.copied : ta.copyLink}
            </button>
          </div>
        </div>
        <div className="bg-white/90 border border-heritage-100 rounded-3xl p-6 shadow-sm text-center relative overflow-hidden group hover:shadow-md transition-all">
          {/* Nhãn phía trên */}
          <p className="text-[10px] font-bold text-heritage-400 uppercase tracking-[0.3em] mb-4">
            {ta.qrLabel}
          </p>

          <div className="relative inline-block group/qr">
            {/* Các góc trang trí bao quanh QR */}
            <div className="absolute -top-2 -left-2 w-4 h-4 border-t-2 border-l-2 border-heritage-300 rounded-tl-sm transition-all group-hover/qr:-top-3 group-hover/qr:-left-3" />
            <div className="absolute -top-2 -right-2 w-4 h-4 border-t-2 border-r-2 border-heritage-300 rounded-tr-sm transition-all group-hover/qr:-top-3 group-hover/qr:-right-3" />
            <div className="absolute -bottom-2 -left-2 w-4 h-4 border-b-2 border-l-2 border-heritage-300 rounded-bl-sm transition-all group-hover/qr:-bottom-3 group-hover/qr:-left-3" />
            <div className="absolute -bottom-2 -right-2 w-4 h-4 border-b-2 border-r-2 border-heritage-300 rounded-br-sm transition-all group-hover/qr:-bottom-3 group-hover/qr:-right-3" />

            {/* Container mã QR */}
            <div className="p-2 bg-white rounded-2xl border border-heritage-100 shadow-inner relative z-10">
              <img
                src={qrUrl}
                alt={`QR ${artifact.name}`}
                className="rounded-lg mix-blend-multiply transition-opacity group-hover/qr:opacity-90"
                style={{ width: QR_SIZE, height: QR_SIZE }}
              />

              {/* Hiệu ứng quét (Scanline) chạy qua khi hover */}
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-heritage-500/10 to-transparent h-1/2 w-full -translate-y-full group-hover/qr:animate-scan-slow pointer-events-none" />
            </div>
          </div>

          {/* Ghi chú phía dưới */}
          <div className="mt-6 flex flex-col items-center gap-2">
            <button
              onClick={handleSaveQR}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full border transition-all ${
                qrSaved
                  ? "bg-green-50 border-green-300 text-green-700"
                  : "bg-heritage-50 border-heritage-100 text-heritage-700 hover:bg-heritage-100 hover:border-heritage-200 active:scale-95"
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                className="w-3 h-3"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" x2="12" y1="3" y2="15" />
              </svg>
              <span
                className={`text-[11px] font-bold uppercase tracking-wider transition-all duration-300 flex items-center gap-1 ${
                  qrSaved
                    ? "text-green-600 scale-105"
                    : "text-heritage-700 group-hover:text-heritage-900"
                }`}
              >
                {qrSaved && (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-3 h-3 animate-in zoom-in duration-300"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
                {qrSaved ? "Saved" : "Save QR"}
              </span>
            </button>
            <p className="text-[11px] text-gray-500 max-w-[180px] leading-relaxed italic">
              {ta.qrScanNote}
            </p>
          </div>
        </div>
      </div>
      {blockchain?.valid && (
  <div className="mt-4 flex items-center gap-3 text-[11px] text-green-800 bg-green-50/50 border border-green-100 rounded-xl px-4 py-2.5 transition-all hover:bg-green-50">
    {/* Icon Verified - Tinh chỉnh stroke và màu sắc */}
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-4 h-4 text-green-600 flex-shrink-0"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>

    {/* Label - Chuyển sang Bold và Uppercase nhẹ để tăng tính trang trọng */}
    <span className="font-bold uppercase tracking-wider">
      {ta.blockchainVerified}
    </span>

    {/* Address - Tối ưu font mono và màu sắc mờ hơn một chút */}
    <span className="ml-auto font-mono text-[10px] text-green-600/70 bg-white/50 px-2 py-0.5 rounded border border-green-100/50 truncate max-w-[140px]">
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
              {ta.remainingLabel} {artifact.remaining_stock}/
              {artifact.total_supply}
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

              <span>
                {alreadyOwnedByCurrentUser ? ta.alreadyOwned : ta.claimBtn}
              </span>
            </button>
          </div>
        ) : (
          <div className="text-center">
            <div className="bg-white rounded-xl p-5 mb-5 shadow-sm border border-heritage-100 flex items-center gap-4 text-left">
              {/* Thông tin chữ */}
              <div className="flex-1 space-y-3">
                {/* Khu vực thông tin Owner */}
                <div>
                  <p className="text-[10px] font-bold text-heritage-400 uppercase tracking-[0.2em] mb-1">
                    {ta.ownerLabel}
                  </p>
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif text-xl font-bold text-heritage-900 leading-tight">
                      {ownership?.user_name || "Chưa có chủ sở hữu"}
                    </h3>
                    {/* Badge xác thực nhỏ */}
                    {ownership?.user_name && (
                      <div className="bg-blue-50 text-blue-600 rounded-full p-0.5">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className="w-3.5 h-3.5"
                        >
                          <path
                            fillRule="evenodd"
                            d="M8.603 3.799A4.49 4.49 0 0 1 12 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 0 1 3.498 1.307 4.491 4.491 0 0 1 1.307 3.497A4.49 4.49 0 0 1 21.75 12a4.49 4.49 0 0 1-1.549 3.397 4.491 4.491 0 0 1-1.307 3.497 4.491 4.491 0 0 1-3.497 1.307A4.49 4.49 0 0 1 12 21.75a4.49 4.49 0 0 1-3.397-1.549 4.491 4.491 0 0 1-3.498-1.306 4.491 4.491 0 0 1-1.307-3.498A4.49 4.49 0 0 1 2.25 12c0-1.357.6-2.573 1.549-3.397a4.49 4.49 0 0 1 1.307-3.497 4.49 4.49 0 0 1 3.497-1.307Zm7.007 6.387a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                    )}
                  </div>

                  {ownership?.nft_token_id && (
                    <div className="flex items-center gap-1.5 mt-2">
                      <span className="text-[9px] font-bold text-heritage-300 uppercase">
                        Token
                      </span>
                      <code className="text-[10px] text-heritage-600 font-mono bg-heritage-50 px-2 py-0.5 rounded border border-heritage-100/50">
                        #{ownership.nft_token_id.substring(0, 10)}...
                      </code>
                    </div>
                  )}
                </div>

                {/* Chỉ số ký ức và Số lượng còn lại */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 border-t border-heritage-50">
                  {/* Memories Count */}
                  <div className="flex items-center gap-1.5 px-2 py-1 bg-amber-50/50 rounded-lg border border-amber-100/50">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-3.5 h-3.5 text-amber-600"
                    >
                      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
                    </svg>
                    <span className="text-xs font-semibold text-amber-800">
                      {ta.memoriesCount(memoriesCount)}
                    </span>
                  </div>

                  {/* Remaining Stock */}
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                    <p className="text-xs font-medium text-heritage-600">
                      {ta.remainingLabel}{" "}
                      <span className="font-bold">
                        {artifact.remaining_stock}
                      </span>
                      /{artifact.total_supply}
                    </p>
                  </div>
                </div>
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
