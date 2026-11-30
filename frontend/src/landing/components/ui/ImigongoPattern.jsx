/** Repeating Imigongo-style diamond pattern used as a subtle background texture. */
export default function ImigongoPattern({ id, color = '#8D493A', className = '' }) {
  return (
    <svg className={className} aria-hidden="true" width="100%" height="100%">
      <defs>
        <pattern id={id} width="56" height="56" patternUnits="userSpaceOnUse">
          <path d="M28 0 L56 28 L28 56 L0 28 Z" fill="none" stroke={color} strokeWidth="2" />
          <path d="M28 12 L44 28 L28 44 L12 28 Z" fill="none" stroke={color} strokeWidth="2" />
          <path d="M28 22 L34 28 L28 34 L22 28 Z" fill={color} />
          <path d="M0 0 L6 0 L0 6 Z M56 0 L50 0 L56 6 Z M0 56 L6 56 L0 50 Z M56 56 L50 56 L56 50 Z" fill={color} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
