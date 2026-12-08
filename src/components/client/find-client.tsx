import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios from "axios";
import Cookies from "js-cookie";
import {
  ArrowLeftIcon,
  SquareArrowDownRightExit,
  UserRound,
} from "lucide-react";
import { useContext, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { getActiveWhatsAppContact } from "@/features/whatsapp";
import type { WhatsAppErrorCode } from "@/features/whatsapp";
import { Axios } from "@/utils/axios";
import { AppContext } from "@/utils/app-context";
import { NotificationFail, NotificationSuccess } from "@/utils/notification";
import { truncateText } from "@/utils/text-small";
import RecordClient from "./answer-client";

const clientFormSchema = z.object({
  clientName: z.string().trim().min(1, "Informe o nome do cliente."),
  cellphone: z.string().trim(),
});

type ClientForm = z.infer<typeof clientFormSchema>;

const clientSearchResponseSchema = z.array(
  z.object({
    Id: z.string().min(1),
    name: z.string(),
  }),
);

const recordResponseSchema = z.object({
  record: z.object({
    Id: z.string().min(1),
  }),
});

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    return String(error.response?.data?.message || error.message);
  }
  return error instanceof Error ? error.message : "Ocorreu um erro inesperado.";
}

const contactErrorMessages: Record<WhatsAppErrorCode, string> = {
  WHATSAPP_NOT_OPEN: "Abra o WhatsApp Web para buscar um contato.",
  BROWSER_API_UNAVAILABLE: "Não foi possível acessar as abas do navegador.",
  CONTENT_SCRIPT_UNAVAILABLE: "Recarregue o WhatsApp Web e tente novamente.",
  NO_CONVERSATION_SELECTED: "Nenhuma conversa está aberta.",
  GROUP_CONVERSATION: "A conversa selecionada é um grupo.",
  PHONE_NOT_FOUND: "Não foi possível identificar o telefone deste contato.",
  EXTRACTION_FAILED: "Não foi possível ler os dados desta conversa.",
};

export default function FindClient() {
  const [recordId, setRecordId] = useState<string | null>(null);
  const { handleSetClient, selectedGroupId, selectedStage } =
    useContext(AppContext);

  const { data: contactResult, isPending: isContactPending } = useQuery({
    queryKey: ["active-whatsapp-contact"],
    queryFn: getActiveWhatsAppContact,
    retry: false,
  });

  const {
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ClientForm>({
    resolver: zodResolver(clientFormSchema),
    defaultValues: { clientName: "", cellphone: "" },
  });

  useEffect(() => {
    if (contactResult?.contact) {
      reset({
        clientName: contactResult.contact.name ?? "",
        cellphone: contactResult.contact.phone ?? "",
      });
    }
  }, [contactResult, reset]);

  const createClientRecordMutation = useMutation({
    mutationFn: async (data: ClientForm) => {
      const groupId = selectedGroupId;
      const stageId = selectedStage?.Id;
      if (!groupId || !stageId) {
        throw new Error("Selecione um grupo e uma etapa antes de cadastrar.");
      }

      const accessToken = Cookies.get("token");
      const config = {
        headers: { Authorization: `Bearer ${accessToken}` },
      };
      const clientData = {
        clientName: data.clientName,
        ...(data.cellphone ? { cellphone: data.cellphone } : {}),
      };

      try {
        await Axios.post("/admin/clients", clientData, config);
      } catch (error) {
        NotificationFail("Falha ao criar cliente", getErrorMessage(error));
        throw error;
      }

      let clientId: string;
      try {
        const response = await Axios.get("/admin/clients/search", {
          ...config,
          params: { clientName: data.clientName },
        });
        const searchResult = clientSearchResponseSchema.parse(response.data);
        const matches = searchResult.filter(
          (client) => client.name === data.clientName,
        );

        if (matches.length !== 1) {
          throw new Error(
            matches.length === 0
              ? "O cliente foi criado, mas não foi possível localizar seu ID."
              : "O cliente foi criado, mas há cadastros iguais e não foi possível identificar o ID correto.",
          );
        }

        clientId = matches[0].Id;
      } catch (error) {
        NotificationFail(
          "Cliente criado, mas não foi possível obter o ID",
          getErrorMessage(error),
        );
        throw error;
      }

      try {
        await Axios.post(
          "/admin/records",
          { clientId, groupId, stageId },
          config,
        );
      } catch (error) {
        NotificationFail(
          "Cliente criado, mas falhou ao criar o registro",
          getErrorMessage(error),
        );
        throw error;
      }

      try {
        const response = await Axios.get(
          `/admin/records/by-client/${clientId}`,
          config,
        );
        return recordResponseSchema.parse(response.data).record.Id;
      } catch (error) {
        NotificationFail(
          "Registro criado, mas não foi possível obter seu ID",
          getErrorMessage(error),
        );
        throw error;
      }
    },
    onSuccess: (createdRecordId) => {
      setRecordId(createdRecordId);
      NotificationSuccess("Cliente e registro criados!");
    },
  });

  const contact = contactResult?.contact;
  const contactError = contactResult?.error
    ? contactErrorMessages[contactResult.error]
    : null;
  const missingSelection = !selectedGroupId || !selectedStage?.Id;
  const canRegisterContact =
    Boolean(contact?.name?.trim()) &&
    !isContactPending &&
    !recordId &&
    !createClientRecordMutation.isPending;

  return (
    <main className="grid gap-3">
      <div className="flex items-center gap-2 p-2 shadow-md">
        <button
          type="button"
          onClick={() => handleSetClient(false)}
          aria-label="Voltar para a etapa"
          className="rounded-[4px] p-2 text-muted-foreground shadow-md"
        >
          <ArrowLeftIcon size={16} />
        </button>
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-[4px] bg-muted">
            {contact?.image ? (
              <img
                src={contact.image}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <UserRound size={18} className="text-muted-foreground" />
            )}
          </div>
          <p className="truncate text-accent-foreground">
            {isContactPending
              ? "Carregando contato..."
              : (contact?.name ?? "Novo cliente")}
          </p>
          {contact?.phone && (
            <small className="shrink-0 text-muted-foreground">
              {truncateText(contact.phone)}
            </small>
          )}
          <form
            onSubmit={handleSubmit((data) =>
              createClientRecordMutation.mutate(data),
            )}
          >
            <button
              type="submit"
              disabled={!canRegisterContact || missingSelection}
              aria-label="Cadastrar contato e criar registro"
              title={
                createClientRecordMutation.isPending
                  ? "Cadastrando cliente e registro..."
                  : "Cadastrar contato e criar registro"
              }
              className="shrink-0 cursor-pointer text-muted-foreground disabled:cursor-not-allowed disabled:opacity-40"
            >
              <SquareArrowDownRightExit size={16} />
            </button>
          </form>
        </div>
      </div>

      {contactError && (
        <p role="status" className="px-2 text-sm text-muted-foreground">
          {contactError}
        </p>
      )}

      {errors.clientName && (
        <p role="alert" className="px-2 text-sm text-destructive">
          {errors.clientName.message}
        </p>
      )}

      {!isContactPending && !contact?.name?.trim() && !contactError && (
        <p role="status" className="px-2 text-sm text-muted-foreground">
          Não foi possível identificar o nome deste contato.
        </p>
      )}

      {missingSelection && (
        <p role="status" className="px-2 text-sm text-destructive">
          Selecione um grupo e uma etapa antes de cadastrar o cliente.
        </p>
      )}
      {recordId && <RecordClient recordId={recordId} />}
    </main>
  );
}
