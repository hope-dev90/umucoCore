import logoUrl from '../../assets/brand/umuco-logo.svg';

export default function UmucoLogo({ size = 36, className = '' }) {
  return (
    <img
      src={logoUrl}
      alt=""
      width={size}
      height={size}
      className={`block shrink-0 rounded-full ${className}`}
    />
  );
}
