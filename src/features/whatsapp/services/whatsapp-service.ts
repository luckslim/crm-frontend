import type {
  WhatsAppContactRequest,
  WhatsAppContactResult,
  WhatsAppErrorCode,
} from "../types/whatsapp-contact";

interface ChromeTab {
  id?: number;
  url?: string;
}

interface ChromeExtensionApi {
  tabs: {
    query(query: { active: boolean; lastFocusedWindow: boolean }): Promise<ChromeTab[]>;
    sendMessage(tabId: number, message: WhatsAppContactRequest): Promise<unknown>;
  };
}

declare const chrome: ChromeExtensionApi;

const errorCodes: WhatsAppErrorCode[] = [
  "WHATSAPP_NOT_OPEN",
  "BROWSER_API_UNAVAILABLE",
  "CONTENT_SCRIPT_UNAVAILABLE",
  "NO_CONVERSATION_SELECTED",
  "GROUP_CONVERSATION",
  "PHONE_NOT_FOUND",
  "EXTRACTION_FAILED",
];

function isErrorCode(value: unknown): value is WhatsAppErrorCode {
  return typeof value === "string" && errorCodes.some((code) => code === value);
}

function failure(error: WhatsAppErrorCode): WhatsAppContactResult {
  return { success: false, contact: null, error };
}

function isContactResult(value: unknown): value is WhatsAppContactResult {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Partial<WhatsAppContactResult>;
  if (typeof candidate.success !== "boolean") return false;
  if (candidate.error !== null && !isErrorCode(candidate.error)) {
    return false;
  }
  if (candidate.error === undefined) return false;
  if (candidate.success && candidate.error !== null) return false;
  if (!candidate.success && candidate.error === null) return false;
  if (candidate.contact === null) return !candidate.success;

  if (typeof candidate.contact !== "object") return false;
  const contact = candidate.contact;
  return (
    ("name" in contact && (typeof contact.name === "string" || contact.name === null)) &&
    ("phone" in contact &&
      (typeof contact.phone === "string" || contact.phone === null)) &&
    ("image" in contact && (typeof contact.image === "string" || contact.image === null))
  );
}

export async function getActiveWhatsAppContact(): Promise<WhatsAppContactResult> {
  if (typeof chrome === "undefined" || !chrome.tabs) {
    console.log("[WhatsApp] chrome.tabs indisponível.");
    return failure("BROWSER_API_UNAVAILABLE");
  }

  let tabs: ChromeTab[];
  try {
    tabs = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  } catch (error) {
    console.log("[WhatsApp] Falha ao buscar abas:", error);
    return failure("BROWSER_API_UNAVAILABLE");
  }

  console.log("[WhatsApp] Abas encontradas:", tabs);

  const whatsappTab = tabs.find((tab) => {
    if (!tab.url) return false;
    try {
      return new URL(tab.url).hostname === "web.whatsapp.com";
    } catch {
      return false;
    }
  });

  if (!whatsappTab?.id) return failure("WHATSAPP_NOT_OPEN");

  let response: unknown;
  try {
    response = await chrome.tabs.sendMessage(whatsappTab.id, {
      type: "WHATSAPP_GET_ACTIVE_CONTACT",
    });
  } catch (error) {
    console.log("[WhatsApp] Falha ao enviar mensagem ao content script:", error);
    return failure("CONTENT_SCRIPT_UNAVAILABLE");
  }

  console.log("[WhatsApp] Resposta do content script:", response);
  if (isContactResult(response)) {
    return response;
  }

  console.log("[WhatsApp] Resposta inválida do content script.");
  return failure("EXTRACTION_FAILED");
}
