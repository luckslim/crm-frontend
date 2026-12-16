import { Clock8Icon, PlusIcon, SquarePenIcon, XIcon } from "lucide-react";
import {
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "../ui/sheet";
import { Button } from "../ui/button";
import { useState } from "react";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Cookies from "js-cookie";
import axios from "axios";
import { Axios } from "@/utils/axios";
import { NotificationFail, NotificationSuccess } from "@/utils/notification";

const timeSchema = z.object({
  time: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Informe um horário válido"),
});

type TimeForm = z.infer<typeof timeSchema>;

const timesResponseSchema = z.object({
  times: z.array(
    z.object({
      Id: z.string(),
      time: z.string(),
      dateOfCreation: z.string(),
    }),
  ),
});

const messageResponseSchema = z.object({
  message: z.string(),
});

type TimeItem = z.infer<typeof timesResponseSchema>["times"][number];

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    return String(error.response?.data?.message || error.message);
  }
  return error instanceof Error ? error.message : "Ocorreu um erro inesperado.";
}

export default function SheetTime() {
  const [stateAddButton, SetStateAddButton] = useState<boolean>(false);
  const [editingTimeId, setEditingTimeId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const addForm = useForm<TimeForm>({
    resolver: zodResolver(timeSchema),
    defaultValues: { time: "" },
  });

  const editForm = useForm<TimeForm>({
    resolver: zodResolver(timeSchema),
    defaultValues: { time: "" },
  });

  const timesQuery = useQuery({
    queryKey: ["times"],
    queryFn: handleGetTimes,
    retry: false,
  });

  const createTimeMutation = useMutation({
    mutationFn: handleCreateTime,
    onSuccess: () => {
      addForm.reset({ time: "" });
      SetStateAddButton(false);
      void queryClient.invalidateQueries({ queryKey: ["times"] });
    },
  });

  const editTimeMutation = useMutation({
    mutationFn: handleEditTime,
    onSuccess: () => {
      setEditingTimeId(null);
      editForm.reset({ time: "" });
      void queryClient.invalidateQueries({ queryKey: ["times"] });
    },
  });

  const deleteTimeMutation = useMutation({
    mutationFn: handleDeleteTime,
    onSuccess: (_data, deletedTimeId) => {
      queryClient.setQueryData<TimeItem[]>(
        ["times"],
        (currentTimes) =>
          currentTimes?.filter((item) => item.Id !== deletedTimeId),
      );
      if (editingTimeId === deletedTimeId) {
        setEditingTimeId(null);
        editForm.reset({ time: "" });
      }
      void queryClient.invalidateQueries({ queryKey: ["times"] });
    },
  });

  async function handleGetTimes(): Promise<TimeItem[]> {
    try {
      const accessToken = Cookies.get("token");
      const response = await Axios.get("/admin/times", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      return timesResponseSchema.parse(response.data).times;
    } catch (error) {
      if (
        axios.isAxiosError(error) &&
        error.response?.status === 404 &&
        String(error.response.data?.message).toLocaleLowerCase().includes("horário")
      ) {
        return [];
      }

      NotificationFail("Falha ao carregar horários", getErrorMessage(error));
      throw error;
    }
  }

  async function handleCreateTime(data: TimeForm) {
    try {
      timeSchema.parse(data);
      const accessToken = Cookies.get("token");
      const response = await Axios.post(
        "/admin/times",
        { time: data.time },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      const result = messageResponseSchema.parse(response.data);
      NotificationSuccess("Horário criado!", result.message);
    } catch (error) {
      NotificationFail("Falha ao criar horário", getErrorMessage(error));
      throw error;
    }
  }

  async function handleEditTime({
    timeId,
    data,
  }: {
    timeId: string;
    data: TimeForm;
  }) {
    try {
      timeSchema.parse(data);
      const accessToken = Cookies.get("token");
      const response = await Axios.patch(
        `/admin/times/${timeId}`,
        { time: data.time },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      const result = messageResponseSchema.parse(response.data);
      NotificationSuccess("Horário editado!", result.message);
    } catch (error) {
      NotificationFail("Falha ao editar horário", getErrorMessage(error));
      throw error;
    }
  }

  async function handleDeleteTime(timeId: string) {
    try {
      const accessToken = Cookies.get("token");
      const response = await Axios.delete(`/admin/times/${timeId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const result = messageResponseSchema.parse(response.data);
      NotificationSuccess("Horário excluído!", result.message);
    } catch (error) {
      NotificationFail("Falha ao excluir horário", getErrorMessage(error));
      throw error;
    }
  }

  function startEditing(item: TimeItem) {
    setEditingTimeId(item.Id);
    editForm.reset({ time: item.time });
  }

  return (
    <>
      <SheetContent side="top">
        <SheetHeader>
          <SheetTitle className="flex gap-2 items-center text-muted-foreground">
            Horários
            {stateAddButton ? (
              <form
                className="flex bg-sky-100 text-sm shadow-md p-2 rounded-md items-center gap-2"
                onSubmit={addForm.handleSubmit((data) =>
                  createTimeMutation.mutate(data),
                )}
              >
                <p>Adicionar</p>
                <input
                  type="time"
                  {...addForm.register("time")}
                  className="p-2 shadow-sm bg-slate-50 rounded-md outline-none border-b border-slate-400"
                />
                <button
                  type="submit"
                  disabled={createTimeMutation.isPending}
                  className="p-2 shadow-md bg-sky-400 text-white cursor-pointer rounded-md hover:opacity-60"
                  aria-label="Adicionar horário"
                >
                  <PlusIcon size={16} />
                </button>
              </form>
            ) : (
              <Button
                onClick={() => SetStateAddButton(true)}
                variant={"outline"}
                className="h-5 hover:opacity-60 cursor-pointer"
              >
                Adicionar <PlusIcon size={12} />
              </Button>
            )}
          </SheetTitle>
          <SheetDescription>
            <small className="text-muted-foreground">
              Configure seus horários de agendamentos...
            </small>
          </SheetDescription>
          <div className="grid grid-cols-3 p-2 shadow-md rounded-md gap-2 justify-center  text-muted-foreground">
            {timesQuery.data?.map((item) => (
              <div key={item.Id} className="flex justify-center gap-1">
                {editingTimeId === item.Id ? (
                  <form
                    className="flex"
                    onSubmit={editForm.handleSubmit((data) =>
                      editTimeMutation.mutate({ timeId: item.Id, data }),
                    )}
                  >
                    <input
                      type="time"
                      {...editForm.register("time")}
                      className="h-6 px-2 bg-yellow-50 rounded-bl-sm rounded-tl-sm outline-none"
                    />
                    <button
                      type="submit"
                      disabled={editTimeMutation.isPending}
                      className="px-2 h-6 bg-yellow-100 rounded-br-sm rounded-tr-sm hover:opacity-60 cursor-pointer"
                      aria-label={`Editar horário ${item.time}`}
                    >
                      <SquarePenIcon size={16} />
                    </button>
                  </form>
                ) : (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => startEditing(item)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        startEditing(item);
                      }
                    }}
                    className="flex px-2 h-6 gap-2 items-center bg-yellow-50 rounded-bl-sm rounded-tl-sm hover:opacity-60 cursor-pointer"
                  >
                    <p>{item.time}</p>
                    <Clock8Icon size={16} />
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => deleteTimeMutation.mutate(item.Id)}
                  disabled={deleteTimeMutation.isPending}
                  className="px-2 h-6 bg-yellow-100 rounded-br-sm rounded-tr-sm hover:opacity-60 cursor-pointer"
                  aria-label={`Excluir horário ${item.time}`}
                >
                  <XIcon size={16} />
                </button>
              </div>
            ))}
          </div>
        </SheetHeader>
      </SheetContent>
    </>
  );
}
