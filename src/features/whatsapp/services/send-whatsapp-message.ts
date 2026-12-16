import type {
  WhatsAppSendMessageRequest,
  WhatsAppSendMessageResponse,
} from "../types/whatsapp-message";

interface ChromeTab {
  id?: number;
  url?: string;
}

interface ChromeExtensionApi {
  tabs: {
    query(query: { active: boolean; lastFocusedWindow: boolean }): Promise<ChromeTab[]>;
    sendMessage(tabId: number, message: WhatsAppSendMessageRequest): Promise<unknown>;
  };
}

declare const chrome: ChromeExtensionApi;

function isSendMessageResponse(
  value: unknown,
): value is WhatsAppSendMessageResponse {
  if (typeof value !== "object" || value === null || !("success" in value)) {
    return false;
  }
  if (value.success === true) return true;
  return (
    value.success === false &&
    "error" in value &&
    typeof value.error === "string"
  );
}

export async function sendMessageToWhatsApp(message: string): Promise<void> {
  if (!message.trim()) {
    throw new Error("A mensagem está vazia.");
  }
  if (typeof chrome === "undefined" || !chrome.tabs) {
    throw new Error("A API da extensão não está disponível.");
  }

  const tabs = await chrome.tabs.query({
    active: true,
    lastFocusedWindow: true,
  });
  const whatsappTab = tabs.find((tab) => {
    if (!tab.url) return false;
    try {
      return new URL(tab.url).hostname === "web.whatsapp.com";
    } catch {
      return false;
    }
  });

  if (!whatsappTab?.id) {
    throw new Error("Abra o WhatsApp Web e selecione uma conversa.");
  }

  let response: unknown;
  try {
    response = await chrome.tabs.sendMessage(whatsappTab.id, {
      type: "WHATSAPP_SEND_MESSAGE",
      message,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      /could not establish connection|receiving end does not exist/i.test(
        error.message,
      )
    ) {
      throw new Error(
        "A extensão não está conectada à aba do WhatsApp Web. Recarregue essa aba e tente novamente.",
        { cause: error },
      );
    }
    throw error;
  }

  if (!isSendMessageResponse(response)) {
    throw new Error("Não foi possível comunicar com o WhatsApp Web.");
  }
  if (!response.success) {
    throw new Error(response.error);
  }
}
