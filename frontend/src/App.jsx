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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 flex flex-wrap justify-end gap-2 sm:gap-3 items-center">
      {user ? (
        <>
          <Link
            to="/my-nfts"
            className="text-sm border border-heritage-300 px-3 py-1 rounded-lg text-heritage-700"
          >
            NFT của tôi
          </Link>
          <span className="text-sm text-heritage-700">👤 {user.username}</span>
          <button
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="text-sm border border-heritage-300 px-3 py-1 rounded-lg text-heritage-700"
          >
            Đăng xuất
          </button>
        </>
      ) : (
        <Link
          to="/login"
          className="text-sm border border-heritage-300 px-3 py-1 rounded-lg text-heritage-700"
        >
          Đăng nhập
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
