import { extractActiveContact } from "./contact-extractor";
import type { WhatsAppContactRequest } from "../types/whatsapp-contact";

interface ChromeRuntime {
  onMessage: {
    addListener(
      listener: (
        message: unknown,
        sender: unknown,
        sendResponse: (response: unknown) => void,
      ) => boolean | void,
    ): void;
  };
}

declare const chrome: { runtime: ChromeRuntime };

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (
    typeof message === "object" &&
    message !== null &&
    "type" in message &&
    (message as WhatsAppContactRequest).type === "WHATSAPP_GET_ACTIVE_CONTACT"
  ) {
    console.log("[WhatsApp] Solicitação de contato recebida.");
    void extractActiveContact().then(
      (result) => {
        console.log("[WhatsApp] Contato extraído:", result);
        sendResponse(result);
      },
      () =>
        sendResponse({
          success: false,
          contact: null,
          error: "EXTRACTION_FAILED",
        }),
    );
    return true;
  }
});
