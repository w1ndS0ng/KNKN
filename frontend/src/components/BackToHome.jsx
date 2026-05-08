import React from "react";
import { useNavigate } from "react-router-dom";

export default function BackToHome({ className = "" }) {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => navigate("/")}
      className={`text-heritage-600 text-sm font-medium hover:text-heritage-800 flex items-center gap-2 ${className}`}
    >
      <span className="text-base">🏠</span>
      <span>Trang chủ</span>
    </button>
  );
}
