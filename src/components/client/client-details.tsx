import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import Cookies from "js-cookie";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowRightLeft,
  ArrowRightLeftIcon,
  BookmarkIcon,
  CheckIcon,
  LoaderCircle,
  SendHorizontalIcon,
  SquareIcon,
  SquarePen,
  Trash2Icon,
  UserRound,
  XIcon,
} from "lucide-react";
import { useContext, useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Axios } from "@/utils/axios";
import { AppContext, type ClientProps } from "@/utils/app-context";
import { NotificationFail, NotificationSuccess } from "@/utils/notification";
import { truncateText } from "@/utils/text-small";
import { formatDate } from "@/utils/format-date";
import { DeleteConfirmationDialog } from "../ui/delete-confirmation-dialog";
import Schedule from "./shedule";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "../ui/dialog";

const answersSchema = z.array(
  z.object({
    Id: z.string().min(1),
    recordId: z.string().min(1),
    option: z.string(),
    type: z.string().min(1),
    content: z.string(),
  }),
);

const recordResponseSchema = z.object({
  record: z.object({
    Id: z.string().min(1),
  }),
});

const answerEditSchema = z.object({
  content: z.string().trim().min(1, "Informe um valor."),
});

const messageResponseSchema = z.object({
  message: z.string(),
});

const optionsSchema = z.array(
  z.object({
    Id: z.string().min(1),
    option: z.string().min(1),
    type: z.string().min(1),
  }),
);

const groupsSchema = z.array(
  z.object({
    Id: z.string().min(1),
    type: z.string().min(1),
    color: z.string().min(1),
  }),
);

const stagesSchema = z.array(
  z.object({
    Id: z.string().min(1),
    name: z.string().min(1),
    color: z.string().min(1),
  }),
);

const migrationFormSchema = z.object({
  groupId: z.string().min(1, "Selecione um grupo."),
  stageId: z.string().min(1, "Selecione uma etapa."),
});

type Answers = z.infer<typeof answersSchema>;
type Options = z.infer<typeof optionsSchema>;
type AnswerEdit = z.infer<typeof answerEditSchema>;
type AnswerEditRequest = AnswerEdit & { answerId: string };
type Group = z.infer<typeof groupsSchema>[number];
type Stage = z.infer<typeof stagesSchema>[number];
type MigrationForm = z.infer<typeof migrationFormSchema>;

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    return String(error.response?.data?.message || error.message);
  }
  return error instanceof Error ? error.message : "Ocorreu um erro inesperado.";
}

function getInputType(type: string) {
  return type === "date" || type === "time" ? type : "text";
}

