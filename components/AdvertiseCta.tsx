'use client';
// WhatsApp button on the advertise page; mentions the spot when the visitor came from one (?spot=).
import { useSearchParams } from 'next/navigation';
import { waChat } from '@/lib/contact';
import { useDict } from './I18n';
import { WhatsAppIcon } from './Share';

export default function AdvertiseCta() {
  const t = useDict().advertise;
  const q = useSearchParams();
  const spot = q.get('spot')?.slice(0, 80) || undefined;
  const em = q.get('em')?.slice(0, 90) || undefined;
  const link = waChat(t.waMessage(spot, em));
  if (!link) return <p className="note">{t.noContact}</p>;
  return (
    <a className="btn wa big" href={link} target="_blank" rel="noopener">
      <WhatsAppIcon />{t.cta}
    </a>
  );
}
