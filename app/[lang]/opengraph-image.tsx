import { ImageResponse } from 'next/og';
import { OgLogo, ogFonts } from '@/lib/og-logo';

// Preview image for shared links (WhatsApp, Instagram, X…) of the home and list pages.
// Only the logo, centered: chat apps crop the sides (WhatsApp shows roughly the middle square).
export const alt = 'WindView';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(150deg, #1B7F9E 0%, #0C3A4A 70%, #061318 100%)' }}>
        <OgLogo size={150} />
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
