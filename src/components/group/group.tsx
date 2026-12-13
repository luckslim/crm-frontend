import { zodResolver } from "@hookform/resolvers/zod";
import {
  BookmarkIcon,
  BoxIcon,
  CheckIcon,
  CogIcon,
  FaceNeutralIcon,
  PlusIcon,
  XIcon,
} from "lucide-react";
import { useContext, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import z from "zod";
import { Sheet, SheetContent } from "../ui/sheet";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";

import Cookies from "js-cookie";
import { Axios } from "@/utils/axios";
import { NotificationFail, NotificationSuccess } from "@/utils/notification";
import axios from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { truncateText } from "@/utils/text-small";
import GroupSheet from "./group-sheet";
import { AppContext } from "@/utils/app-context";

const group = z.object({
  Id: z.string().optional(),
  type: z.string(),
  color: z.string(),
});

const groups = z.array(group);

type Group = z.infer<typeof group>;

type Groups = z.infer<typeof groups>;

export default function Group() {
  const {
    modelState,
    handleSetSelectedStage,
    handleSetSelectedGroupId,
    handleSetClientCredential,
    handleSetFindClientState,
    handleSetFindClientCredential,
    clientInspectionTarget,
    handleSetClientInspectionTarget,
  } = useContext(AppContext);

  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);

  const [openGroupId, setOpenGroupId] = useState<string | null>(null);

  const queryClient = useQueryClient();

  useEffect(() => {
    if (!clientInspectionTarget) return;

    setOpenGroupId(clientInspectionTarget.groupId);
    handleSetSelectedGroupId(clientInspectionTarget.groupId);
    handleSetSelectedStage({
      Id: clientInspectionTarget.stageId,
      name: clientInspectionTarget.stageName,
      color: clientInspectionTarget.stageColor,
    });
    handleSetClientCredential({
      Id: clientInspectionTarget.clientId,
      name: clientInspectionTarget.clientName,
    });
    handleSetFindClientState(false);
    handleSetFindClientCredential(null);
    handleSetClientInspectionTarget(null);
  }, [clientInspectionTarget]);

  const editGroupMutation = useMutation({
    mutationFn: handleEditGroup,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["group"],
      });
    },
  });

  const RegisterGroupMutation = useMutation({
    mutationFn: handleRegisterGroup,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["group"],
      });
    },
  });

  const { data: dataGroup } = useQuery({
    queryKey: ["group", modelState.Id],
    queryFn: handleGetGroup,
    enabled: modelState.Id !== "undefined",
  });

  const { register, handleSubmit, reset } = useForm<Group>({
    resolver: zodResolver(group),
  });

  async function handleGetGroup(): Promise<Groups> {
    const access_token = Cookies.get("token");

    const response = await Axios.get("/admin/groups", {
      headers: {
        Authorization: `Bearer ${access_token}`,
      },
    });

    console.log("grupo", groups.parse(response.data));

    return groups.parse(response.data);
  }

  async function handleRegisterGroup(data: Group) {
    try {
      const access_token = Cookies.get("token");

      const response = await Axios.post(
        "/admin/groups",
        {
          modelId: modelState?.Id,
          type: data.type,
          color: data.color,
        },
        {
          headers: {
            Authorization: `Bearer ${access_token}`,
          },
        },
      );

      NotificationSuccess("Group Criada!", response.data.message);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        NotificationFail(
          "Falha ao criar Grupo",
          `${error.response?.data?.message}`,
        );
      }
    }
  }

  async function handleEditGroup({
    groupId,
    data,
  }: {
    groupId: string;
    data: Group;
  }) {
    try {
      const access_token = Cookies.get("token");

      const response = await Axios.patch(
        `/admin/groups/${groupId}`,
        {
          type: data.type,
          color: data.color,
        },
        {
          headers: {
            Authorization: `Bearer ${access_token}`,
          },
        },
      );

      NotificationSuccess("Group Editada!", response.data.message);

      setEditingGroupId(null);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        NotificationFail(
          "Falha ao criar Groupo",
          `${error.response?.data?.message}`,
        );
      }
    }
  }

  function handleCancelGroupNameEdit() {
    setEditingGroupId(null);
  }

  function handleGroupDeleted() {
    setOpenGroupId(null);
    handleSetSelectedGroupId(null);
    handleSetSelectedStage(null);
    handleSetClientCredential(null);
  }

  return (
    <>
      <div className="grid gap-2 p-4 shadow-xl rounded-lg">
        <div className="flex items-center justify-between gap-2">
          <p>Grupo</p>
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant={"outline"}
                size={"xs"}
                className="bg-slate-200 text-muted-foreground"
              >
                Novo Grupo
                <PlusIcon />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="flex text-accent-foreground items-center gap-2">
                  <BoxIcon size={20} /> Grupo
                </DialogTitle>
              </DialogHeader>

              <form
                onSubmit={handleSubmit((data) =>
                  RegisterGroupMutation.mutate(data),
                )}
                className="flex h-full w-full items-center justify-around p-4 gap-2 shadow-md"
              >
                <input
                  type="text"
                  {...register("type")}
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

        {dataGroup?.length ? (
          <div className="grid gap-2">
            {dataGroup.map((group, index) => {
              const groupId = group.Id;
              const groupKey = groupId ?? `${group.type}-${index}`;
              const isEditingGroup =
                groupId !== undefined && editingGroupId === groupId;

              return (
                <div key={groupKey} className="flex items-center gap-2">
                  <Sheet
                    open={openGroupId === groupKey}
                    onOpenChange={(isOpen) => {
                      setOpenGroupId(isOpen ? groupKey : null);
                      if (!isOpen) {
                        handleSetSelectedGroupId(null);
                        handleSetSelectedStage(null);
                        handleSetClientCredential(null);
                        handleSetFindClientState(false);
                        handleSetFindClientCredential(null);
                      }
                    }}
                  >
                    <div
                      onClick={() => {
                        if (!isEditingGroup) {
                          setOpenGroupId(groupKey);
                          handleSetSelectedGroupId(groupId ?? null);
                        }
                      }}
                      className="flex w-full items-center gap-2 rounded-bl-[4px] rounded-tl-[4px] border p-2 shadow-md hover:opacity-60"
                    >
                      <BookmarkIcon
                        fill={group.color}
                        color={group.color}
                        size={20}
                      />
                      {isEditingGroup && groupId ? (
                        <form
                          onSubmit={handleSubmit((data) =>
                            editGroupMutation.mutate({ groupId, data }),
                          )}
                          onClick={(event) => event.stopPropagation()}
                          className="flex w-full items-center gap-2"
                        >
                          <input
                            type="text"
                            {...register("type")}
                            aria-label="Nome do Grupo"
                            className="w-full rounded-[4px] border bg-white p-2 text-[12px] text-muted-foreground outline-none focus:border-primary focus:ring-0"
                          />
                          <input
                            type="color"
                            {...register("color")}
                            aria-label="Cor do Grupo"
                            className="h-9 w-12 cursor-pointer rounded border bg-white p-1"
                          />
                          <div className="flex shrink-0 gap-2 rounded-2xl bg-slate-100 p-2">
                            <button
                              type="button"
                              onClick={handleCancelGroupNameEdit}
                              aria-label="Cancelar edição do nome do Grupo"
                              className="rounded-bl-[4px] rounded-tl-[4px] border bg-slate-50 p-2 shadow-md hover:opacity-60"
                            >
                              <XIcon size={16} />
                            </button>
                            <button
                              type="submit"
                              aria-label="Confirmar nome do Grupo"
                              className="rounded-br-[4px] rounded-tr-[4px] border bg-slate-50 p-2 shadow-md hover:opacity-60"
                            >
                              <PlusIcon size={16} />
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <span>{group.type}</span>
                          {groupId && (
                            <small className="text-muted-foreground">
                              {truncateText(groupId)}
                            </small>
                          )}
                        </>
                      )}
                    </div>
                    <SheetContent
                      onInteractOutside={(event) => event.preventDefault()}
                      onEscapeKeyDown={(event) => event.preventDefault()}
                      side="right"
                    >
                      <GroupSheet
                        color={group.color}
                        type={group.type}
                        Id={group.Id}
                        onGroupDeleted={handleGroupDeleted}
                      />
                    </SheetContent>
                  </Sheet>
                  {groupId && !isEditingGroup && (
                    <button
                      type="button"
                      onClick={() => {
                        reset({ ...group });
                        setEditingGroupId(groupId);
                      }}
                      aria-label={`Editar ${group.type}`}
                      className="rounded-br-[4px] rounded-tr-[4px] border p-2 shadow-md hover:opacity-60"
                    >
                      <CogIcon />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid gap-1 shadow-md rounded-md p-2">
            <p className="flex gap-2 items-center text-accent-foreground">
              Não há Grupos <FaceNeutralIcon size={20} />
            </p>
            <small className="flex gap-2 items-center text-muted-foreground">
              Crie seus próprios Grupos de trabalho
            </small>
          </div>
        )}
      </div>
    </>
  );
}
