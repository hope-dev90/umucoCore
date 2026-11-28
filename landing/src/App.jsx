import { LanguageProvider } from './context/LanguageContext';
import LandingPage from './pages/LandingPage';

export default function App() {
  return (
    <LanguageProvider>
      <LandingPage />
    </LanguageProvider>
  );
}
