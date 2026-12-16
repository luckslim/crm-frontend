import {
  CalendarCheckIcon,
  PlusIcon,
  SquarePenIcon,
  XIcon,
} from "lucide-react";
import axios from "axios";
import Cookies from "js-cookie";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Axios } from "@/utils/axios";
import { formatDate } from "@/utils/format-date";
import { NotificationFail, NotificationSuccess } from "@/utils/notification";
import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";
import { Button } from "../ui/button";

const recordResponseSchema = z.object({
  record: z.object({ Id: z.string().min(1) }),
});

const schedulesResponseSchema = z.object({
  sched: z.array(
    z.object({
      Id: z.string().min(1),
      content: z.string(),
      timeId: z.string(),
      date: z.string(),
    }),
  ),
});

const availableTimesResponseSchema = z.object({
  times: z.array(
    z.object({
      Id: z.string(),
      time: z.string(),
    }),
  ),
});

const allTimesResponseSchema = z.object({
  times: z.array(
    z.object({
      Id: z.string(),
      time: z.string(),
    }),
  ),
});

const createScheduleSchema = z.object({
  content: z.string().trim().min(1, "Informe o texto"),
  date: z.string().min(1, "Selecione uma data"),
  timeId: z.string().min(1, "Selecione um horário"),
});

const editScheduleSchema = z.object({
  content: z.string().trim().min(1, "Informe o texto"),
  date: z.string().min(1, "Selecione uma data"),
  timeId: z.string().min(1, "Selecione um horário"),
});

type CreateScheduleForm = z.infer<typeof createScheduleSchema>;
type EditScheduleForm = z.infer<typeof editScheduleSchema>;
type ScheduleItem = z.infer<typeof schedulesResponseSchema>["sched"][number];
type TimeItem = z.infer<typeof allTimesResponseSchema>["times"][number];

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    return String(error.response?.data?.message || error.message);
  }
  return error instanceof Error ? error.message : "Ocorreu um erro inesperado.";
}

function getSchedulesByClientUrl(clientId: string) {
  return `/admin/schedules/by-client/${encodeURIComponent(clientId)}`;
}

