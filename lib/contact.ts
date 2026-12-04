// How advertisers reach WindView. The WhatsApp number is in international format, digits only
// (country + area code + number), e.g. 5585999999999. Empty = the "talk to us" buttons are hidden.
export const WHATSAPP_NUMBER = '5511973701919';

/** wa.me link that opens a chat with WindView with a prefilled message. */
export const waChat = (text: string) => (WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}` : null);

/** wa.me link that lets the visitor pick any contact and share a message. */
export const waShare = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;

/** WindView on Instagram (handle without @). */
export const INSTAGRAM = 'windviewapp';
