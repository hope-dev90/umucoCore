import React from 'react';
import EcosystemShell from '../../../components/ecosystem/EcosystemShell';
import SceneView from '../../tourism/SceneView';
import '../../tourism/tourism.css';

// The Geological & Mining Explorer opened from the Mining dashboard
// (/mining/explorer): same 3D scene as Tourism, but "Back" returns to Mining.
export default function Explorer3D() {
  return (
    <EcosystemShell className="tourism" immersive>
      <SceneView slug="geological-explorer" backTo="/mining" />
    </EcosystemShell>
  );
}