export default function ClientDetails({ Id, name }: ClientProps) {
  const { handleSetClientCredential } = useContext(AppContext);
  const [editingAnswerId, setEditingAnswerId] = useState<string | null>(null);
  const [answerContents, setAnswerContents] = useState<Record<string, string>>(
    {},
  );
  const [loadingOptionId, setLoadingOptionId] = useState<string | null>(null);
  const [isMigrationActive, setIsMigrationActive] = useState(false);
  const queryClient = useQueryClient();
  const answerQueryKey = ["answers", Id];
  const migrationGroupQueryKey = ["migration", "groups"];

  const {
    control: migrationControl,
    handleSubmit: handleMigrationSubmit,
    setValue: setMigrationValue,
    reset: resetMigration,
    formState: { errors: migrationErrors },
  } = useForm<MigrationForm>({
    resolver: zodResolver(migrationFormSchema),
    defaultValues: { groupId: "", stageId: "" },
  });
  const selectedGroupId = useWatch({
    control: migrationControl,
    name: "groupId",
  });
  const selectedStageId = useWatch({
    control: migrationControl,
    name: "stageId",
  });

  const {
    data: migrationGroups,
    error: migrationGroupsError,
    isPending: areMigrationGroupsPending,
  } = useQuery({
    queryKey: migrationGroupQueryKey,
    queryFn: handleGetMigrationGroups,
    enabled: isMigrationActive,
    retry: false,
  });

  const selectedMigrationGroup = migrationGroups?.find(
    (group) => group.Id === selectedGroupId,
  );

  const {
    data: migrationStages,
    error: migrationStagesError,
    isPending: areMigrationStagesPending,
  } = useQuery({
    queryKey: ["migration", "stages", selectedGroupId],
    queryFn: () => handleGetMigrationStages(selectedGroupId),
    enabled: isMigrationActive && Boolean(selectedGroupId),
    retry: false,
  });

  const selectedMigrationStage = migrationStages?.find(
    (stage) => stage.Id === selectedStageId,
  );

  async function handleGetMigrationGroups(): Promise<Group[]> {
    try {
      const accessToken = Cookies.get("token");
      const response = await Axios.get("/admin/groups", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      return groupsSchema.parse(response.data);
    } catch (error) {
      NotificationFail("Falha ao carregar grupos", getErrorMessage(error));
      throw error;
    }
  }

  async function handleGetMigrationStages(groupId: string): Promise<Stage[]> {
    try {
      const accessToken = Cookies.get("token");
      const response = await Axios.get(`/admin/stages/group/${groupId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      return stagesSchema.parse(response.data);
    } catch (error) {
      NotificationFail("Falha ao carregar etapas", getErrorMessage(error));
      throw error;
    }
  }

  const migrateRecordMutation = useMutation({
    mutationFn: async ({ groupId, stageId }: MigrationForm) => {
      try {
        const accessToken = Cookies.get("token");
        const config = {
          headers: { Authorization: `Bearer ${accessToken}` },
        };
        const recordResponse = await Axios.get(
          `/admin/records/by-client/${Id}`,
          config,
        );
        const recordId = recordResponseSchema.parse(recordResponse.data).record
          .Id;
        const response = await Axios.patch(
          `/admin/records/${recordId}`,
          { groupId, stageId },
          config,
        );
        return response.data;
      } catch (error) {
        NotificationFail("Falha ao migrar contato", getErrorMessage(error));
        throw error;
      }
    },
    onSuccess: (_, { stageId }) => {
      NotificationSuccess("Contato migrado!");
      resetMigration({ groupId: "", stageId: "" });
      setIsMigrationActive(false);
      queryClient.setQueriesData<{ Id: string; name: string }[]>(
        { queryKey: ["clients", "stage"] },
        (clients) => clients?.filter((client) => client.Id !== Id),
      );
      queryClient.setQueryData<{ Id: string; name: string }[]>(
        ["clients", "stage", stageId],
        (clients) =>
          clients && !clients.some((client) => client.Id === Id)
            ? [...clients, { Id, name }]
            : clients,
      );
      void queryClient.invalidateQueries({ queryKey: ["clients", "stage"] });
      void queryClient.invalidateQueries({
        queryKey: ["schedules-by-date"],
        exact: false,
      });
      handleSetClientCredential(null);
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AnswerEdit>({
    resolver: zodResolver(answerEditSchema),
    defaultValues: { content: "" },
  });

  const { data: answers, isPending: isAnswersPending } = useQuery({
    queryKey: answerQueryKey,
    queryFn: handleGetAnswers,
    enabled: Boolean(Id),
    retry: false,
  });

  useEffect(() => {
    const message =
      migrationErrors.groupId?.message || migrationErrors.stageId?.message;
    if (message) NotificationFail("Migração inválida", message);
  }, [migrationErrors.groupId?.message, migrationErrors.stageId?.message]);

  useEffect(() => {
    if (errors.content?.message) {
      NotificationFail("Resposta inválida", errors.content.message);
    }
  }, [errors.content?.message]);

  useEffect(() => {
    if (!Id) {
      NotificationFail(
        "Registro inválido",
        "Não foi possível carregar as respostas sem o ID do registro.",
      );
    }
  }, [Id]);

  useEffect(() => {
    if (
      isMigrationActive &&
      !areMigrationGroupsPending &&
      !migrationGroupsError &&
      migrationGroups?.length === 0
    ) {
      NotificationFail(
        "Nenhum grupo encontrado",
        "Não há grupos disponíveis para migrar este contato.",
      );
    }
  }, [
    areMigrationGroupsPending,
    isMigrationActive,
    migrationGroups,
    migrationGroupsError,
  ]);

  useEffect(() => {
    if (
      isMigrationActive &&
      selectedGroupId &&
      !areMigrationStagesPending &&
      !migrationStagesError &&
      migrationStages?.length === 0
    ) {
      NotificationFail(
        "Nenhuma etapa encontrada",
        "Não há etapas disponíveis neste grupo.",
      );
    }
  }, [
    areMigrationStagesPending,
    isMigrationActive,
    migrationStages,
    migrationStagesError,
    selectedGroupId,
  ]);

  const editAnswerMutation = useMutation({
    mutationFn: handleEditAnswer,
    onSuccess: (_response, editedAnswer) => {
      queryClient.setQueryData<Answers>(answerQueryKey, (currentAnswers) =>
        currentAnswers?.map((answer) =>
          answer.Id === editedAnswer.answerId
            ? { ...answer, content: editedAnswer.content }
            : answer,
        ),
      );
      setEditingAnswerId(null);
      reset({ content: "" });
      void queryClient.invalidateQueries({ queryKey: answerQueryKey });
    },
  });

  const deleteAnswerMutation = useMutation({
    mutationFn: handleDeleteAnswer,
    onSuccess: (_response, deletedAnswerId) => {
      queryClient.setQueryData<Answers>(answerQueryKey, (currentAnswers) =>
        currentAnswers?.filter((answer) => answer.Id !== deletedAnswerId),
      );
      if (editingAnswerId === deletedAnswerId) {
        setEditingAnswerId(null);
        reset({ content: "" });
      }
      void queryClient.invalidateQueries({ queryKey: answerQueryKey });
    },
  });

  async function handleGetAnswers(): Promise<Answers> {
    try {
      const accessToken = Cookies.get("token");
      const config = {
        headers: { Authorization: `Bearer ${accessToken}` },
      };
      const recordResponse = await Axios.get(
        `/admin/records/by-client/${Id}`,
        config,
      );
      const recordId = recordResponseSchema.parse(recordResponse.data).record
        .Id;
      const response = await Axios.get(
        `/admin/answers/record/${recordId}`,
        config,
      );

      return answersSchema.parse(response.data);
    } catch (error) {
      NotificationFail("Falha ao carregar respostas", getErrorMessage(error));
      throw error;
    }
  }

  const optionsQuery = useQuery({
    queryKey: ["options"],
    enabled: Boolean(Id),
    retry: false,
    queryFn: async (): Promise<Options> => {
      const accessToken = Cookies.get("token");
      if (!accessToken) {
        throw new Error("Sua sessão expirou. Entre novamente.");
      }

      const response = await Axios.get("/admin/options", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      return optionsSchema.parse(response.data);
    },
  });

  const remainingOptions = optionsQuery.data?.filter(
    (option) => !answers?.some((answer) => answer.option === option.option),
  );

  const createAnswerMutation = useMutation({
    onMutate: (option: Options[number]) => {
      setLoadingOptionId(option.Id);
    },
    mutationFn: async (option: Options[number]) => {
      const content = answerContents[option.Id]?.trim();
      if (!content) {
        throw new Error("Informe um valor.");
      }

      const accessToken = Cookies.get("token");
      if (!accessToken) {
        throw new Error("Sua sessão expirou. Entre novamente.");
      }

      const config = {
        headers: { Authorization: `Bearer ${accessToken}` },
      };
      const recordResponse = await Axios.get(
        `/admin/records/by-client/${encodeURIComponent(Id)}`,
        config,
      );
      const recordId = recordResponseSchema.parse(recordResponse.data).record
        .Id;

      const response = await Axios.post(
        "/admin/answers",
        {
          recordId,
          option: option.option,
          type: option.type,
          content,
        },
        config,
      );

      return response.data;
    },
    onSettled: () => {
      setLoadingOptionId(null);
    },
    onSuccess: async (_response, option) => {
      NotificationSuccess("Resposta criada!");
      setAnswerContents((current) => ({
        ...current,
        [option.Id]: "",
      }));
      await queryClient.refetchQueries({
        queryKey: answerQueryKey,
        exact: true,
      });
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

  async function handleEditAnswer({ answerId, content }: AnswerEditRequest) {
    try {
      const accessToken = Cookies.get("token");
      const response = await Axios.patch(
        `/admin/answers/${answerId}`,
        { content },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      const parsedResponse = messageResponseSchema.parse(response.data);
      NotificationSuccess("Resposta editada!", parsedResponse.message);
      return parsedResponse;
    } catch (error) {
      NotificationFail("Falha ao editar resposta", getErrorMessage(error));
      throw error;
    }
  }

  async function handleDeleteAnswer(answerId: string) {
    try {
      const accessToken = Cookies.get("token");
      const response = await Axios.delete(`/admin/answers/${answerId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const parsedResponse = messageResponseSchema.parse(response.data);
      NotificationSuccess("Resposta excluída!", parsedResponse.message);
      return parsedResponse;
    } catch (error) {
      NotificationFail("Falha ao excluir resposta", getErrorMessage(error));
      throw error;
    }
  }

  const deleteClientMutation = useMutation({
    mutationFn: handleDeleteClient,
    onSuccess: (_, deletedClientId) => {
      queryClient.setQueriesData<{ Id: string }[]>(
        { queryKey: ["clients", "stage"] },
        (clients) => clients?.filter((client) => client.Id !== deletedClientId),
      );
      void queryClient.invalidateQueries({ queryKey: ["clients", "stage"] });
      queryClient.removeQueries({ queryKey: answerQueryKey });
      handleSetClientCredential(null);
    },
  });

  async function handleDeleteClient(clientId: string) {
    try {
      const accessToken = Cookies.get("token");
      const response = await Axios.delete(`/admin/clients/${clientId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const parsedResponse = messageResponseSchema.parse(response.data);
      NotificationSuccess("Cliente excluído!", parsedResponse.message);
      return parsedResponse;
    } catch (error) {
      NotificationFail("Falha ao excluir cliente", getErrorMessage(error));
      throw error;
    }
  }

  function handleCancelEdit() {
    setEditingAnswerId(null);
    reset({ content: "" });
  }

  function startEditing(answerId: string, content: string) {
    reset({ content });
    setEditingAnswerId(answerId);
  }

  return (
    <>
      <main className="grid gap-6">
        <div className="flex items-center gap-2 p-2 shadow-md">
          <button
            type="button"
            onClick={() => handleSetClientCredential(null)}
            aria-label="Voltar para clientes"
            className="cursor-pointer rounded-[4px] p-2 text-muted-foreground shadow-md"
          >
            <ArrowLeftIcon size={16} />
          </button>
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-muted">
              <UserRound size={16} className="text-muted-foreground" />
            </div>
            <p className="text-accent-foreground">
              {name.length > 6 ? name.slice(0, 6) : name}
            </p>
            <small className="text-muted-foreground">
              {truncateText(Id)?.slice(0, 4)}
            </small>
            <DeleteConfirmationDialog
              onConfirm={() => deleteClientMutation.mutate(Id)}
            >
              <button
                type="button"
                disabled={deleteClientMutation.isPending}
                aria-label={`Excluir cliente ${name}`}
                className="flex cursor-pointer items-center gap-2 rounded-[4px] bg-red-300 px-2 text-red-800 shadow-md disabled:cursor-not-allowed disabled:opacity-50"
              >
                <small>
                  {deleteClientMutation.isPending ? "Excluindo..." : "Deletar"}
                </small>
                <XIcon size={16} />
              </button>
            </DeleteConfirmationDialog>
          </div>
        </div>
        <div className="max-h-[90vh] overflow-auto">
          <div className="grid items-start grid-cols-1 gap-2 p-2">
            <Schedule Id={Id} />
          </div>
          <div className="grid max-h-[70vh] gap-4 overflow-y-auto p-4">
            {!Id ? null : isAnswersPending ? (
              <p role="status" className="text-sm text-muted-foreground">
                Carregando respostas...
              </p>
            ) : (
              <>
                <Dialog
                  open={isMigrationActive}
                  onOpenChange={(open) => {
                    setIsMigrationActive(open);
                    if (!open) {
                      resetMigration({ groupId: "", stageId: "" });
                    }
                  }}
                >
                  <DialogTrigger asChild>
                    <Button
                      variant={"outline"}
                      className="flex h-5 w-fit items-center justify-start gap-2 p-2 text-muted-foreground"
                    >
                      Fazer Migração <ArrowRightLeft size={16} />
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    {!selectedGroupId ? (
                      <div className="mt-5 flex flex-col gap-1">
                        <span className="p-1 text-muted-foreground">
                          Selecione o grupo
                        </span>
                        {areMigrationGroupsPending ? (
                          <p className="p-2 text-sm text-muted-foreground">
                            Carregando grupos...
                          </p>
                        ) : (
                          migrationGroups?.map((group) => (
                            <div
                              key={group.Id}
                              className="flex items-center justify-between gap-2 rounded-[4px] border border-slate-300 px-2"
                            >
                              <div className="flex items-center gap-1">
                                <BookmarkIcon
                                  color={group.color || "blue"}
                                  fill={group.color || "blue"}
                                />
                                <p>{group.type}</p>
                              </div>
                              <Button
                                type="button"
                                variant="outline"
                                className="h-5"
                                onClick={() => {
                                  setMigrationValue("groupId", group.Id);
                                  setMigrationValue("stageId", "");
                                }}
                              >
                                Selecionar
                                <ArrowRightIcon />
                              </Button>
                            </div>
                          ))
                        )}
                      </div>
                    ) : !selectedStageId ? (
                      <div className="mt-5 flex flex-col gap-1">
                        <span className="p-1 text-muted-foreground">
                          Selecione a etapa
                        </span>
                        {areMigrationStagesPending ? (
                          <p className="p-2 text-sm text-muted-foreground">
                            Carregando etapas...
                          </p>
                        ) : (
                          migrationStages?.map((stage) => (
                            <div
                              key={stage.Id}
                              className="flex items-center justify-between gap-2 rounded-[4px] border border-slate-300 px-2"
                            >
                              <div className="flex items-center gap-1">
                                <SquareIcon
                                  color={stage.color || "blue"}
                                  fill={stage.color || "blue"}
                                />
                                <p>{stage.name}</p>
                              </div>
                              <Button
                                type="button"
                                variant="outline"
                                className="h-5"
                                onClick={() =>
                                  setMigrationValue("stageId", stage.Id)
                                }
                              >
                                Selecionar
                                <ArrowRightIcon />
                              </Button>
                            </div>
                          ))
                        )}
                        <div className="flex justify-start">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                              setMigrationValue("stageId", "");
                              setMigrationValue("groupId", "");
                            }}
                          >
                            <ArrowLeftIcon />
                            Voltar
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center text-muted-foreground">
                          <div className="flex items-center">
                            <BookmarkIcon
                              color={selectedMigrationGroup?.color || "blue"}
                              fill={selectedMigrationGroup?.color || "blue"}
                            />
                            <p>{selectedMigrationGroup?.type}</p>
                          </div>
                          <ArrowRightIcon />
                          <div className="flex items-center">
                            <SquareIcon
                              color={selectedMigrationStage?.color || "blue"}
                              fill={selectedMigrationStage?.color || "blue"}
                            />
                            <p>{selectedMigrationStage?.name}</p>
                          </div>
                        </div>
                        <div className="flex justify-end">
                          <Button
                            type="button"
                            variant="outline"
                            disabled={migrateRecordMutation.isPending}
                            onClick={handleMigrationSubmit((data) =>
                              migrateRecordMutation.mutate(data),
                            )}
                          >
                            Confirmar Migração
                            <ArrowRightLeftIcon />
                          </Button>
                        </div>
                      </div>
                    )}
                  </DialogContent>
                </Dialog>
                {answers?.map((answer) => {
                  const isEditing = editingAnswerId === answer.Id;
                  const inputType = getInputType(answer.type);

                  return (
                    <div
                      key={answer.Id}
                      className={`flex items-start gap-2 border-b border-b-slate-200 pb-3 ${
                        answer.type === "text"
                          ? "bg-slate-100 shadow-md p-2 rounded-md text-accent-foreground"
                          : answer.type === "textarea"
                            ? "bg-amber-200 shadow-md p-2 rounded-md text-accent-foreground"
                            : answer.type === "date"
                              ? "bg-sky-200 shadow-md p-2 rounded-md text-accent-foreground"
                              : answer.type === "time"
                                ? "bg-green-200 shadow-md p-2 rounded-md text-accent-foreground"
                                : "bg-transparent"
                      }`}
                    >
                      <div className="grid w-full gap-2 text-muted-foreground">
                        <small>{answer.option}</small>
                        {isEditing ? (
                          <form
                            onSubmit={handleSubmit((data) =>
                              editAnswerMutation.mutate({
                                answerId: answer.Id,
                                content: data.content,
                              }),
                            )}
                            className="grid gap-2"
                          >
                            {answer.type === "textarea" ? (
                              <textarea
                                {...register("content")}
                                aria-label={`Editar ${answer.option}`}
                                placeholder="Alterações"
                                disabled={editAnswerMutation.isPending}
                                className="w-full max-w-full resize-y rounded-[4px] border-b border-b-slate-300 p-2 outline-hidden"
                              />
                            ) : (
                              <input
                                {...register("content")}
                                aria-label={`Editar ${answer.option}`}
                                placeholder="Alterações"
                                type={inputType}
                                disabled={editAnswerMutation.isPending}
                                className="w-full max-w-full rounded-[4px] border-b border-b-slate-300 p-2 outline-hidden"
                              />
                            )}
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={handleCancelEdit}
                                aria-label={`Cancelar edição de ${answer.option}`}
                                disabled={editAnswerMutation.isPending}
                                className="cursor-pointer p-2 text-muted-foreground shadow-md hover:opacity-60 disabled:opacity-50"
                              >
                                <XIcon size={20} />
                              </button>
                              <button
                                type="submit"
                                aria-label={`Salvar ${answer.option}`}
                                disabled={editAnswerMutation.isPending}
                                className="cursor-pointer p-2 text-muted-foreground shadow-md hover:opacity-60 disabled:opacity-50"
                              >
                                <CheckIcon size={20} />
                              </button>
                            </div>
                          </form>
                        ) : (
                          <p className="whitespace-pre-wrap break-all">
                            {answer.type === "date" || answer.type === "time"
                              ? formatDate(answer.content, answer.type) || "—"
                              : answer.content || "—"}
                          </p>
                        )}
                      </div>
                      {!isEditing && (
                        <div className="flex-col shrink-0 gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              startEditing(answer.Id, answer.content)
                            }
                            aria-label={`Editar ${answer.option}`}
                            className="cursor-pointer p-2 text-muted-foreground shadow-md hover:opacity-60"
                          >
                            <SquarePen size={20} />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              deleteAnswerMutation.mutate(answer.Id)
                            }
                            aria-label={`Excluir resposta ${answer.option}`}
                            disabled={deleteAnswerMutation.isPending}
                            className="cursor-pointer p-2 text-muted-foreground shadow-md hover:opacity-60 disabled:opacity-50"
                          >
                            <Trash2Icon size={20} />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
                {remainingOptions?.length ? (
                  <div className="grid gap-2 p-2 max-h-[80vh] overflow-auto">
                    {remainingOptions.map((option) => (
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
                ) : null}
              </>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
