import { person } from '@/content';

/** Opens a WhatsApp chat, or null while there is no number in content.ts. */
export const chatUrl = (text = '') => (person.whatsapp ? `https://wa.me/${person.whatsapp}${text && `?text=${encodeURIComponent(text)}`}` : null);

/** Where every "Ask for a free preview" button goes, with the first message already written. */
export const previewUrl = ({ message, subject }: { message: string; subject: string }) =>
  chatUrl(message) ?? `mailto:${person.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