export default function Schedule({ Id }: { Id: string }) {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchDate, setSearchDate] = useState("");
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<ScheduleItem | null>(
    null,
  );
  const [editSearchDate, setEditSearchDate] = useState("");

  const createForm = useForm<CreateScheduleForm>({
    resolver: zodResolver(createScheduleSchema),
    defaultValues: { content: "", date: "", timeId: "" },
  });

  const editForm = useForm<EditScheduleForm>({
    resolver: zodResolver(editScheduleSchema),
    defaultValues: { content: "", date: "", timeId: "" },
  });

  const selectedDate = useWatch({
    control: createForm.control,
    name: "date",
  });

  const selectedEditDate = useWatch({
    control: editForm.control,
    name: "date",
  });

  const recordQuery = useQuery({
    queryKey: ["schedule-record", Id],
    queryFn: handleGetRecord,
    retry: false,
  });

  const recordId = recordQuery.data;

  const schedulesQuery = useQuery({
    queryKey: ["schedules", Id],
    queryFn: handleGetSchedules,
    enabled: Boolean(Id),
    retry: false,
  });

  const timesQuery = useQuery({
    queryKey: ["times"],
    queryFn: handleGetTimes,
    retry: false,
  });

  const availableTimesQuery = useQuery({
    queryKey: ["available-times", searchDate],
    queryFn: () => handleGetAvailableTimes(searchDate),
    enabled: Boolean(searchDate),
    retry: false,
  });

  const editAvailableTimesQuery = useQuery({
    queryKey: ["edit-available-times", editSearchDate],
    queryFn: () => handleGetAvailableTimes(editSearchDate),
    enabled: Boolean(editSearchDate),
    retry: false,
  });

  const createScheduleMutation = useMutation({
    mutationFn: handleCreateSchedule,
    onSuccess: () => {
      createForm.reset({ content: "", date: "", timeId: "" });
      setSearchDate("");
      setDialogOpen(false);
      void queryClient.invalidateQueries({ queryKey: ["schedules", Id] });
      void queryClient.invalidateQueries({ queryKey: ["schedules-by-date"] });
      void queryClient.invalidateQueries({ queryKey: ["available-times"] });
    },
  });

  const editScheduleMutation = useMutation({
    mutationFn: handleEditSchedule,
    onSuccess: () => {
      setEditDialogOpen(false);
      setEditingSchedule(null);
      setEditSearchDate("");
      editForm.reset({ content: "", date: "", timeId: "" });
      void queryClient.invalidateQueries({ queryKey: ["schedules", Id] });
      void queryClient.invalidateQueries({ queryKey: ["schedules-by-date"] });
      void queryClient.invalidateQueries({ queryKey: ["available-times"] });
      void queryClient.invalidateQueries({
        queryKey: ["edit-available-times"],
      });
    },
  });

  const deleteScheduleMutation = useMutation({
    mutationFn: handleDeleteSchedule,
    onSuccess: (_data, deletedScheduleId) => {
      queryClient.setQueryData<ScheduleItem[]>(
        ["schedules", Id],
        (currentSchedules) =>
          currentSchedules?.filter((item) => item.Id !== deletedScheduleId),
      );
      if (editingSchedule?.Id === deletedScheduleId) {
        setEditDialogOpen(false);
        setEditingSchedule(null);
        editForm.reset({ content: "", date: "", timeId: "" });
      }
      void queryClient.invalidateQueries({ queryKey: ["schedules", Id] });
      void queryClient.invalidateQueries({ queryKey: ["schedules-by-date"] });
    },
  });

  async function handleGetRecord(): Promise<string> {
    try {
      const accessToken = Cookies.get("token");
      const response = await Axios.get(
        `/admin/records/by-client/${encodeURIComponent(Id)}`,
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      return recordResponseSchema.parse(response.data).record.Id;
    } catch (error) {
      NotificationFail("Falha ao carregar a ficha", getErrorMessage(error));
      throw error;
    }
  }

  async function handleGetSchedules(): Promise<ScheduleItem[]> {
    try {
      const accessToken = Cookies.get("token");
      const response = await Axios.get(
        getSchedulesByClientUrl(Id),
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      return schedulesResponseSchema.parse(response.data).sched;
    } catch (error) {
      NotificationFail(
        "Falha ao carregar agendamentos",
        getErrorMessage(error),
      );
      throw error;
    }
  }

  async function handleGetTimes(): Promise<TimeItem[]> {
    try {
      const accessToken = Cookies.get("token");
      const response = await Axios.get("/admin/times", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      return allTimesResponseSchema.parse(response.data).times;
    } catch (error) {
      NotificationFail("Falha ao carregar horários", getErrorMessage(error));
      throw error;
    }
  }

  async function handleGetAvailableTimes(date: string): Promise<TimeItem[]> {
    try {
      const accessToken = Cookies.get("token");
      const response = await Axios.get("/admin/times/available", {
        params: { date: toScheduleDate(date) },
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      return availableTimesResponseSchema.parse(response.data).times;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return [];
      }
      NotificationFail("Falha ao buscar horários", getErrorMessage(error));
      throw error;
    }
  }

  async function handleCreateSchedule(data: CreateScheduleForm) {
    try {
      const accessToken = Cookies.get("token");
      const response = await Axios.post(
        "/admin/schedules",
        {
          recordId,
          content: data.content,
          timeId: data.timeId,
          date: toScheduleDate(data.date),
        },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      NotificationSuccess("Agendamento criado!", response.data?.message);
    } catch (error) {
      NotificationFail(
        "Falha ao cadastrar agendamento",
        getErrorMessage(error),
      );
      throw error;
    }
  }

  async function handleEditSchedule({
    schedule,
    data,
  }: {
    schedule: ScheduleItem;
    data: EditScheduleForm;
  }) {
    try {
      const accessToken = Cookies.get("token");
      const response = await Axios.patch(
        `/admin/schedules/${schedule.Id}`,
        {
          content: data.content,
          timeId: data.timeId,
          date: toScheduleDate(data.date),
        },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      NotificationSuccess("Agendamento editado!", response.data?.message);
    } catch (error) {
      NotificationFail("Falha ao editar agendamento", getErrorMessage(error));
      throw error;
    }
  }

  async function handleDeleteSchedule(scheduleId: string) {
    try {
      const accessToken = Cookies.get("token");
      const response = await Axios.delete(`/admin/schedules/${scheduleId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      NotificationSuccess("Agendamento excluído!", response.data?.message);
    } catch (error) {
      NotificationFail("Falha ao excluir agendamento", getErrorMessage(error));
      throw error;
    }
  }

  function toScheduleDate(value: string | Date) {
    if (value instanceof Date) return value.toISOString();
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return new Date(`${value}T12:00:00.000Z`).toISOString();
    }
    return new Date(value).toISOString();
  }

  function toInputDate(value: string | Date) {
    if (value instanceof Date) {
      return value.toISOString().slice(0, 10);
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
  }

  function startEditing(schedule: ScheduleItem) {
    const date = toInputDate(schedule.date);
    const currentTime = times.find(
      (item) => item.time === schedule.timeId,
    );
    setEditingSchedule(schedule);
    setEditSearchDate(date);
    editForm.reset({
      content: schedule.content,
      date,
      timeId: currentTime?.Id ?? "",
    });
    setEditDialogOpen(true);
  }

  function handleEditDateChange(value: string) {
    editForm.setValue("date", value, { shouldValidate: true });
    editForm.setValue("timeId", "", { shouldValidate: false });
    setEditSearchDate("");
  }

  function handleDateChange(value: string) {
    createForm.setValue("date", value, { shouldValidate: true });
    createForm.setValue("timeId", "");
    setSearchDate("");
  }

  const availableTimes = availableTimesQuery.data ?? [];
  const editAvailableTimes = editAvailableTimesQuery.data ?? [];
  const schedules = schedulesQuery.data ?? [];
  const times = timesQuery.data ?? [];

  return (
    <>
      <main>
        <div className="flex items-center justify-between p-2">
          <p className="flex items-center gap-2 text-muted-foreground text-md">
            <CalendarCheckIcon />
            Agenda
          </p>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                variant={"outline"}
                className="flex items-center gap-2 h-5"
              >
                Novo <PlusIcon size={16} />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <form
                className="grid gap-2 p-4 text-muted-foreground"
                onSubmit={createForm.handleSubmit((data) =>
                  createScheduleMutation.mutate(data),
                )}
              >
                <textarea
                  {...createForm.register("content")}
                  placeholder="Texto do agendamento"
                  className="border border-slate-300 rounded-md p-2"
                />
                {createForm.formState.errors.content && (
                  <small className="text-red-600">
                    {createForm.formState.errors.content.message}
                  </small>
                )}
                <input
                  type="date"
                  {...createForm.register("date", {
                    onChange: (event) => handleDateChange(event.target.value),
                  })}
                  className="border border-slate-300 rounded-md p-2"
                />
                {createForm.formState.errors.date && (
                  <small className="text-red-600">
                    {createForm.formState.errors.date.message}
                  </small>
                )}
                {selectedDate && (
                  <>
                    {availableTimesQuery.data !== undefined && (
                      <select
                        value={createForm.watch("timeId")}
                        onChange={(event) =>
                          createForm.setValue("timeId", event.target.value, {
                            shouldValidate: true,
                          })
                        }
                        className="border border-slate-300 rounded-md p-2"
                      >
                        <option value="">Selecione um horário</option>
                        {availableTimes.map((time) => (
                          <option key={time.Id} value={time.Id}>
                            {time.time}
                          </option>
                        ))}
                      </select>
                    )}
                    {createForm.formState.errors.timeId && (
                      <small className="text-red-600">
                        {createForm.formState.errors.timeId.message}
                      </small>
                    )}
                    <button
                      type={createForm.watch("timeId") ? "submit" : "button"}
                      disabled={
                        createScheduleMutation.isPending ||
                        availableTimesQuery.isFetching ||
                        !recordId
                      }
                      onClick={() => {
                        if (!createForm.watch("timeId")) {
                          setSearchDate(selectedDate);
                        }
                      }}
                      className="bg-black rounded-[4px] p-2 text-white cursor-pointer hover:opacity-60 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {createForm.watch("timeId")
                        ? "Cadastrar"
                        : "Buscar horários"}
                    </button>
                  </>
                )}
              </form>
            </DialogContent>
          </Dialog>
        </div>
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent>
            {editingSchedule && (
              <form
                className="grid gap-2 p-4 text-muted-foreground"
                onSubmit={editForm.handleSubmit((data) =>
                  editScheduleMutation.mutate({
                    schedule: editingSchedule,
                    data,
                  }),
                )}
              >
                <textarea
                  {...editForm.register("content")}
                  placeholder="Texto do agendamento"
                  className="border border-slate-300 rounded-md p-2"
                />
                {editForm.formState.errors.content && (
                  <small className="text-red-600">
                    {editForm.formState.errors.content.message}
                  </small>
                )}
                <input
                  type="date"
                  {...editForm.register("date", {
                    onChange: (event) =>
                      handleEditDateChange(event.target.value),
                  })}
                  className="border border-slate-300 rounded-md p-2"
                />
                {editForm.formState.errors.date && (
                  <small className="text-red-600">
                    {editForm.formState.errors.date.message}
                  </small>
                )}
                {selectedEditDate && (
                  <>
                    {editAvailableTimesQuery.data !== undefined && (
                      <select
                        value={editForm.watch("timeId")}
                        onChange={(event) =>
                          editForm.setValue("timeId", event.target.value, {
                            shouldValidate: true,
                          })
                        }
                        className="border border-slate-300 rounded-md p-2"
                      >
                        <option value="">Selecione um horário</option>
                        {[
                          ...(times.find(
                            (item) =>
                              item.time === editingSchedule.timeId,
                          )
                            ? [
                                times.find(
                                  (item) =>
                                    item.time === editingSchedule.timeId,
                                ) as TimeItem,
                              ]
                            : []),
                          ...editAvailableTimes.filter(
                            (item) =>
                              item.time !== editingSchedule.timeId,
                          ),
                        ].map((time) => (
                          <option key={time.Id} value={time.Id}>
                            {time.time}
                          </option>
                        ))}
                      </select>
                    )}
                    {editForm.formState.errors.timeId && (
                      <small className="text-red-600">
                        {editForm.formState.errors.timeId.message}
                      </small>
                    )}
                    <button
                      type={editForm.watch("timeId") ? "submit" : "button"}
                      disabled={
                        editScheduleMutation.isPending ||
                        editAvailableTimesQuery.isFetching
                      }
                      onClick={() => {
                        if (!editForm.watch("timeId")) {
                          setEditSearchDate(selectedEditDate);
                        }
                      }}
                      className="bg-black rounded-[4px] p-2 text-white cursor-pointer hover:opacity-60 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {editForm.watch("timeId") ? "Salvar" : "Buscar horários"}
                    </button>
                  </>
                )}
              </form>
            )}
          </DialogContent>
        </Dialog>
        <div className="flex p-2 max-w-full overflow-x-auto gap-2">
          {schedules.map((schedule) => {
            return (
              <div
                key={schedule.Id}
                className="max-w-[250px] grid gap-2 shrink-0 text-muted-foreground shadow-md bg-yellow-100 rounded-md p-2"
              >
                <div className="flex gap-2 items-center justify-end">
                  <button
                    type="button"
                    onClick={() => startEditing(schedule)}
                    className="p-2 shadow-sm rounded-[4px] cursor-pointer hover:opacity-60"
                    aria-label="Editar agendamento"
                  >
                    <SquarePenIcon size={20} />
                  </button>
                  <button
                    type="button"
                    disabled={deleteScheduleMutation.isPending}
                    onClick={() => deleteScheduleMutation.mutate(schedule.Id)}
                    className="p-2 shadow-sm rounded-[4px] cursor-pointer hover:opacity-60 disabled:opacity-50"
                    aria-label="Excluir agendamento"
                  >
                    <XIcon size={20} />
                  </button>
                </div>
                <span className="block  text-sm">
                  {schedule.content.length > 15
                    ? `${schedule.content.slice(0, 15)}...`
                    : schedule.content}
                </span>
                <li className="w-fit rounded-tl-md rounded-tr-md rounded-br-md flex gap-2 bg-white shadow-md items-center px-2">
                  <small>Data</small>
                  <small>{formatDate(schedule.date, "date")}</small>
                </li>
                <li className="flex w-fit gap-2 rounded-bl-md rounded-br-md bg-white shadow-md items-center px-2">
                  <small>Horário</small>
                  <small>{schedule.timeId ?? "--:--"}h</small>
                </li>
              </div>
            );
          })}
        </div>
      </main>
    </>
  );
}
