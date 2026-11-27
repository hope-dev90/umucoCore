import React, { useState } from 'react';
import { Routes, Route, Navigate, useMatch, useParams } from 'react-router-dom';
import EcosystemShell from '../../components/ecosystem/EcosystemShell';
import TourismIntro from './TourismIntro';
import TourismDashboard from './TourismDashboard';
import SceneView from './SceneView';
import './tourism.css';

const INTRO_KEY = 'umuco.pref.tourismIntroSeen';
const introSeen = () => { try { return localStorage.getItem(INTRO_KEY) === '1'; } catch { return false; } };

// A fresh SceneView per scene, so challenge and selection state never leak between scenes.
function KeyedScene() {
  const { slug } = useParams();
  return <SceneView key={slug} />;
}

// The Tourism experience, mounted at /tourism/*.
export default function TourismApp() {
  const [showIntro, setShowIntro] = useState(() => !introSeen());
  const inScene = !!useMatch('/tourism/:slug');
  const closeIntro = () => {
    try { localStorage.setItem(INTRO_KEY, '1'); } catch { /* ignore */ }
    setShowIntro(false);
  };

  return (
    <EcosystemShell className="tourism" immersive={inScene}>
      {showIntro && !inScene && <TourismIntro onDone={closeIntro} />}
      <Routes>
        <Route index element={<TourismDashboard onReplayIntro={() => setShowIntro(true)} />} />
        <Route path=":slug" element={<KeyedScene />} />
        <Route path="*" element={<Navigate to="/tourism" replace />} />
      </Routes>
    </EcosystemShell>
  );
}
