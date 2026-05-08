import React, { useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";
import { useLanguage } from "../LanguageContext";
import BackToHome from "../components/BackToHome";

const SOCKET_URL = import.meta.env.VITE_API_URL || "";

function ArtifactDisplay({ artifact, status, lang }) {
  const description =
    lang === "en"
      ? artifact.description_en || artifact.description
      : artifact.description;
  const culturalInfo =
    lang === "en"
      ? artifact.cultural_info_en || artifact.cultural_info
      : artifact.cultural_info;

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-2xl mx-auto animate-fade-in">
      {artifact.image_url && (
        <img
          src={artifact.image_url}
          alt={artifact.name}
          className="w-full max-h-72 object-cover rounded-3xl shadow-xl border border-heritage-200"
          onError={(e) => {
            e.target.style.display = "none";
          }}
        />
      )}
      <div className="bg-white/90 border border-heritage-100 rounded-3xl shadow-md p-8 w-full">
        <h2 className="text-3xl font-serif font-bold text-heritage-800 mb-2">
          {artifact.name}
        </h2>
        {artifact.location && (
          <p className="text-sm text-heritage-500 mb-4 flex items-center gap-1">
            <span>📍</span> {artifact.location}
          </p>
        )}
        {description && (
          <p className="text-gray-700 leading-relaxed mb-4">{description}</p>
        )}
        {culturalInfo && (
          <div className="bg-heritage-50 border border-heritage-200 rounded-2xl p-4">
            <p className="text-sm text-gray-600 leading-relaxed">
              {culturalInfo}
            </p>
          </div>
        )}
        {status === "owned" && (
          <p className="mt-4 text-xs text-emerald-600 font-semibold uppercase tracking-widest">
            ✅ {lang === "en" ? "Registered" : "Đã được ghi danh"}
          </p>
        )}
      </div>
    </div>
  );
}

export default function DisplayPage() {
  const { lang, t } = useLanguage();
  const td = t.display;
  const [artifact, setArtifact] = useState(null);
  const [status, setStatus] = useState(null);
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ["websocket", "polling"] });
    socketRef.current = socket;

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    socket.on("artifact:viewed", ({ artifact, status }) => {
      setArtifact(artifact);
      setStatus(status);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12 bg-heritage-50">
      <div className="w-full max-w-6xl px-6 mb-6">
        <BackToHome />
      </div>
      {/* Header */}
      <div className="text-center mb-10">
        <p className="text-xs font-semibold text-heritage-500 uppercase tracking-[0.4em] mb-1">
          {td.displayLabel}
        </p>
        <h1 className="text-4xl font-serif font-bold text-heritage-900">
          {td.displayTitle}
        </h1>
        <p className="mt-2 text-sm text-heritage-600">{td.displaySubtitle}</p>
        <div
          className="mt-3 inline-flex items-center gap-2 text-xs px-3 py-1 rounded-full border font-semibold"
          style={{
            backgroundColor: connected ? "#f0fdf4" : "#fef9f0",
            borderColor: connected ? "#86efac" : "#fcd34d",
            color: connected ? "#16a34a" : "#92400e",
          }}
        >
          <span
            className={`w-2 h-2 rounded-full ${connected ? "bg-green-500 animate-pulse" : "bg-amber-400"}`}
          />
          {connected ? td.connected : td.disconnected}
        </div>
      </div>

      {/* Content */}
      {artifact ? (
        <ArtifactDisplay artifact={artifact} status={status} lang={lang} />
      ) : (
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="text-7xl">📷</div>
          <p className="text-xl font-semibold text-heritage-700">
            {td.waitingTitle}
          </p>
          <p className="text-sm text-heritage-500 max-w-sm">{td.waitingDesc}</p>
        </div>
      )}
    </div>
  );
}
