export interface WhatsAppContact {
  name: string | null;
  phone: string | null;
  image: string | null;
}

export type WhatsAppErrorCode =
  | "WHATSAPP_NOT_OPEN"
  | "CONTENT_SCRIPT_UNAVAILABLE"
  | "NO_CONVERSATION_SELECTED"
  | "EXTRACTION_FAILED";

export interface WhatsAppContactResult {
  success: boolean;
  contact: WhatsAppContact | null;
  error: WhatsAppErrorCode | null;
}

export interface WhatsAppContactRequest {
  type: "WHATSAPP_GET_ACTIVE_CONTACT";
}
