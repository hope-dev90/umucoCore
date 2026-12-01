import UmucoLogo from './UmucoLogo';
import './LogoLoader.css';

// Spinning UmucoCore logo shown while a dashboard or page is loading.
// fullScreen: covers the whole viewport (used before the user is known).
export default function LogoLoader({ label, size = 64, fullScreen = false }) {
  return (
    <div className={`logo-loader${fullScreen ? ' logo-loader--full' : ''}`} role="status" aria-live="polite">
      <UmucoLogo className="logo-loader__logo" style={{ width: size, height: size }} aria-hidden="true" />
      <span className={label ? 'logo-loader__label' : 'logo-loader__sr'}>{label || 'Loading…'}</span>
    </div>
  );
}
