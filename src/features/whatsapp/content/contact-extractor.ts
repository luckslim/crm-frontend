import { contactSelectors } from "./contact-selectors";
import type {
  WhatsAppContact,
  WhatsAppContactResult,
} from "../types/whatsapp-contact";

function normalizePhone(value: string): string | null {
  const internationalNumber = value.match(/\+\s*[\d\s().-]{7,}/)?.[0];
  if (!internationalNumber) return null;

  const digits = internationalNumber.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

function getPhone(header: HTMLElement): string | null {
  const phoneLink = header.querySelector<HTMLAnchorElement>(
    contactSelectors.phoneLinks,
  );
  const linkedPhone = phoneLink?.getAttribute("href")?.replace(/^tel:/i, "");
  if (linkedPhone) {
    const normalized = normalizePhone(linkedPhone);
    if (normalized) return normalized;
  }

  const phoneFromHeader = normalizePhone(header.innerText);
  if (phoneFromHeader) return phoneFromHeader;

  const labeledValues = Array.from(header.querySelectorAll<HTMLElement>(
    "[aria-label], [title]",
  )).flatMap((element) => [
    element.getAttribute("aria-label") ?? "",
    element.getAttribute("title") ?? "",
  ]);

  for (const value of labeledValues) {
    const normalized = normalizePhone(value);
    if (normalized) return normalized;
  }

  return null;
}

function getName(header: HTMLElement): string | null {
  const info = header.matches(contactSelectors.conversationInfo)
    ? header
    : header.querySelector<HTMLElement>(contactSelectors.conversationInfo);
  const nameElement = info?.querySelector<HTMLElement>(contactSelectors.contactName)
    ?? header.querySelector<HTMLElement>(contactSelectors.contactName);
  const name =
    nameElement?.getAttribute("title")?.trim() ||
    nameElement?.innerText.trim() ||
    (info ?? header).innerText.split("\n").map((line) => line.trim()).find(Boolean);

  return name || null;
}

function getImage(header: HTMLElement, name: string | null): string | null {
  const imageRoot = header.matches(contactSelectors.conversationInfo)
    ? header
    : header.querySelector<HTMLElement>(contactSelectors.conversationInfo) ?? header;
  const images = Array.from(imageRoot.querySelectorAll<HTMLImageElement>(contactSelectors.images));
  const contactImage =
    (name
      ? images.find((image) => image.alt.trim() === name)
      : undefined) ?? images[0];
  const imageUrl = contactImage?.currentSrc || contactImage?.src;

  return imageUrl && !imageUrl.startsWith("data:") ? imageUrl : null;
}

function hasGroupIndicator(header: HTMLElement): boolean {
  return contactSelectors.groupIndicators.some((selector) =>
    header.querySelector(selector),
  );
}

function findContactInfoPanel(name: string): HTMLElement | null {
  for (const selector of contactSelectors.contactInfoPanels) {
    const panels = document.querySelectorAll<HTMLElement>(selector);
    for (const panel of panels) {
      if (panel.getClientRects().length === 0) continue;
      const lines = panel.innerText.split("\n").map((line) => line.trim());
      if (lines.includes(name)) return panel;
    }
  }
  return null;
}

function normalizeLabel(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function findContactDetailsView(name: string): HTMLElement | null {
  const roots = document.querySelectorAll<HTMLElement>(contactSelectors.chatRoot);
  for (const root of roots) {
    if (root.getClientRects().length === 0) continue;

    const lines = root.innerText.split("\n").map((line) => line.trim());
    const hasContactDetailsHeading = lines.some((line) =>
      contactSelectors.contactDetailsHeadings.includes(normalizeLabel(line)),
    );
    if (hasContactDetailsHeading && lines.includes(name)) return root;
  }
  return null;
}

function getContactDetailsViewName(): string | null {
  const roots = document.querySelectorAll<HTMLElement>(contactSelectors.chatRoot);
  for (const root of roots) {
    if (root.getClientRects().length === 0) continue;

    const lines = root.innerText.split("\n").map((line) => line.trim());
    const headingIndex = lines.findIndex((line) =>
      contactSelectors.contactDetailsHeadings.includes(normalizeLabel(line)),
    );
    if (headingIndex < 0) continue;

    for (const line of lines.slice(headingIndex + 1)) {
      if (line && !normalizePhone(line)) return line;
    }
  }
  return null;
}

function getPhoneFromContactInfo(name: string): string | null {
  const panel = findContactInfoPanel(name);
  if (panel) {
    const phoneLink = panel.querySelector<HTMLAnchorElement>(
      contactSelectors.phoneLinks,
    );
    const linkedPhone = phoneLink?.getAttribute("href")?.replace(/^tel:/i, "");
    const phone =
      (linkedPhone && normalizePhone(linkedPhone)) ||
      normalizePhone(panel.innerText);
    if (phone) return phone;
  }

  const detailsView = findContactDetailsView(name);
  if (!detailsView) return null;

  const lines = detailsView.innerText.split("\n").map((line) => line.trim());
  const nameIndex = lines.indexOf(name);
  if (nameIndex < 0) return null;

  for (const line of lines.slice(nameIndex + 1, nameIndex + 9)) {
    const phone = normalizePhone(line);
    if (phone) return phone;
    if (normalizeLabel(line) === "ligar" || normalizeLabel(line) === "call") break;
  }
  return null;
}

function waitForContactInfoPhone(name: string): Promise<string | null> {
  return new Promise((resolve) => {
    const existingPhone = getPhoneFromContactInfo(name);
    if (existingPhone) {
      resolve(existingPhone);
      return;
    }

    const observer = new MutationObserver(() => {
      const phone = getPhoneFromContactInfo(name);
      if (phone) finish(phone);
    });
    const timeout = window.setTimeout(
      () => finish(getPhoneFromContactInfo(name)),
      2500,
    );

    function finish(phone: string | null) {
      observer.disconnect();
      window.clearTimeout(timeout);
      resolve(phone);
    }

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["aria-hidden", "hidden"],
    });
  });
}

