import { getActiveWhatsAppContact } from "./whatsapp-service";

export type ActiveWhatsAppClient = {
  name: string;
  urlImage: string;
  cellphone: string;
};

export async function findActiveWhatsAppClient(): Promise<ActiveWhatsAppClient | null> {
  const result = await getActiveWhatsAppContact();
  console.log("[WhatsApp] Resultado da busca:", result);

  if (!result.success || !result.contact) {
    console.log("[WhatsApp] Nenhum contato encontrado.");
    return null;
  }

  const client = {
    name: result.contact.name ?? "",
    urlImage: result.contact.image ?? "",
    cellphone: result.contact.phone ?? "",
  };

  console.log("Dados do contato buscado no WhatsApp:", client);
  return client;
}
