/**
 * Helper untuk generate URL WhatsApp API.
 * Mendukung nomor WA dinamis dari `site_settings` D1 dengan fallback default.
 */
export const WHATSAPP_NUMBER = "6285179986415";

export const DEFAULT_CONSULTATION_MESSAGE =
  "Halo tim HAKASA, saya ingin konsultasi mengenai layanan Anda.";

function normalizePhone(phoneNumber?: string): string {
  const digits = (phoneNumber || WHATSAPP_NUMBER).replace(/\D/g, "");
  if (!digits) return WHATSAPP_NUMBER;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return digits;
}

export function buildWhatsAppUrl(
  message: string,
  phoneNumber: string = WHATSAPP_NUMBER,
): string {
  return `https://wa.me/${normalizePhone(phoneNumber)}?text=${encodeURIComponent(
    message,
  )}`;
}

export const DEFAULT_CONSULTATION_URL = buildWhatsAppUrl(
  DEFAULT_CONSULTATION_MESSAGE,
);

export function buildServiceConsultationUrl(
  serviceTitle: string,
  phoneNumber: string = WHATSAPP_NUMBER,
): string {
  return buildWhatsAppUrl(
    `Halo tim HAKASA, saya ingin konsultasi mengenai layanan ${serviceTitle}.`,
    phoneNumber,
  );
}
