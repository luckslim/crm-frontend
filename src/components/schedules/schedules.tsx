import axios from "axios";
import Cookies from "js-cookie";
import { useContext, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import {
  BookmarkIcon,
  GripIcon,
  PlusIcon,
  ScanSearchIcon,
  SquareIcon,
  UserIcon,
} from "lucide-react";
import { AppContext } from "@/utils/app-context";
import { Axios } from "@/utils/axios";
import { formatDate } from "@/utils/format-date";
import { NotificationFail } from "@/utils/notification";
import { Button } from "../ui/button";

const customDaysSchema = z.coerce.number().int().min(2).max(30);

const schedulesResponseSchema = z.object({
  data: z.array(
    z.object({
      client: z.object({
        Id: z.string().min(1),
        name: z.string().trim().min(1),
      }),
      group: z.object({
        Id: z.string().min(1),
        type: z.string().trim().min(1),
        color: z.string().nullable().optional(),
      }),
      stage: z.object({
        Id: z.string().min(1),
        name: z.string().trim().min(1),
        color: z.string().nullable().optional(),
      }),
      schedule: z.object({
        Id: z.string().min(1),
        content: z.string(),
        timeId: z.string().min(1),
        date: z.coerce.date(),
      }),
    }),
  ),
});

type ScheduleItem = z.infer<typeof schedulesResponseSchema>["data"][number];

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    return String(error.response?.data?.message || error.message);
  }
  if (error instanceof z.ZodError) {
    return "Os dados recebidos da API estão em formato inválido.";
  }
  return error instanceof Error ? error.message : "Ocorreu um erro inesperado.";
}

function getDateAfterDays(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12),
  ).toISOString();
}

function getTimeInMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return Number.MAX_SAFE_INTEGER;
  }

  return hours * 60 + minutes;
}

function compareSchedules(first: ScheduleItem, second: ScheduleItem) {
  const dateDifference =
    first.schedule.date.getTime() - second.schedule.date.getTime();
  if (dateDifference !== 0) return dateDifference;

  return (
    getTimeInMinutes(first.schedule.timeId) -
    getTimeInMinutes(second.schedule.timeId)
  );
}

