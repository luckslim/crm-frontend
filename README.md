# Extensão do navegador

Este projeto usa React e Vite; o build gera uma extensão Manifest V3 que abre o app no painel lateral do navegador, ao lado da página atual.

## Preparar e compilar

```bash
npm install
npm run build:extension
```

O diretório `dist/` resultante é a extensão pronta para carregar. `npm run dev` continua disponível para desenvolvimento como app web.

## Interface e rotas

O projeto está configurado com Tailwind CSS v4 e shadcn/ui. As opções e aliases dos componentes ficam em `components.json`; para adicionar componentes, use:

```bash
npx shadcn@latest add card
```

As rotas ficam em `src/router.ts`: `/login` é a tela inicial e `/home` é a página principal. O roteador usa hash URLs para funcionar também dentro da extensão. A tela de login é apenas visual; a autenticação ainda precisa ser conectada a um serviço.

## Carregar no Chrome ou Edge

1. Abra `chrome://extensions` ou `edge://extensions`.
2. Ative o **Modo do desenvolvedor**.
3. Clique em **Carregar sem compactação** e selecione a pasta `dist/`.
4. Fixe a extensão na barra de ferramentas e clique no ícone para abrir o painel lateral.

## Carregar no Firefox

1. Execute `npm run build:firefox`.
2. Abra `about:debugging#/runtime/this-firefox`.
3. Clique em **Carregar extensão temporária** e selecione `dist-firefox/manifest.json`.

O Firefox usa seu próprio formato de sidebar; não carregue nele o build `dist/` destinado ao Chrome e Edge. A extensão temporária permanece instalada até o Firefox ser fechado.

Depois de alterar o código, execute o build correspondente ao navegador e recarregue a extensão.

O manifesto do Chrome e Edge fica em `public/manifest.json` e é copiado para `dist/`; o manifesto do Firefox fica em `extension/manifest.firefox.json`. A largura do painel é controlada pelo navegador e pode ser ajustada pelo usuário; a extensão não consegue impor uma porcentagem mínima da janela. Chrome e Edge usam a permissão `sidePanel`; o Firefox usa `sidebar_action`.

## Buscar contato do WhatsApp Web

O build gera `whatsapp-content.js` junto à aplicação. No Chrome/Edge, carregue ou recarregue a extensão, abra `https://web.whatsapp.com/`, selecione uma conversa individual e acesse a funcionalidade **FindClient** no painel. A coleta ocorre uma vez ao abrir a funcionalidade; grupos e dados que não puderem ser identificados são reportados sem inventar valores.

O WhatsApp Web não oferece uma API pública para esses dados. A extração usa apenas o DOM: se o telefone não estiver no cabeçalho, o Content Script abre as informações do contato e procura o número exibido no painel/tela de detalhes por até 2,5 segundos. A foto depende de uma imagem de avatar presente no cabeçalho e a URL pode expirar. Alterações no DOM do WhatsApp podem exigir atualização dos seletores centralizados em `src/features/whatsapp/content/contact-selectors.ts`.
