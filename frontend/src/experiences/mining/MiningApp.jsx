import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './shared/contexts/AuthContext';
import { SavedProvider } from './lib/SavedContext';
import { EDITOR_ROLES } from './lib/roles';
import DashboardLayout from './dashboard/DashboardLayout';
import { MiningNewsPage } from './dashboard/MiningDashboard';
import { MiningHome, QuestsPage, QuestPage } from './dashboard/Quests';
import SavedPage from './dashboard/SavedPage';
import ModelsPage from './dashboard/ModelsPage';
import ContentPage from './dashboard/ContentPage';
import AuditPage from './dashboard/AuditPage';
import Minerals from './pages/Minerals';
import MineralDetail from './pages/MineralDetail';
import Rocks from './pages/Rocks';
import RockDetail from './pages/RockDetail';
import MapPage from './pages/MapPage';
import Geology from './pages/Geology';
import Mining from './pages/Mining';
import Learn from './pages/Learn';
import ArticleDetail from './pages/ArticleDetail';
import SearchPage from './pages/SearchPage';
import Explorer3D from './pages/Explorer3D';
import './mining.css';

function EditorRoute({ children }) {
  const { user } = useAuth();
  return EDITOR_ROLES.includes(user?.role) ? children : <Navigate to="/mining" replace />;
}

// The Mining experience (formerly Mining.UmucoCore.rw), mounted at /mining/*.
export default function MiningApp() {
  return (
    <SavedProvider>
      <Routes>
        <Route path="explorer" element={<Explorer3D />} />
        <Route element={<DashboardLayout />}>
          <Route index element={<MiningHome />} />
          <Route path="quests" element={<QuestsPage />} />
          <Route path="quests/:id" element={<QuestPage />} />
          <Route path="news" element={<MiningNewsPage />} />
          <Route path="saved" element={<SavedPage />} />
          <Route path="models" element={<ModelsPage />} />
          <Route path="minerals" element={<Minerals />} />
          <Route path="minerals/:slug" element={<MineralDetail />} />
          <Route path="rocks" element={<Rocks />} />
          <Route path="rocks/:slug" element={<RockDetail />} />
          <Route path="map" element={<MapPage />} />
          <Route path="geology" element={<Geology />} />
          <Route path="industry" element={<Mining />} />
          <Route path="learn" element={<Learn />} />
          <Route path="articles/:slug" element={<ArticleDetail />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="content" element={<EditorRoute><ContentPage /></EditorRoute>} />
          <Route path="audit" element={<EditorRoute><AuditPage /></EditorRoute>} />
          <Route path="*" element={<Navigate to="/mining" replace />} />
        </Route>
      </Routes>
    </SavedProvider>
  );
}
