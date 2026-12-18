import { SendHorizontalIcon } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios from "axios";
import Cookies from "js-cookie";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Axios } from "@/utils/axios";
import {
  NotificationFail,
  NotificationSuccess,
} from "@/utils/notification";

const recordClientSchema = z.record(
  z.string(),
  z.string(),
);

type RecordClientForm = z.infer<typeof recordClientSchema>;

const optionsSchema = z.array(
  z.object({
    Id: z.string(),
    option: z.string(),
    type: z.enum(["textarea", "text", "date", "time"]),
  }),
);

type Option = z.infer<typeof optionsSchema>[number];

const answerRequestSchema = z.object({
  recordId: z.string().min(1),
  option: z.string().trim().min(1),
  type: z.enum(["textarea", "text", "date", "time"]),
  content: z.string().trim().min(1, "Informe um valor."),
});

const answerResponseSchema = z.object({
  message: z.string(),
});

type AnswerRequest = z.infer<typeof answerRequestSchema>;

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    return String(error.response?.data?.message || error.message);
  }
  return error instanceof Error ? error.message : "Ocorreu um erro inesperado.";
}

export default function AnswerClient({
  recordId,
}: {
  recordId: string | null;
}) {
  const {
    register,
    getValues,
    reset,
    setError,
    clearErrors,
    trigger,
    formState: { errors },
  } = useForm<RecordClientForm>({
    resolver: zodResolver(recordClientSchema),
    defaultValues: {},
  });

  const { data: dataOptions } = useQuery({
    queryKey: ["options"],
    queryFn: handleGetOptions,
    retry: false,
  });

  useEffect(() => {
    if (dataOptions) {
      reset(Object.fromEntries(dataOptions.map(({ Id }) => [Id, ""])));
    }
  }, [dataOptions, reset]);

  const recordClientMutation = useMutation({
    mutationFn: handleCreateAnswer,
  });

  async function handleGetOptions() {
    try {
      const accessToken = Cookies.get("token");
      const response = await Axios.get("/admin/options", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const parsedOptions = optionsSchema.parse(response.data);
      console.log("Opções do registro:", parsedOptions);
      return parsedOptions;
    } catch (error) {
      if (
        axios.isAxiosError(error) &&
        error.response?.status === 404 &&
        String(error.response.data?.message)
          .toLocaleLowerCase()
          .includes("opções não encontradas")
      ) {
        NotificationFail(
          "Opções não encontradas",
          "Não há opções disponíveis para este registro.",
        );
        return [];
      }

      NotificationFail("Falha ao carregar opções", getErrorMessage(error));
      throw error;
    }
  }

  async function handleCreateAnswer(data: AnswerRequest) {
    try {
      const accessToken = Cookies.get("token");
      const response = await Axios.post("/admin/answers", data, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      const parsedResponse = answerResponseSchema.parse(response.data);
      NotificationSuccess("Resposta criada!", parsedResponse.message);
      return parsedResponse;
    } catch (error) {
      NotificationFail("Falha ao criar resposta", getErrorMessage(error));
      throw error;
    }
  }

  async function handleSubmitOption(option: Option) {
    const isFieldValid = await trigger(option.Id);
    if (!isFieldValid) {
      NotificationFail(
        "Campo inválido",
        String(errors[option.Id]?.message ?? "Informe um valor."),
      );
      return;
    }

    const answer = answerRequestSchema.safeParse({
      recordId,
      option: option.option,
      type: option.type,
      content: getValues(option.Id) ?? "",
    });

    if (!answer.success) {
      const message =
        answer.error.issues[0]?.message ?? "Informe um valor.";
      setError(option.Id, { type: "manual", message });
      NotificationFail("Campo inválido", message);
      return;
    }

    clearErrors(option.Id);
    recordClientMutation.mutate(answer.data);
  }

  return (
    <>
      <main>
        <div className="flex p-2 justify-between items-center gap-1">
          <div className="grid items-center w-full gap-4 scrollbar-thin overflow-auto h-[75vh]">
            {dataOptions?.map((option) => (
              <div key={option.Id} className="flex gap-2 w-full shadow-md p-2 ">
                <div className="grid items-center gap-4 w-full shadow-md ">
                  <small className="text-muted-foreground">
                    {option.option}
                  </small>
                  {option.type === "textarea" ? (
                    <textarea
                      {...register(option.Id)}
                      placeholder="Adicione informações..."
                      className="w-full rounded-[4px] p-2 text-muted-foreground border-b-2 border-slate-200 outline-none focus:outline-none focus:ring-0 focus-visible:outline-none"
                    />
                  ) : (
                    <input
                      {...register(option.Id)}
                      placeholder="Adicione informações..."
                      type={option.type}
                      className="w-full rounded-[4px] p-2 text-muted-foreground border-b-2 border-slate-200 outline-none focus:outline-none focus:ring-0 focus-visible:outline-none"
                    />
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleSubmitOption(option)}
                  disabled={!recordId || recordClientMutation.isPending}
                  aria-label={`Enviar ${option.option}`}
                  title={
                    !recordId
                      ? "Crie o registro antes de enviar este campo"
                      : "Enviar este campo"
                  }
                  className="flex cursor-pointer items-center justify-center shadow-md h-8 w-8 text-muted-foreground"
                >
                  <SendHorizontalIcon size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
