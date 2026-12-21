import { truncateText } from "@/utils/text-small";
import Cookies from "js-cookie";
import {
  BookmarkIcon,
  CheckIcon,
  CogIcon,
  PlusIcon,
  SquareIcon,
  XIcon,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { DeleteConfirmationDialog } from "../ui/delete-confirmation-dialog";
import { Axios } from "@/utils/axios";
import * as z from "zod";
import { NotificationFail, NotificationSuccess } from "@/utils/notification";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useContext, useEffect, useState } from "react";
import axios from "axios";
import { StageDetails } from "../stage/stage-details";
import { AppContext } from "@/utils/app-context";

type groupProps = {
  Id?: string;
  type: string;
  color: string;
  onGroupDeleted: () => void;
};

const stage = z.object({
  Id: z.string().optional(),
  name: z.string(),
  color: z.string(),
});
const stages = z.array(stage);

type Stages = z.infer<typeof stages>;

export type Stage = z.infer<typeof stage>;

export default function GroupSheet({
  Id,
  color,
  type,
  onGroupDeleted,
}: groupProps) {
  const { selectedStage, handleSetSelectedStage } = useContext(AppContext);

  const [editingStageId, setEditingStageId] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const RegisterStageMutation = useMutation({
    mutationFn: handleRegisterStage,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["stage", Id],
      });
    },
  });

  const EditStageMutation = useMutation({
    mutationFn: handleEditStage,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["stage", Id],
      });
      setEditingStageId(null);
    },
  });

  const deleteGroupMutation = useMutation({
    mutationFn: async (options: {
      asMigration: boolean;
      newGroupId: string;
      newStageId: string;
    }) => {
      if (!Id) {
        throw new Error("O ID do grupo não está disponível.");
      }

      try {
        const accessToken = Cookies.get("token");
        await Axios.delete(`/admin/groups/${Id}`, {
          headers: { Authorization: `Bearer ${accessToken}` },
          data: options,
        });
      } catch (requestError) {
        NotificationFail(
          "Falha ao excluir grupo",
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
      NotificationSuccess("Grupo excluído!");
      queryClient.setQueriesData<{ Id?: string }[]>(
        { queryKey: ["group"] },
        (groups) => groups?.filter((group) => group.Id !== Id),
      );
      void queryClient.invalidateQueries({ queryKey: ["group"] });
      queryClient.removeQueries({ queryKey: ["stage", Id] });
      onGroupDeleted();
    },
  });

  const { register, handleSubmit } = useForm<Stage>({
    resolver: zodResolver(stage),
  });

  const {
    register: registerEdit,
    handleSubmit: handleEditSubmit,
    reset: resetEdit,
  } = useForm<Stage>({
    resolver: zodResolver(stage),
  });

  const { data: dataStage } = useQuery({
    queryKey: ["stage", Id],
    queryFn: () => handleGetStages(Id),
    enabled: !!Id,
  });

  useEffect(() => {
    if (dataStage?.length === 0) {
      NotificationFail("Etapas não encontradas", "Não há etapas cadastradas neste grupo.");
    }
  }, [dataStage]);

  async function handleGetStages(Id: string | undefined): Promise<Stages> {
    const access_token = Cookies.get("token");

    const response = await Axios.get(`/admin/stages/group/${Id}`, {
      headers: {
        Authorization: `Bearer ${access_token}`,
      },
    });

    return stages.parse(response.data);
  }

  async function handleRegisterStage(data: Stage) {
    const access_token = Cookies.get("token");

    const response = await Axios.post(
      "/admin/stages",
      {
        groupId: Id,
        name: data.name,
        color: data.color,
      },
      {
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      },
    );

    NotificationSuccess("Etapa Criada!", response.data.message);
  }

  async function handleEditStage({
    stageId,
    data,
  }: {
    stageId: string;
    data: Stage;
  }) {
    try {
      const access_token = Cookies.get("token");

      const response = await Axios.patch(
        `/admin/stages/${stageId}`,
        {
          name: data.name,
          color: data.color,
        },
        {
          headers: {
            Authorization: `Bearer ${access_token}`,
          },
        },
      );
      NotificationSuccess("Etapa Editada", response.data.message);

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        NotificationFail(
          "Falha ao editar Etapa",
          `${error.response?.data?.message}`,
        );
      }
      throw error;
    }
  }

  if (selectedStage) {
    return (
      <StageDetails
        color={selectedStage.color}
        name={selectedStage.name}
        Id={selectedStage.Id}
        groupId={Id}
      />
    );
  }

  return (
    <>
      <main className="grid gap-4">
        <div className="flex items-center gap-2 shadow-md p-3">
          <BookmarkIcon fill={color} color={color} size={20} />
          <p className="text-accent-foreground">{truncateText(type)}</p>
          <small className="text-muted-foreground">
            {truncateText(Id)?.slice(0, 4)}
          </small>
          <DeleteConfirmationDialog
            enableMigration
            excludeGroupId={Id}
            description={`Excluir o grupo "${type}" também pode excluir as etapas e os clientes vinculados. Migre os clientes para preservar seus dados ou prossiga com a exclusão.`}
            onDeleteOnly={() =>
              deleteGroupMutation.mutate({
                asMigration: false,
                newGroupId: "",
                newStageId: "",
              })
            }
            onMigrateDelete={(newGroupId, newStageId) =>
              deleteGroupMutation.mutate({
                asMigration: true,
                newGroupId,
                newStageId,
              })
            }
          >
            <button
              type="button"
              disabled={!Id || deleteGroupMutation.isPending}
              aria-label={`Excluir grupo ${type}`}
              className="flex cursor-pointer items-center gap-2 rounded-[4px] bg-red-300 px-2 text-red-800 shadow-md disabled:cursor-not-allowed disabled:opacity-50"
            >
              <small>
                {deleteGroupMutation.isPending ? "Excluindo..." : "Deletar"}
              </small>
              <XIcon size={16} />
            </button>
          </DeleteConfirmationDialog>
        </div>
        <div className="flex px-4 items-center justify-between gap-2">
          <p className="text-muted-foreground">Etapas</p>
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant={"outline"}
                size={"xs"}
                className="bg-slate-200 text-muted-foreground"
              >
                Nova Etapa
                <PlusIcon />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="flex text-accent-foreground items-center gap-2">
                  <SquareIcon size={20} /> Etapa
                </DialogTitle>
              </DialogHeader>

              <form
                onSubmit={handleSubmit((data) =>
                  RegisterStageMutation.mutate(data),
                )}
                className="flex h-full w-full items-center justify-around p-4 gap-2 shadow-md"
              >
                <input
                  type="text"
                  {...register("name")}
                  aria-label="Nome do grupo"
                  className="w-full h-9 text-muted-foreground text-[12px] p-2 bg-white border outline-none focus:border-primary focus:ring-0 rounded-[4px]"
                />
                <input
                  type="color"
                  {...register("color")}
                  className="outline-none h-9 shadow-md focus:border-primary border-none focus:ring-0 rounded-[4px]"
                />
                <button
                  type="submit"
                  className="flex gap-2 cursor-pointer text-center bg-slate-950 text-slate-50 rounded-[4px] p-2 h-9"
                >
                  Confirmar
                  <CheckIcon size={20} />
                </button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
        <div className="grid gap-2 p-2">
          {dataStage?.length ? (
            dataStage.map((item, index) => {
              const stageId = item.Id;
              const stageKey = stageId ?? `${item.name}-${index}`;
              const isEditingStage =
                stageId !== undefined && editingStageId === stageId;

              return (
                <div key={stageKey} className="flex  w-full gap-2">
                  {isEditingStage && stageId ? (
                    <form
                      onSubmit={handleEditSubmit((data) =>
                        EditStageMutation.mutate({ stageId, data }),
                      )}
                      className="flex shadow-md p-4 w-full gap-2"
                    >
                      <div className="flex w-full gap-2">
                        <input
                          type="text"
                          {...registerEdit("name")}
                          aria-label="Nome da etapa"
                          className="w-full text-muted-foreground text-[12px] p-2 bg-white border outline-none focus:border-primary focus:ring-0 rounded-[4px]"
                        />
                        <input
                          type="color"
                          {...registerEdit("color")}
                          aria-label="Cor da etapa"
                          className="border-slate-50 h-full outline-none focus:border-0 focus:ring-0 rounded-[4px]"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            resetEdit({ name: item.name, color: item.color });
                            setEditingStageId(null);
                          }}
                          aria-label="Cancelar edição da etapa"
                          className="bg-slate-50 shadow-md p-2 cursor-pointer rounded-[4px] text-muted-foreground"
                        >
                          <XIcon />
                        </button>
                        <button
                          type="submit"
                          aria-label="Salvar edição da etapa"
                          className="bg-slate-50 shadow-md p-2 cursor-pointer rounded-[4px] text-muted-foreground"
                        >
                          <PlusIcon />
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => handleSetSelectedStage(item)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            handleSetSelectedStage(item);
                          }
                        }}
                        className="flex w-full items-center gap-2 shadow-md p-2 cursor-pointer"
                      >
                        <SquareIcon
                          fill={item.color}
                          color={item.color}
                          size={20}
                        />
                        <p className="text-accent-foreground">
                          {truncateText(item.name)}
                        </p>
                        <small className="text-muted-foreground">
                          {truncateText(item.Id)}
                        </small>
                      </div>

                      {stageId && (
                        <button
                          type="button"
                          onClick={() => {
                            resetEdit({
                              name: item.name,
                              color: item.color,
                            });
                            setEditingStageId(stageId);
                          }}
                          aria-label={`Editar ${item.name}`}
                          className="bg-slate-50 shadow-md p-2 cursor-pointer rounded-[4px] text-muted-foreground"
                        >
                          <CogIcon />
                        </button>
                      )}
                    </>
                  )}
                </div>
              );
            })
          ) : (
            <div className="grid gap-1 shadow-md rounded-md p-2">
              <small className="flex gap-2 items-center text-muted-foreground">
                Crie seus próprios Etapas de trabalho
              </small>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
