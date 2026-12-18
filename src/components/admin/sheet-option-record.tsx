import { ListIcon, PlusIcon, TrashIcon } from "lucide-react";
import {
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "../ui/sheet";
import { Badge } from "../ui/badge";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Cookies from "js-cookie";
import { Axios } from "@/utils/axios";
import { NotificationFail, NotificationSuccess } from "@/utils/notification";
import axios from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
const option = z.object({
  option: z.string().min(1),
  type: z.string().min(1),
});

type Option = z.infer<typeof option>;
const options = z.array(
  option.extend({
    Id: z.string(),
  }),
);

type Options = z.infer<typeof options>;

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    return String(error.response?.data?.message || error.message);
  }
  return error instanceof Error ? error.message : "Ocorreu um erro inesperado.";
}

export default function SheetOptionRecord() {
  const queryClient = useQueryClient();

  const { register, handleSubmit, reset } = useForm<Option>({
    resolver: zodResolver(option),
    defaultValues: {
      option: "",
      type: "text",
    },
  });

  const { data: dataOption } = useQuery({
    queryKey: ["options"],
    queryFn: handleGetOptions,
    retry: false,
  });

  useEffect(() => {
    if (dataOption?.length === 0) {
      NotificationFail(
        "Opções não encontradas",
        "Não há opções disponíveis para este registro.",
      );
    }
  }, [dataOption]);

  const registerOptionMutation = useMutation({
    mutationFn: handleRegisterOption,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["options"] });
      reset({ option: "", type: "text" });
    },
  });

  const deleteOptionMutation = useMutation({
    mutationFn: handleDeleteOption,
    onSuccess: (_data, deletedOptionId) => {
      queryClient.setQueryData<Options>(["options"], (currentOptions) =>
        currentOptions?.filter((item) => item.Id !== deletedOptionId),
      );
      return queryClient.invalidateQueries({ queryKey: ["options"] });
    },
  });

  async function handleGetOptions(): Promise<Options> {
    try {
      const access_token = Cookies.get("token");

      const response = await Axios.get("/admin/options", {
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      });

      return options.parse(response.data);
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

  async function handleRegisterOption(data: Option) {
    try {
      const access_token = Cookies.get("token");

      const response = await Axios.post(
        "/admin/options",
        {
          option: data.option,
          type: data.type,
        },
        {
          headers: {
            Authorization: `Bearer ${access_token}`,
          },
        },
      );

      NotificationSuccess("Opção criada!", response.data.message);
    } catch (error) {
      NotificationFail("Falha ao criar opção", getErrorMessage(error));
      throw error;
    }
  }

  async function handleDeleteOption(optionId: string) {
    try {
      const access_token = Cookies.get("token");

      const response = await Axios.delete(`/admin/options/${optionId}`, {
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      });

      NotificationSuccess("Opção excluída!", response.data.message);
    } catch (error) {
      NotificationFail("Falha ao excluir opção", getErrorMessage(error));
      throw error;
    }
  }

  return (
    <>
      <SheetContent
        side="left"
        onInteractOutside={(event) => event.preventDefault()}
      >
        <SheetHeader>
          <SheetTitle className="flex gap-2 items-center text-muted-foreground">
            <ListIcon size={20} />
            Ficha
          </SheetTitle>
          <SheetDescription>
            <small className="text-muted-foreground">Dados da Ficha</small>
          </SheetDescription>
          <div className="grid ">
            <div>
              <form
                className="flex gap-2 p-2 shadow-md items-center"
                onSubmit={handleSubmit((data) =>
                  registerOptionMutation.mutate(data),
                )}
                action=""
              >
                <input
                  type="text"
                  {...register("option")}
                  placeholder="Opção"
                  className="w-full p-2 text-muted-foreground border-b outline-none border-b-slate-500"
                />
                <select
                  {...register("type")}
                  id="pet-select"
                  className="w-full p-2 shadow-md text-muted-foreground border-b outline-none border-b-slate-500"
                >
                  <option value="text">Dado</option>
                  <option value="textarea">Nota</option>
                  <option value="time">Horário</option>
                  <option value="date">Data</option>
                </select>
                <button type="submit" className="p-2 shadow-md cursor-pointer">
                  <PlusIcon size={20} />
                </button>
              </form>
            </div>
            <div className="flex-col p-3 scrollbar-thin overflow-auto h-[83vh]">
              {dataOption?.length
                ? dataOption.map((item) => (
                    <div
                      key={item.Id}
                      className="flex mb-5 items-center p-2 justify-between border-b border-b-slate-500"
                    >
                      <div className="grid gap-1 w-full">
                        <small className="felx gap-2 text-muted-foreground">
                          {item.option}{" "}
                          <Badge className="bg-gray-100 text-gray-900">
                            {item.type}
                          </Badge>
                        </small>
                      </div>
                      <div
                        role="button"
                        tabIndex={0}
                        aria-label={`Excluir ${item.option}`}
                        onClick={() => deleteOptionMutation.mutate(item.Id)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            deleteOptionMutation.mutate(item.Id);
                          }
                        }}
                        className="cursor-pointer text-muted-foreground"
                      >
                        <TrashIcon size={16} />
                      </div>
                    </div>
                  ))
                : dataOption && (
                    <div className="grid gap-1 shadow-md rounded-md p-2">
                      <small className="flex gap-2 items-center text-muted-foreground">
                        Crie suas próprias opções de ficha
                      </small>
                    </div>
                  )}
            </div>
          </div>
        </SheetHeader>
      </SheetContent>
    </>
  );
}
