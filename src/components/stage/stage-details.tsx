import { truncateText } from "@/utils/text-small";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import Cookies from "js-cookie";
import {
  ArrowLeftIcon,
  LoaderCircle,
  PlusIcon,
  SquareIcon,
  UserRound,
  XIcon,
} from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Button } from "../ui/button";
import { useContext, useEffect, useState } from "react";
import { AppContext } from "@/utils/app-context";
import { Axios } from "@/utils/axios";
import { NotificationFail, NotificationSuccess } from "@/utils/notification";
import ClientDetails from "../client/client-details";
import FindClient from "../client/find-client";
import { DeleteConfirmationDialog } from "../ui/delete-confirmation-dialog";
import { findActiveWhatsAppClient } from "@/features/whatsapp";

type stageProps = {
  Id?: string;
  groupId?: string;
  name: string;
  color: string;
};

const clientsSchema = z.array(
  z.object({
    Id: z.string().min(1),
    name: z.string().min(1),
  }),
);

const clientFilterSchema = z.object({
  search: z.string(),
});

type Clients = z.infer<typeof clientsSchema>;
type ClientFilter = z.infer<typeof clientFilterSchema>;

export function StageDetails({ Id, groupId, color, name }: stageProps) {
  const [isFindingClient, setIsFindingClient] = useState(false);
  const {
    handleSetSelectedStage,
    handleSetClientCredential,
    clientState,
    findClientState,
    handleSetFindClientState,
    findClientCredential,
    handleSetFindClientCredential,
  } = useContext(AppContext);
  const { control, register } = useForm<ClientFilter>({
    resolver: zodResolver(clientFilterSchema),
    defaultValues: { search: "" },
  });

  const search = useWatch({ control, name: "search" })
    .trim()
    .toLocaleLowerCase();
  const queryClient = useQueryClient();

  const { data: clients, isPending } = useQuery({
    queryKey: ["clients", "stage", Id],
    queryFn: async (): Promise<Clients> => {
      if (!Id) {
        throw new Error("O ID da etapa não está disponível.");
      }

      try {
        const accessToken = Cookies.get("token");
        const response = await Axios.get(`/admin/clients/by-stage/${Id}`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        return clientsSchema.parse(response.data);
      } catch (requestError) {
        NotificationFail(
          "Falha ao carregar clientes",
          axios.isAxiosError(requestError)
            ? String(
                requestError.response?.data?.message || requestError.message,
              )
            : requestError instanceof Error
              ? requestError.message
              : "Ocorreu um erro inesperado.",
        );
        throw requestError;
      }
    },
    retry: false,
  });

  const filteredClients = clients?.filter((item) =>
    item.name.toLocaleLowerCase().includes(search),
  );

  useEffect(() => {
    if (!Id) {
      NotificationFail(
        "Etapa inválida",
        "Não foi possível carregar os clientes sem o ID da etapa.",
      );
    }
  }, [Id]);

  useEffect(() => {
    if (Id && !isPending && clients?.length === 0) {
      NotificationFail(
        "Clientes não encontrados",
        "Ainda não há clientes nesta etapa.",
      );
    }
  }, [Id, isPending, clients]);

  useEffect(() => {
    if (
      search &&
      clients &&
      clients.length > 0 &&
      filteredClients?.length === 0
    ) {
      NotificationFail(
        "Clientes não encontrados",
        "Nenhum cliente corresponde à busca.",
      );
    }
  }, [clients, filteredClients, search]);

  const deleteStageMutation = useMutation({
    mutationFn: async (options: {
      asMigration: boolean;
      newGroupId: string;
      newStageId: string;
    }) => {
      if (!Id) {
        throw new Error("O ID da etapa não está disponível.");
      }

      try {
        const accessToken = Cookies.get("token");
        await Axios.delete(`/admin/stages/${Id}`, {
          headers: { Authorization: `Bearer ${accessToken}` },
          data: options,
        });
      } catch (requestError) {
        NotificationFail(
          "Falha ao excluir etapa",
          axios.isAxiosError(requestError)
            ? String(
                requestError.response?.data?.message || requestError.message,
              )
            : requestError instanceof Error
              ? requestError.message
              : "Ocorreu um erro inesperado.",
        );
        throw requestError;
      }
    },
    onSuccess: () => {
      NotificationSuccess("Etapa excluída!");
      if (groupId) {
        queryClient.setQueryData<{ Id?: string }[]>(
          ["stage", groupId],
          (stages) => stages?.filter((stage) => stage.Id !== Id),
        );
        void queryClient.invalidateQueries({
          queryKey: ["stage", groupId],
          exact: true,
        });
      }
      queryClient.removeQueries({ queryKey: ["clients", "stage", Id] });
      handleSetSelectedStage(null);
    },
  });

  async function handleFindClient() {
    setIsFindingClient(true);
    const client = await findActiveWhatsAppClient();
    setIsFindingClient(false);

    if (!client) {
      handleSetFindClientState(false);
      handleSetFindClientCredential(null);
      return null;
    }

    handleSetFindClientCredential(client);
    handleSetFindClientState(true);
  }

  if (clientState) {
    return <ClientDetails name={clientState.name} Id={clientState.Id} />;
  }

  if (findClientState) {
    return (
      <FindClient
        name={findClientCredential?.name}
        urlImage={findClientCredential?.urlImage}
        cellphone={findClientCredential?.cellphone}
        stageId={Id}
        groupId={groupId}
      />
    );
  }
  return (
    <>
      <div className="flex items-center gap-2 shadow-md p-2">
        <div
          onClick={() => handleSetSelectedStage(null)}
          className="p-2 shadow-md text-muted-foreground rounded-[4px] cursor-pointer"
        >
          <ArrowLeftIcon size={16} />
        </div>
        <div className="flex gap-2 items-center">
          <SquareIcon fill={color} color={color} size={20} />
          <p className="text-accent-foreground">{truncateText(name)}</p>
          <small className="text-muted-foreground">
            {truncateText(Id)?.slice(0, 4)}
          </small>
        </div>
        <DeleteConfirmationDialog
          enableMigration
          excludeStageId={Id}
          description={`Excluir a etapa "${name}" também pode excluir os clientes vinculados a ela. Migre os clientes para preservar seus dados ou prossiga com a exclusão.`}
          onDeleteOnly={() =>
            deleteStageMutation.mutate({
              asMigration: false,
              newGroupId: "",
              newStageId: "",
            })
          }
          onMigrateDelete={(newGroupId, newStageId) =>
            deleteStageMutation.mutate({
              asMigration: true,
              newGroupId,
              newStageId,
            })
          }
        >
          <button
            type="button"
            disabled={!Id || deleteStageMutation.isPending}
            aria-label={`Excluir etapa ${name}`}
            className="flex cursor-pointer items-center gap-2 rounded-[4px] bg-red-300 px-2 text-red-800 shadow-md disabled:cursor-not-allowed disabled:opacity-50"
          >
            <small>
              {deleteStageMutation.isPending ? "Excluindo..." : "Deletar"}
            </small>
            <XIcon size={16} />
          </button>
        </DeleteConfirmationDialog>
      </div>

      <div className="flex px-4 items-center justify-between gap-2">
        <p className="text-muted-foreground">Clientes</p>
        {findClientState && findClientCredential ? (
          <FindClient
            name={findClientCredential.name}
            urlImage={findClientCredential.urlImage}
          />
        ) : isFindingClient ? (
          <Button
            variant="outline"
            size="xs"
            disabled
            className="bg-slate-200 text-muted-foreground"
          >
            Buscando
            <LoaderCircle className="animate-spin" />
          </Button>
        ) : (
          <Button
            type="button"
            onClick={handleFindClient}
            variant="outline"
            size="xs"
            className="bg-slate-200 text-muted-foreground"
          >
            Novo cliente
            <PlusIcon />
          </Button>
        )}
      </div>

      {!Id ? (
        null
      ) : isPending ? (
        <p role="status" className="p-2 text-sm text-muted-foreground">
          Carregando clientes...
        </p>
      ) : (
        <div className="grid gap-2 p-2">
          {clients && clients.length > 0 && (
            <input
              {...register("search")}
              type="search"
              aria-label="Buscar clientes da etapa"
              placeholder="Buscar cliente..."
              className="h-9 rounded-[4px] border p-2 text-sm outline-none focus:border-primary"
            />
          )}
          {filteredClients?.length ? (
            filteredClients.map((item) => (
              <div key={item.Id} className="flex">
                <div
                  onClick={() => handleSetClientCredential(item)}
                  className="flex w-full items-center gap-2 p-2 shadow-md cursor-pointer hover:opacity-60"
                >
                  <div className="flex h-6 w-6 items-center justify-center rounded-md bg-muted">
                    <UserRound size={16} className="text-muted-foreground" />
                  </div>
                  <p className="text-accent-foreground">{item.name}</p>
                  <small className="text-muted-foreground">
                    {truncateText(item.Id)}
                  </small>
                </div>
              </div>
            ))
          ) : (
            null
          )}
        </div>
      )}
    </>
  );
}
