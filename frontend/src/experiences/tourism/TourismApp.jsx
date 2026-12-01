import React, { useState } from 'react';
import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import EcosystemShell from '../../components/ecosystem/EcosystemShell';
import TourismIntro from './TourismIntro';
import TourismLayout from './TourismLayout';
import TourismHome from './TourismHome';
import { DestinationList, DestinationDetail } from './TourismDestinations';
import SceneView from './SceneView';
import { sceneBySlug } from './scenes';
import './tourism.css';

const INTRO_KEY = 'umuco.pref.tourismIntroSeen';
const introSeen = () => { try { return localStorage.getItem(INTRO_KEY) === '1'; } catch { return false; } };

// A 3D scene fills the screen under the slim ecosystem bar. A fresh SceneView
// per scene, so challenge and selection state never leak between scenes.
function ScenePage() {
  const { slug } = useParams();
  if (!sceneBySlug(slug)) return <Navigate to="/tourism" replace />;
  return (
    <EcosystemShell className="tourism" immersive>
      <SceneView key={slug} />
    </EcosystemShell>
  );
}

// The Tourism experience, mounted at /tourism/*. The dashboard pages use the
// same sidebar shell as Education and Mining.
export default function TourismApp() {
  const [showIntro, setShowIntro] = useState(() => !introSeen());
  const closeIntro = () => {
    try { localStorage.setItem(INTRO_KEY, '1'); } catch { /* ignore */ }
    setShowIntro(false);
  };

  return (
    <Routes>
      <Route element={<TourismLayout />}>
        <Route index element={(
          <>
            {showIntro && <TourismIntro onDone={closeIntro} />}
            <TourismHome onReplayIntro={() => setShowIntro(true)} />
          </>
        )} />
        <Route path="destinations" element={<DestinationList />} />
        <Route path="destinations/:slug" element={<DestinationDetail />} />
      </Route>
      <Route path=":slug" element={<ScenePage />} />
      <Route path="*" element={<Navigate to="/tourism" replace />} />
    </Routes>
  );
}
