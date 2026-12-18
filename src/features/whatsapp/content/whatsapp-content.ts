import { extractActiveContact } from "./contact-extractor";
import type { WhatsAppContactRequest } from "../types/whatsapp-contact";
import type {
  WhatsAppSendMessageRequest,
  WhatsAppSendMessageResponse,
} from "../types/whatsapp-message";
import { contactSelectors } from "./contact-selectors";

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
    message.type === "WHATSAPP_GET_PROFILE_IMAGE"
  ) {
    const isInstitutionalImage = (src: string) =>
      /meta|facebook|static\.whatsapp|rsrc\.php/i.test(src);

    const chatListHeader =
      document.querySelector<HTMLElement>(
        '[data-testid="chatlist-header"]',
      );
    const ownProfileElements = Array.from(
      document.querySelectorAll<HTMLElement>(
        '[data-testid="default-user"], [data-testid="user"], [aria-label="Perfil"], [aria-label="Profile"]',
      ),
    );

    const candidates = [
      ...(chatListHeader
        ? Array.from(chatListHeader.querySelectorAll<HTMLImageElement>("img[src]"))
        : []),
      ...ownProfileElements.flatMap((element) => {
        if (element instanceof HTMLImageElement && element.src) return [element];
        return Array.from(element.querySelectorAll<HTMLImageElement>("img[src]"));
      }),
    ];

    const profileImage = candidates.find(
      (image) =>
        image.src.includes("pps.whatsapp.net") &&
        !isInstitutionalImage(image.src),
    );
    const fallbackProfileImage = candidates.find(
      (image) => !isInstitutionalImage(image.src),
    );

    sendResponse(profileImage?.src ?? fallbackProfileImage?.src ?? null);
    return;
  }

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

  if (
    typeof message === "object" &&
    message !== null &&
    "type" in message &&
    message.type === "WHATSAPP_SEND_MESSAGE" &&
    "message" in message &&
    typeof message.message === "string"
  ) {
    void insertAndSendMessage(message.message).then(
      sendResponse,
      (error: unknown) =>
        sendResponse({
          success: false,
          error:
            error instanceof Error
              ? error.message
              : "Não foi possível enviar a mensagem.",
        } satisfies WhatsAppSendMessageResponse),
    );
    return true;
  }
});

async function insertAndSendMessage(
  message: WhatsAppSendMessageRequest["message"],
): Promise<WhatsAppSendMessageResponse> {
  const chatRoot = document.querySelector<HTMLElement>(
    contactSelectors.chatRoot,
  );
  if (!chatRoot) {
    return {
      success: false,
      error: "Nenhuma conversa aberta no WhatsApp Web.",
    };
  }

  const composer = chatRoot.querySelector<HTMLElement>(
    contactSelectors.messageComposer,
  );
  if (!composer) {
    return {
      success: false,
      error: "Nenhuma conversa aberta no WhatsApp Web.",
    };
  }

  composer.focus();
  document.execCommand("selectAll");
  if (!document.execCommand("insertText", false, message)) {
    return {
      success: false,
      error: "Não foi possível inserir a mensagem no campo de texto.",
    };
  }

  const sendButton = await waitForSendButton(chatRoot);
  if (!sendButton) {
    return {
      success: false,
      error: "O botão de envio do WhatsApp Web não foi encontrado.",
    };
  }

  (sendButton.closest("button") ?? sendButton).click();
  return { success: true };
}

function waitForSendButton(chatRoot: HTMLElement): Promise<HTMLElement | null> {
  return new Promise((resolve) => {
    let timeoutId = 0;
    const observer = new MutationObserver(checkForSendButton);

    function finish(button: HTMLElement | null) {
      observer.disconnect();
      window.clearTimeout(timeoutId);
      resolve(button);
    }

    function checkForSendButton() {
      const button = chatRoot.querySelector<HTMLElement>(
        contactSelectors.sendMessageButton,
      );
      if (button) finish(button);
    }

    timeoutId = window.setTimeout(() => finish(null), 1500);
    observer.observe(chatRoot, {
      attributes: true,
      childList: true,
      characterData: true,
      subtree: true,
    });
    checkForSendButton();
  });
}
