import React from 'react';
import { LanguageProvider } from '../landing/context/LanguageContext';
import LandingPage from '../landing/pages/LandingPage';
import '../landing/styles/landing.css';

// Public home page ("/"). The page itself lives in src/landing.
export default function Landing() {
  return (
    <div className="umuco-landing">
      <LanguageProvider>
        <LandingPage />
      </LanguageProvider>
    </div>
  );
}