function failure(
  error: WhatsAppContactResult["error"],
  contact: WhatsAppContact | null = null,
): WhatsAppContactResult {
  return { success: false, contact, error };
}

export async function extractActiveContact(): Promise<WhatsAppContactResult> {
  const root = document.querySelector<HTMLElement>(contactSelectors.chatRoot);
  const conversationInfo = document.querySelector<HTMLElement>(
    contactSelectors.conversationInfo,
  );
  const header =
    root?.querySelector<HTMLElement>(contactSelectors.chatHeader) ??
    conversationInfo?.closest<HTMLElement>("header, [role='banner']") ??
    conversationInfo;
  if (!header) {
    return failure("NO_CONVERSATION_SELECTED");
  }

  const headerName = getName(header);
  const name =
    (headerName &&
    !contactSelectors.contactDetailsHeadings.includes(normalizeLabel(headerName))
      ? headerName
      : null) ?? getContactDetailsViewName();
  if (hasGroupIndicator(header)) {
    return failure("GROUP_CONVERSATION");
  }

  const contact: WhatsAppContact = {
    name,
    phone: getPhone(header) ?? (name ? getPhoneFromContactInfo(name) : null),
    image: getImage(header, name),
  };

  if (
    !contact.phone &&
    name &&
    conversationInfo &&
    !findContactInfoPanel(name) &&
    !findContactDetailsView(name)
  ) {
    conversationInfo.click();
    contact.phone = await waitForContactInfoPhone(name);
  }

  const currentHeader =
    document
      .querySelector<HTMLElement>(contactSelectors.chatRoot)
      ?.querySelector<HTMLElement>(contactSelectors.chatHeader) ??
    document.querySelector<HTMLElement>(contactSelectors.conversationInfo);
  const detailsViewMatches = name ? findContactDetailsView(name) !== null : false;
  if (
    (!currentHeader || getName(currentHeader) !== name) &&
    !detailsViewMatches
  ) {
    return failure("NO_CONVERSATION_SELECTED");
  }

  if (!name && !contact.phone && !contact.image) {
    return failure("NO_CONVERSATION_SELECTED");
  }

  if (!contact.phone) {
    return failure("PHONE_NOT_FOUND", contact);
  }

  return { success: true, contact, error: null };
}