export default function Schedules() {
  const { handleInspectClient } = useContext(AppContext);
  const [selectedDays, setSelectedDays] = useState<number | null>(null);
  const [selectionType, setSelectionType] = useState<
    "preset" | "custom" | null
  >(null);
  const [customDays, setCustomDays] = useState("");
  const [requestedDate, setRequestedDate] = useState<string | null>(null);

  const isCustomDaysValid = customDaysSchema.safeParse(customDays).success;
  const targetDate =
    selectedDays === null ? null : getDateAfterDays(selectedDays);

  const schedulesQuery = useQuery({
    queryKey: ["schedules-by-date", targetDate],
    enabled: targetDate !== null && requestedDate === targetDate,
    retry: false,
    queryFn: async ({ queryKey }): Promise<ScheduleItem[]> => {
      const date = queryKey[1];
      if (typeof date !== "string") {
        throw new Error("Selecione quantos dias deseja consultar.");
      }

      const accessToken = Cookies.get("token");
      if (!accessToken) {
        throw new Error("Sua sessão expirou. Entre novamente para continuar.");
      }

      const response = await Axios.get("/admin/schedules", {
        headers: { Authorization: `Bearer ${accessToken}` },
        params: { date },
      });

      return schedulesResponseSchema
        .parse(response.data)
        .data.sort(compareSchedules);
    },
  });

  useEffect(() => {
    if (schedulesQuery.error) {
      NotificationFail(
        "Não foi possível carregar os agendamentos",
        getErrorMessage(schedulesQuery.error),
      );
    }
  }, [schedulesQuery.error]);

  useEffect(() => {
    if (
      requestedDate !== null &&
      !schedulesQuery.isFetching &&
      !schedulesQuery.error &&
      schedulesQuery.data?.length === 0
    ) {
      NotificationFail(
        "Nenhum agendamento encontrado",
        "Nenhum agendamento encontrado para a data selecionada.",
      );
    }
  }, [
    requestedDate,
    schedulesQuery.data,
    schedulesQuery.error,
    schedulesQuery.isFetching,
  ]);

  useEffect(() => {
    if (
      selectionType === "custom" &&
      customDays !== "" &&
      !isCustomDaysValid
    ) {
      NotificationFail(
        "Quantidade de dias inválida",
        "Informe um número de dias entre 2 e 30.",
      );
    }
  }, [customDays, isCustomDaysValid, selectionType]);

  function selectPreset(days: number) {
    setSelectedDays(days);
    setSelectionType("preset");
    setCustomDays("");
    setRequestedDate(null);
  }

  function handleCustomDaysChange(value: string) {
    setCustomDays(value);
    setSelectionType("custom");
    setRequestedDate(null);

    const parsedDays = customDaysSchema.safeParse(value);
    setSelectedDays(parsedDays.success ? parsedDays.data : null);
  }

  function searchSchedules() {
    if (targetDate === null) {
      NotificationFail(
        "Seleção inválida",
        "Selecione quantos dias deseja consultar.",
      );
      return;
    }

    if (requestedDate === targetDate) {
      void schedulesQuery.refetch();
      return;
    }

    setRequestedDate(targetDate);
  }

  function inspectClient(item: ScheduleItem) {
    handleInspectClient({
      groupId: item.group.Id,
      stageId: item.stage.Id,
      stageName: item.stage.name,
      stageColor: item.stage.color ?? "",
      clientId: item.client.Id,
      clientName: item.client.name,
    });
  }

  return (
    <main className="grid gap-2 p-2">
      <div className="flex w-full flex-wrap items-center gap-2 text-muted-foreground">
        {[
          { label: "Hoje", days: 0 },
          { label: "3 Dias", days: 3 },
          { label: "7 Dias", days: 7 },
        ].map(({ label, days }) => (
          <button
            key={days}
            type="button"
            aria-pressed={selectionType === "preset" && selectedDays === days}
            onClick={() => selectPreset(days)}
            className={`shrink-0 cursor-pointer rounded-[4px] border p-2 hover:opacity-60 ${
              selectionType === "preset" && selectedDays === days
                ? "border-blue-600 text-blue-700 ring-1 ring-blue-600"
                : "border-slate-300"
            }`}
          >
            {label}
          </button>
        ))}
        <div
          className={`flex items-center rounded-[4px] border ${
            selectionType === "custom" && isCustomDaysValid
              ? "border-blue-600 text-blue-700 ring-1 ring-blue-600"
              : "border-slate-300"
          }`}
        >
          <input
            type="number"
            min={2}
            max={30}
            value={customDays}
            onChange={(event) => handleCustomDaysChange(event.target.value)}
            aria-label="Quantidade de dias a partir de hoje"
            aria-invalid={customDays !== "" && !isCustomDaysValid}
            className="max-w-[60px] shrink-0 rounded-l-[4px] p-2 outline-none"
          />
          <span className="border-l border-slate-300 p-2">Dias</span>
        </div>
        <button
          type="button"
          aria-label="Buscar agendamentos"
          disabled={selectedDays === null || schedulesQuery.isFetching}
          onClick={searchSchedules}
          className=" cursor-pointer rounded-[4px] border border-slate-300  p-4 text-muted-foreground hover:opacity-60 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <PlusIcon size={16} />
        </button>
      </div>

      <div className="flex max-w-full items-center gap-2 overflow-auto">
        {schedulesQuery.isFetching ? (
          <p role="status" className="p-2 text-sm text-muted-foreground">
            Carregando agendamentos...
          </p>
        ) : schedulesQuery.data?.length ? (
          schedulesQuery.data.map((item) => (
            <div
              key={item.schedule.Id}
              className="mb-4 w-100 shrink-0 rounded-[4px] border border-slate-300 p-2 shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="rounded-md bg-slate-100 p-2">
                    <UserIcon size={20} />
                  </div>
                  <div className="flex min-w-0 items-center gap-1">
                    <small className="truncate">{item.client.name}</small>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => inspectClient(item)}
                  className="h-5 w-fit shrink-0 cursor-pointer rounded-[4px] text-slate-400 hover:opacity-60"
                >
                  Inspecionar
                  <ScanSearchIcon />
                </Button>
              </div>
              <div className="flex items-center gap-2 p-2 text-muted-foreground">
                <span className="flex items-center gap-1">
                  <BookmarkIcon
                    size={20}
                    color={item.group.color ?? undefined}
                    fill={item.group.color ?? undefined}
                  />
                  <span>{item.group.type}</span>
                </span>
                <GripIcon size={20} />
                <span className="flex items-center gap-1">
                  <SquareIcon
                    size={20}
                    color={item.stage.color ?? undefined}
                    fill={item.stage.color ?? undefined}
                  />
                  <span>{item.stage.name}</span>
                </span>
              </div>
              <div className="p-2">
                <div className="text-muted-foreground">
                  {item.schedule.content.length > 30
                    ? `${item.schedule.content.slice(0, 30)}...`
                    : item.schedule.content}
                </div>
                <div className="text-muted-foreground">
                  {formatDate(
                    item.schedule.date.toISOString().slice(0, 10),
                    "date",
                  )}
                </div>
                <div className="text-muted-foreground">
                  {item.schedule.timeId}h
                </div>
              </div>
            </div>
          ))
        ) : null}
      </div>
    </main>
  );
}
