import {
  ArrowLeftIcon,
  FormIcon,
  PlusIcon,
  RefreshCcwIcon,
  SendHorizontalIcon,
  LoaderCircle,
} from "lucide-react";
import axios from "axios";
import Cookies from "js-cookie";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "../ui/button";
import { Axios } from "@/utils/axios";
import { NotificationFail, NotificationSuccess } from "@/utils/notification";
import { useContext, useState } from "react";
import { findActiveWhatsAppClient } from "@/features/whatsapp";
import { AppContext } from "@/utils/app-context";

type ClientProps = {
  urlImage?: string;
  name?: string;
  cellphone?: string;
  stageId?: string;
  groupId?: string;
};
export default function FindClient({
  name,
  cellphone,
  stageId,
  groupId,
  ...props
}: ClientProps) {
  const queryClient = useQueryClient();
  const [isCreated, setIsCreated] = useState(false);
  const [recordId, setRecordId] = useState<string | null>(null);
  const [answerContents, setAnswerContents] = useState<Record<string, string>>(
    {},
  );
  const [loadingOptionId, setLoadingOptionId] = useState<string | null>(null);
  const [currentName, setCurrentName] = useState(name);
  const [currentUrlImage, setCurrentUrlImage] = useState(props.urlImage);
  const [currentCellphone, setCurrentCellphone] = useState(cellphone);
  const { handleSetFindClientState, handleSetFindClientCredential } =
    useContext(AppContext);

  const reloadClientMutation = useMutation({
    mutationFn: findActiveWhatsAppClient,
    onSuccess: (client) => {
      setIsCreated(false);
      setRecordId(null);
      setAnswerContents({});

      if (!client) {
        NotificationFail("Contato não encontrado no WhatsApp.");
        setCurrentName(undefined);
        setCurrentUrlImage(undefined);
        setCurrentCellphone(undefined);
        return;
      }

      setCurrentName(client.name);
      setCurrentUrlImage(client.urlImage);
      setCurrentCellphone(client.cellphone);
    },
    onError: (error) => {
      NotificationFail(
        "Falha ao recarregar contato",
        error instanceof Error ? error.message : "Ocorreu um erro inesperado.",
      );
    },
  });

  const optionsQuery = useQuery({
    queryKey: ["options"],
    enabled: isCreated,
    retry: false,
    queryFn: async () => {
      const accessToken = Cookies.get("token");
      if (!accessToken) {
        throw new Error("Sua sessão expirou. Entre novamente.");
      }

      const response = await Axios.get("/admin/options", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      return response.data as Array<{
        Id: string;
        option: string;
        type: "textarea" | "text" | "date" | "time";
      }>;
    },
  });

  const createClientMutation = useMutation({
    mutationFn: async () => {
      if (!currentName?.trim()) {
        throw new Error("O nome do cliente não está disponível.");
      }
      if (!stageId) {
        throw new Error("O ID da etapa não está disponível.");
      }
      if (!groupId) {
        throw new Error("O ID do grupo não está disponível.");
      }

      const accessToken = Cookies.get("token");
      if (!accessToken) {
        throw new Error("Sua sessão expirou. Entre novamente.");
      }

      const clientResponse = await Axios.post(
        "/admin/clients",
        {
          clientName: currentName.trim(),
          ...(currentCellphone?.trim()
            ? { cellphone: currentCellphone.trim() }
            : {}),
        },
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        },
      );

      const clientId = clientResponse.data?.Id;
      if (!clientId) {
        throw new Error("O servidor não retornou o ID do cliente criado.");
      }

      await Axios.post(
        "/admin/records",
        {
          clientId,
          groupId,
          stageId,
        },
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        },
      );

      const recordResponse = await Axios.get(
        `/admin/records/by-client/${encodeURIComponent(clientId)}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        },
      );
      const createdRecordId = recordResponse.data?.record?.Id;
      if (!createdRecordId) {
        throw new Error("O servidor não retornou o ID da ficha criada.");
      }

      return createdRecordId;
    },
    onSuccess: (createdRecordId) => {
      NotificationSuccess("Cliente e ficha criados!");
      setIsCreated(true);
      setRecordId(createdRecordId);
      void queryClient.invalidateQueries({
        queryKey: ["clients", "stage", stageId],
        exact: true,
      });
    },
    onError: (error) => {
      NotificationFail(
        "Falha ao criar cliente",
        axios.isAxiosError(error)
          ? String(error.response?.data?.message || error.message)
          : error instanceof Error
            ? error.message
            : "Não foi possível concluir a operação.",
      );
    },
  });

  const createAnswerMutation = useMutation({
    onMutate: (option) => {
      setLoadingOptionId(option.Id);
    },
    mutationFn: async (option: {
      Id: string;
      option: string;
      type: "textarea" | "text" | "date" | "time";
    }) => {
      if (!recordId) {
        throw new Error("O ID da ficha não está disponível.");
      }

      const content = answerContents[option.Id]?.trim();
      if (!content) {
        throw new Error("Informe um valor.");
      }

      const accessToken = Cookies.get("token");
      if (!accessToken) {
        throw new Error("Sua sessão expirou. Entre novamente.");
      }

      const response = await Axios.post(
        "/admin/answers",
        {
          recordId,
          option: option.option,
          type: option.type,
          content,
        },
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        },
      );

      return response.data;
    },
    onSettled: () => {
      setLoadingOptionId(null);
    },
    onSuccess: () => {
      NotificationSuccess("Resposta criada!");
    },
    onError: (error) => {
      NotificationFail(
        "Falha ao criar resposta",
        axios.isAxiosError(error)
          ? String(error.response?.data?.message || error.message)
          : error instanceof Error
            ? error.message
            : "Não foi possível concluir a operação.",
      );
    },
  });

  return (
    <>
      <main className="grid gap-2">
        <div className="flex items-center gap-2 rounded-[4px] border bg-background p-2 shadow-sm">
          <button
            onClick={() => {
              handleSetFindClientCredential(null);
              handleSetFindClientState(false);
            }}
            className="cursor-pointer rounded-[4px] p-2  houver:opacity-60 shadow-md text-muted-foreground"
          >
            <ArrowLeftIcon size={20} />
          </button>
          {currentUrlImage ? (
            <img
              src={currentUrlImage}
              alt={currentName}
              className="size-8 rounded-[4px] object-cover"
            />
          ) : (
            <div className="size-8 rounded-full bg-muted" />
          )}
          <p className="text-sm text-accent-foreground">{currentName}</p>
          <Button
            variant={"outline"}
            onClick={() => reloadClientMutation.mutate()}
            disabled={reloadClientMutation.isPending}
            className="h-3 text-muted-foreground cursor-pointer hover:opacity-60"
          >
            {reloadClientMutation.isPending ? (
              <LoaderCircle size={12} className="animate-spin" />
            ) : (
              <>
                recarregar
                <RefreshCcwIcon size={12} />
              </>
            )}
          </Button>
        </div>
        <div className="flex p-2 items-center justify-between shadow-sm ">
          <p
            className=" 
          flex items-center gap-2 text-muted-foreground text-sm"
          >
            <FormIcon size={20} />
            Ficha de Cadastro
          </p>
          <Button
            onClick={() => createClientMutation.mutate()}
            disabled={
              createClientMutation.isPending ||
              isCreated ||
              reloadClientMutation.isPending ||
              !currentName?.trim() ||
              !stageId ||
              !groupId
            }
            className="flex h-6 items-center rounded-full p-1 bg-blue-400 text-accent cursor-pointer hover:opacity-60 disabled:cursor-not-allowed"
          >
            {createClientMutation.isPending ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <>
                Adicionar <PlusIcon size={16} />
              </>
            )}
          </Button>
        </div>
        {isCreated && (
          <div className="grid gap-2 p-4 max-h-[80vh] overflow-auto">
            {optionsQuery.data?.map((option) => (
              <div
                key={option.Id}
                className="flex items-start shadow-md p-2 rounded-[4px] "
              >
                <div className="w-full">
                  <small className="text-muted-foreground">
                    {option.option}
                  </small>
                  {option.type === "textarea" ? (
                    <textarea
                      value={answerContents[option.Id] ?? ""}
                      onChange={(event) =>
                        setAnswerContents((current) => ({
                          ...current,
                          [option.Id]: event.target.value,
                        }))
                      }
                      className="w-full text-muted-foreground outline-none border-b-2 border-slate-400"
                    ></textarea>
                  ) : (
                    <input
                      type={option.type}
                      value={answerContents[option.Id] ?? ""}
                      onChange={(event) =>
                        setAnswerContents((current) => ({
                          ...current,
                          [option.Id]: event.target.value,
                        }))
                      }
                      className="w-full text-muted-foreground outline-none border-b-2 border-slate-400"
                    />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => createAnswerMutation.mutate(option)}
                  disabled={loadingOptionId === option.Id}
                  className="cursor-pointer rounded-[4px] p-2 houver:opacity-60 shadow-sm text-muted-foreground"
                >
                  {loadingOptionId === option.Id ? (
                    <LoaderCircle size={20} className="animate-spin" />
                  ) : (
                    <SendHorizontalIcon size={20} />
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
