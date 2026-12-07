import { AppContext } from "@/utils/app-context";
import { getActiveWhatsAppContact } from "@/features/whatsapp";
import type { WhatsAppContactResult } from "@/features/whatsapp";
import { ArrowLeftIcon, UserRound } from "lucide-react";
import { useContext, useEffect, useState } from "react";
import { truncateText } from "@/utils/text-small";

export default function FindClient() {
  const { handleSetClient } = useContext(AppContext);
  const [result, setResult] = useState<WhatsAppContactResult | null>(null);
  const [failedImage, setFailedImage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    void getActiveWhatsAppContact().then((contactResult) => {
      if (active) setResult(contactResult);
    });

    return () => {
      active = false;
    };
  }, []);

  const contact = result?.contact;
  const errorMessage = result?.error
    ? {
        WHATSAPP_NOT_OPEN: "Abra o WhatsApp Web para buscar um contato.",
        BROWSER_API_UNAVAILABLE:
          "Não foi possível acessar as abas do navegador.",
        CONTENT_SCRIPT_UNAVAILABLE:
          "Recarregue o WhatsApp Web e tente novamente.",
        NO_CONVERSATION_SELECTED: "Nenhuma conversa está aberta.",
        GROUP_CONVERSATION: "A conversa selecionada é um grupo.",
        EXTRACTION_FAILED: "Não foi possível ler os dados desta conversa.",
      }[result.error]
    : null;

  return (
    <main className="grid gap-2">
      <div className="flex items-center gap-2 shadow-md p-2">
        <div className="p-2 shadow-md text-muted-foreground rounded-[4px] cursor-pointer">
          <ArrowLeftIcon onClick={handleSetClient} size={16} />
        </div>
        <div className="flex gap-2 items-center min-w-0">
          <div className="w-8 h-8 shrink-0 rounded-[4px] overflow-hidden bg-muted flex items-center justify-center">
            {contact?.image && failedImage !== contact.image ? (
              <img
                src={contact.image}
                alt={contact.name ?? ""}
                className="w-full h-full object-cover"
                onError={() => setFailedImage(contact.image)}
              />
            ) : (
              <UserRound size={18} className="text-muted-foreground" />
            )}
          </div>
          <p className="text-accent-foreground truncate">
            {result === null
              ? "Carregando contato..."
              : (contact?.name ?? "Nome não identificado")}
          </p>
          <small className="text-muted-foreground shrink-0">
            {truncateText(crypto.randomUUID())}
          </small>
        </div>
      </div>
      {errorMessage && (
        <p role="status" className="px-2 text-sm text-muted-foreground">
          {errorMessage}
        </p>
      )}
    </main>
  );
}
