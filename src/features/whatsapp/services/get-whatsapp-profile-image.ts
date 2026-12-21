interface ChromeTab {
  id?: number;
  url?: string;
}

interface ChromeProfileApi {
  tabs: {
    query(query?: {
      active?: boolean;
      lastFocusedWindow?: boolean;
    }): Promise<ChromeTab[]>;
    sendMessage(tabId: number, message: { type: "WHATSAPP_GET_PROFILE_IMAGE" }): Promise<unknown>;
  };
}

declare const chrome: ChromeProfileApi;

export async function getLoggedInWhatsAppProfileImage(): Promise<string | null> {
  if (typeof chrome === "undefined" || !chrome.tabs) return null;

  try {
    const tabs = await chrome.tabs.query({
      active: true,
      lastFocusedWindow: true,
    });
    const activeWhatsAppTab = tabs.find((tab) => {
      if (!tab.url) return false;
      try {
        return new URL(tab.url).hostname === "web.whatsapp.com";
      } catch {
        return false;
      }
    });

    const whatsappTab =
      activeWhatsAppTab ??
      (await chrome.tabs.query({})).find((tab) => {
        if (!tab.url) return false;
        try {
          return new URL(tab.url).hostname === "web.whatsapp.com";
        } catch {
          return false;
        }
      });

    if (!whatsappTab?.id) return null;

    const response = await chrome.tabs.sendMessage(whatsappTab.id, {
      type: "WHATSAPP_GET_PROFILE_IMAGE",
    });

    return typeof response === "string" ? response : null;
  } catch {
    return null;
  }
}
