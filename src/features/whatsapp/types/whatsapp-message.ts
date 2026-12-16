export interface WhatsAppSendMessageRequest {
  type: "WHATSAPP_SEND_MESSAGE";
  message: string;
}

export type WhatsAppSendMessageResponse =
  | { success: true }
  | { success: false; error: string };
