// The WindView mark (kite over a wave) and wordmark for link-preview images (next/og).
// Same drawing as the header logo in components/SiteHeader.tsx, in white for dark backgrounds.
export function OgLogo({ size }: { size: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.28 }}>
      <svg width={size * 1.15} height={size * 1.15} viewBox="0 0 32 32">
        <path d="M4 12C7 5 17 1.5 28 4c-6 2-11 6-14 12z" fill="#FF6E3A" />
        <path d="M14 16 22 29" stroke="#fff" strokeWidth="1.4" fill="none" />
        <path d="M2 27q4-3 8 0t8 0 8 0 6 0" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      </svg>
      <div style={{ display: 'flex', fontSize: size, letterSpacing: -size * 0.02, color: '#fff' }}>
        Wind<span style={{ color: '#FF6E3A' }}>View</span>
      </div>
    </div>
  );
}
