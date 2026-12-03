import { ImageResponse } from 'next/og';
import { OgLogo, ogFonts } from '@/lib/og-logo';
import { getSpot } from '@/lib/spots';

// Preview image when a spot page is shared: the WindView logo, big and centered like the home
// preview, with the spot name below. Everything stays in the middle because chat apps crop the sides.
export const alt = 'WindView';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const name = getSpot(id)?.name;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 28, background: 'linear-gradient(150deg, #1B7F9E 0%, #0C3A4A 70%, #061318 100%)' }}>
        <OgLogo size={130} />
        {name && (
          <div style={{ display: 'flex', fontFamily: 'Archivo Display', fontWeight: 800, fontSize: 64, color: '#fff', opacity: 0.92, textAlign: 'center', maxWidth: 1000 }}>
            {name}
          </div>
        )}
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
