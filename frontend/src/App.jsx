import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate,
} from "react-router-dom";
import HomePage from "./pages/HomePage";
import ArtifactPage from "./pages/ArtifactPage";
import UploadMemoryPage from "./pages/UploadMemoryPage";
import ViewMemoriesPage from "./pages/ViewMemoriesPage";
import SharedMemoriesPage from "./pages/SharedMemoriesPage";
import DisplayPage from "./pages/DisplayPage";
import LoginPage from "./pages/LoginPage";
import MyNftsPage from "./pages/MyNftsPage";
import { LanguageProvider } from "./LanguageContext";
import LanguageToggle from "./components/LanguageToggle";
import { AuthProvider, useAuth } from "./AuthContext";

function AuthBar() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  if (loading) return null;
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 flex flex-wrap justify-end gap-2 sm:gap-4 items-center">
  {user ? (
    <>
      {/* Link NFT của tôi */}
      <Link
        to="/my-nfts"
        className="text-sm flex items-center gap-1.5 border border-heritage-300 px-3 py-1.5 rounded-lg text-heritage-700 hover:bg-heritage-50 transition-colors group"
      >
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
        <span className="font-medium">NFT của tôi</span>
      </Link>

      {/* Thông tin User */}
      <div className="flex items-center gap-1.5 px-2 py-1 bg-heritage-100 rounded-full border border-heritage-200">
        <div className="w-5 h-5 rounded-full bg-heritage-600 flex items-center justify-center text-[10px] text-white">
          {user.username?.charAt(0).toUpperCase()}
        </div>
        <span className="text-sm font-semibold text-heritage-800 pr-1">
          {user.username}
        </span>
      </div>

      {/* Nút Đăng xuất */}
      <button
        onClick={() => {
          logout();
          navigate("/");
        }}
        className="text-sm flex items-center gap-1.5 border border-red-100 px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
      >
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
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" x2="9" y1="12" y2="12" />
        </svg>
        <span>Đăng xuất</span>
      </button>
    </>
  ) : (
    /* Nút Đăng nhập khi chưa có user */
    <Link
      to="/login"
      className="text-sm flex items-center gap-1.5 bg-heritage-600 px-4 py-2 rounded-xl text-white hover:bg-heritage-700 shadow-sm transition-all active:scale-95"
    >
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2.5" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        className="w-4 h-4"
      >
        <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
        <polyline points="10 17 15 12 10 7" />
        <line x1="15" x2="3" y1="12" y2="12" />
      </svg>
      <span className="font-bold">Đăng nhập</span>
    </Link>
  )}
</div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-heritage-50 font-sans">
            <LanguageToggle />
            <AuthBar />
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/artifact/:tokenId" element={<ArtifactPage />} />
              <Route
                path="/artifact/:tokenId/upload"
                element={<UploadMemoryPage />}
              />
              <Route
                path="/artifact/:tokenId/memories"
                element={<ViewMemoriesPage />}
              />
              <Route
                path="/artifact/:tokenId/shared-memories"
                element={<SharedMemoriesPage />}
              />
              <Route path="/my-nfts" element={<MyNftsPage />} />
              <Route path="/display" element={<DisplayPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}
