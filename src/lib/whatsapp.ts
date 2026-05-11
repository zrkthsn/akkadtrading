/**
 * Utility to handle WhatsApp redirection for inquiries.
 * Centralizes the phone number and formatting logic.
 */

export const WHATSAPP_PHONE_NUMBER = '96170994538';

/**
 * Opens WhatsApp with a pre-filled message.
 * @param message The message to send.
 */
export const openWhatsApp = (message: string) => {
  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encodedMessage}`;
  window.open(whatsappUrl, '_blank');
};

/**
 * Generates a default inquiry message for a product.
 * @param productName Name of the product.
 * @param productBrand Brand of the product.
 * @param url Optional URL to include in the message.
 */
export const getProductInquiryMessage = (productName: string, productBrand: string, url?: string) => {
  let message = `Hi! I'm interested in the ${productName} by ${productBrand}. Could you please provide me with more details, including pricing and availability?`;
  if (url) {
    message += `\n\nYou can view it here: ${url}`;
  }
  return message;
};
