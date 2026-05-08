import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import BackToHome from "../components/BackToHome";
import { claimArtifact, uploadMemories } from "../services/api";
import MemoryUploader from "../components/MemoryUploader";
import { useLanguage } from "../LanguageContext";
import { useAuth } from "../AuthContext";

export default function UploadMemoryPage() {
  const { tokenId } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user } = useAuth();
  const tu = t.upload;

  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    userName: "",
    userPhone: "",
    userEmail: "",
  });
  const [files, setFiles] = useState([]);
  const [caption, setCaption] = useState("");
  const [ownership, setOwnership] = useState(null);
  const [nft, setNft] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate("/login", {
        replace: true,
        state: { from: `/artifact/${tokenId}/upload` },
      });
    }
  }, [navigate, tokenId, user]);

  function handleFormChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleClaim(e) {
    e.preventDefault();
    setError(null);
    if (!form.userName.trim() || !form.userPhone.trim()) {
      setError(tu.namePhoneRequired);
      return;
    }
    setLoading(true);
    try {
      const result = await claimArtifact(tokenId, {
        userName: form.userName,
        userPhone: form.userPhone,
        userEmail: form.userEmail,
      });
      setOwnership(result.ownership);
      setNft(result.nft);
      setStep(1);
    } catch (err) {
      setError(err.response?.data?.error || tu.claimError);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpload(e) {
    e.preventDefault();
    setError(null);
    if (files.length === 0) {
      setError(tu.noFileError);
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      files.forEach((f) => formData.append("files", f));
      if (caption) formData.append("caption", caption);
      if (ownership?.id) formData.append("ownershipId", String(ownership.id));

      await uploadMemories(tokenId, formData);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.error || tu.uploadError);
    } finally {
      setLoading(false);
    }
  }

  async function handleSkipUpload() {
    setStep(2);
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Back */}
      <div className="mb-4 flex items-center gap-3">
        {/* Nút về trang chủ */}
        <BackToHome />

        {/* Dấu phân cách (tùy chọn - giúp giao diện thoáng hơn) */}
        <span className="text-heritage-200">/</span>

        {/* Nút quay lại trang Artifact */}
        <button
          onClick={() => navigate(`/artifact/${tokenId}`)}
          className="text-heritage-600 text-sm font-medium mb-0 flex items-center gap-1.5 hover:text-heritage-800 transition-colors group"
        >
          {/* Icon mũi tên quay lại tinh tế */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>

          <span>{tu.back}</span>
        </button>
      </div>

      <div className="text-center mb-8">
        <p className="text-xs text-heritage-500 uppercase tracking-widest font-semibold">
          {tu.pageLabel}
        </p>
        <div className="mt-2 h-0.5 w-20 bg-heritage-300 mx-auto rounded-full" />
        {user && (
          <p className="mt-3 text-sm text-heritage-700">
            Đăng nhập: {user.username}
          </p>
        )}
      </div>

      {/* Step indicator */}
      <div className="flex items-center justify-between mb-8">
        {tu.steps.map((label, i) => (
          <React.Fragment key={i}>
            <div className="flex flex-col items-center gap-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                  i <= step
                    ? "bg-heritage-600 text-white"
                    : "bg-heritage-100 text-heritage-400"
                }`}
              >
                {i < step ? "✓" : i + 1}
              </div>
              <span
                className={`text-xs ${i <= step ? "text-heritage-700" : "text-gray-400"}`}
              >
                {label}
              </span>
            </div>
            {i < tu.steps.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-2 ${i < step ? "bg-heritage-400" : "bg-heritage-100"}`}
              />
            )}
          </React.Fragment>
        ))}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Step 0 – User info */}
      {step === 0 && (
        <form
          onSubmit={handleClaim}
          className="space-y-4 bg-white/90 border border-heritage-100 rounded-3xl p-6 shadow-sm"
        >
          <h2 className="text-xl font-serif font-bold text-heritage-800 mb-2">
            {tu.step0Title}
          </h2>
          <p className="text-sm text-gray-500 mb-4">{tu.step0Desc}</p>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {tu.nameLabel} <span className="text-red-500">*</span>
            </label>
            <input
              name="userName"
              value={form.userName}
              onChange={handleFormChange}
              required
              placeholder={tu.namePlaceholder}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-heritage-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {tu.phoneLabel} <span className="text-red-500">*</span>
            </label>
            <input
              name="userPhone"
              value={form.userPhone}
              onChange={handleFormChange}
              required
              type="tel"
              placeholder={tu.phonePlaceholder}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-heritage-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {tu.emailLabel}
            </label>
            <input
              name="userEmail"
              value={form.userEmail}
              onChange={handleFormChange}
              type="email"
              placeholder="email@example.com"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-heritage-400"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-heritage-600 hover:bg-heritage-700 disabled:bg-heritage-300 text-white font-bold rounded-2xl shadow-md transition-all mt-2"
          >
            {loading ? tu.processing : tu.nextBtn}
          </button>
        </form>
      )}

      {/* Step 1 – Upload */}
      {step === 1 && (
        <form
          onSubmit={handleUpload}
          className="space-y-4 bg-white/90 border border-heritage-100 rounded-3xl p-6 shadow-sm"
        >
          <h2 className="text-xl font-serif font-bold text-heritage-800 mb-2">
            {tu.step1Title}
          </h2>
          <p className="text-sm text-gray-500 mb-4">{tu.step1Desc}</p>

          <MemoryUploader onFilesChange={setFiles} />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {tu.captionLabel}
            </label>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={3}
              placeholder={tu.captionPlaceholder}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-heritage-400 resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-heritage-600 hover:bg-heritage-700 disabled:bg-heritage-300 text-white font-bold rounded-2xl shadow-md transition-all"
          >
            {loading ? tu.uploading : tu.uploadBtn}
          </button>
          <button
            type="button"
            onClick={handleSkipUpload}
            className="w-full py-3 text-heritage-600 hover:text-heritage-800 text-sm font-medium"
          >
            {tu.skipBtn}
          </button>
        </form>
      )}

      {/* Step 2 – Done */}
      {step === 2 && (
        <div className="text-center py-6 bg-white/90 border border-heritage-100 rounded-3xl p-6 shadow-sm">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-serif font-bold text-heritage-800 mb-2">
            {tu.doneTitle}
          </h2>
          <p className="text-gray-600 mb-6">{tu.doneDesc}</p>

          {nft && (
            <div className="bg-heritage-50 border border-heritage-200 rounded-2xl p-5 mb-6 text-left">
              <p className="text-xs uppercase text-heritage-500 font-semibold mb-2 tracking-widest">
                {tu.nftLabel}
              </p>
              <p className="text-sm font-mono text-heritage-800 break-all">
                {nft.nftTokenId}
              </p>
              <p className="text-xs text-gray-400 mt-1 font-mono break-all">
                {nft.nftHash}
              </p>
            </div>
          )}

          <button
            onClick={() => navigate(`/artifact/${tokenId}/memories`)}
            className="w-full py-4 bg-heritage-600 hover:bg-heritage-700 text-white font-bold rounded-2xl shadow-md transition-all"
          >
            {tu.viewMemoriesBtn}
          </button>
        </div>
      )}
    </div>
  );
}
