export const contactSelectors = {
  chatRoot: '#main, [data-testid="conversation-panel-wrapper"]',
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
