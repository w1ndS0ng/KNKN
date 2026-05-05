import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import HomePage from './pages/HomePage'
import ArtifactPage from './pages/ArtifactPage'
import UploadMemoryPage from './pages/UploadMemoryPage'
import ViewMemoriesPage from './pages/ViewMemoriesPage'
import DisplayPage from './pages/DisplayPage'
import { LanguageProvider } from './LanguageContext'
import LanguageToggle from './components/LanguageToggle'

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-heritage-50 font-sans">
          <LanguageToggle />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/artifact/:tokenId" element={<ArtifactPage />} />
            <Route path="/artifact/:tokenId/upload" element={<UploadMemoryPage />} />
            <Route path="/artifact/:tokenId/memories" element={<ViewMemoriesPage />} />
            <Route path="/display" element={<DisplayPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </LanguageProvider>
  )
}
