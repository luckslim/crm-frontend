export const contactSelectors = {
  chatRoot: '#main, [data-testid="conversation-panel-wrapper"]',
  messageComposer:
    'footer [contenteditable="true"][role="textbox"], footer [contenteditable="true"], [data-testid="conversation-compose-box-input"]',
  sendMessageButton:
    'button[data-testid="send"], footer button[aria-label="Enviar"], footer button[aria-label="Send"], footer [data-icon="send"]',
  chatHeader: 'header, [role="banner"]',
  conversationInfo: '[data-testid="conversation-info-header"]',
  contactInfoPanels: [
    '[data-testid="contact-info-drawer"]',
    '[data-testid="contact-info"]',
    '[role="dialog"]',
    'aside[role="complementary"]',
  ],
  contactDetailsHeadings: [
    "dados do contato",
    "informacoes do contato",
    "informacion del contacto",
    "contact info",
    "contact details",
  ],
  contactName: 'span[dir="auto"][title], span[title], span[dir="auto"]',
  groupIndicators: [
    '[data-icon="default-group"]',
    '[data-icon="group"]',
    '[data-testid="default-group"]',
    '[data-testid*="group-info"]',
  ],
  images: "img[src]",
  phoneLinks: 'a[href^="tel:"]',
};
