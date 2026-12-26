/**
 * Donation (Pix) details. A random key ("chave aleatória") created only for
 * this site, so no CPF/e-mail/phone is published. The QR code at
 * `PIX_QR_PATH` is a static BR Code built from this key (merchant FERIADEX);
 * regenerate it if the key changes. No third-party service is involved.
 */
export const PIX_KEY = "9336bbbd-87ab-4cee-b479-bb6713cc7906";

/** Static QR code image (public/), encodes the BR Code for `PIX_KEY`. */
export const PIX_QR_PATH = "/images/pix-qr.svg";
