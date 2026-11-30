// Path: lib/contact.ts

// Owner & Site Configuration
export const CONTACT_EMAIL = "officialsafebase@gmail.com";
// The apex domain is the primary canonical host for MifiTech.
export const SITE_URL = 'https://mifitech.top';

// WhatsApp Configuration
export const WHATSAPP_NUMBER = '2349067859200';
export const WHATSAPP_DISPLAY = '+234 906 785 9200';
export const whatsappLink = (text: string) => 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);