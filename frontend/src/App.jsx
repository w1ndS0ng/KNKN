import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import HomePage from './pages/HomePage'
import ArtifactPage from './pages/ArtifactPage'
import UploadMemoryPage from './pages/UploadMemoryPage'
import ViewMemoriesPage from './pages/ViewMemoriesPage'

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-heritage-50 font-sans">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/artifact/:tokenId" element={<ArtifactPage />} />
          <Route path="/artifact/:tokenId/upload" element={<UploadMemoryPage />} />
          <Route path="/artifact/:tokenId/memories" element={<ViewMemoriesPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
