import { zodResolver } from "@hookform/resolvers/zod";
import {
  BoxIcon,
  CheckIcon,
  CogIcon,
  FaceNeutralIcon,
  PlusIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import { useContext, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { DeleteConfirmationDialog } from "../ui/delete-confirmation-dialog";

import Cookies from "js-cookie";
import { Axios } from "@/utils/axios";
import { NotificationFail, NotificationSuccess } from "@/utils/notification";
import axios from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { truncateText } from "@/utils/text-small";
import { AppContext } from "@/utils/app-context";
import Search from "./search";

const model = z.object({
  Id: z.string().optional(),
  company: z.string(),
});

type Model = z.infer<typeof model>;

const deleteModelResponseSchema = z.object({
  message: z.string(),
});

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    return String(error.response?.data?.message || error.message);
  }
  if (error instanceof z.ZodError) {
    return "A resposta do servidor está em formato inválido.";
  }
  return error instanceof Error ? error.message : "Ocorreu um erro inesperado.";
}

export default function Model() {
  const { modelState, handleSetModelState } = useContext(AppContext);

  const [isEditingModelName, setIsEditingModelName] = useState(false);

  const queryClient = useQueryClient();

  const editModelMutation = useMutation({
    mutationFn: handleEditModel,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["model"],
      });
    },
  });

  const RegisterModelMutation = useMutation({
    mutationFn: handleRegisterModel,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["model"],
      });
    },
  });

  const { data: dataModel } = useQuery<Model | null>({
    queryKey: ["model"],
    queryFn: handleGetModel,
  });

  const deleteModelMutation = useMutation({
    mutationFn: async () => {
      if (!dataModel?.Id) {
        throw new Error("O ID do modelo não está disponível.");
      }

      const accessToken = Cookies.get("token");
      if (!accessToken) {
        throw new Error("Sua sessão expirou. Entre novamente para continuar.");
      }

      const response = await Axios.delete(
        `/admin/models/${encodeURIComponent(dataModel.Id)}`,
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );

      return deleteModelResponseSchema.parse(response.data);
    },
    onSuccess: ({ message }) => {
      NotificationSuccess("Modelo excluído!", message);
      handleSetModelState({ Id: "undefined" });
      queryClient.setQueryData<Model | null>(["model"], null);
      void queryClient.invalidateQueries({ queryKey: ["group"] });
      void queryClient.invalidateQueries({ queryKey: ["stage"] });
      void queryClient.invalidateQueries({ queryKey: ["clients", "stage"] });
      setIsEditingModelName(false);
    },
    onError: (error) => {
      NotificationFail("Falha ao excluir modelo", getErrorMessage(error));
    },
  });

  const { register, handleSubmit } = useForm<Model>({
    resolver: zodResolver(model),
    defaultValues: dataModel ?? undefined,
  });

  async function handleGetModel(): Promise<Model> {
    const access_token = Cookies.get("token");

    const response = await Axios.get("/admin/models", {
      headers: {
        Authorization: `Bearer ${access_token}`,
      },
    });

    handleSetModelState({ Id: response.data.Id });

    console.log("modelState", modelState);

    return model.parse(response.data);
  }

  async function handleRegisterModel(data: Model) {
    try {
      const access_token = Cookies.get("token");

      const response = await Axios.post(
        "/admin/models",
        {
          company: data.company,
        },
        {
          headers: {
            Authorization: `Bearer ${access_token}`,
          },
        },
      );

      NotificationSuccess("Model Criada!", response.data.message);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        NotificationFail(
          "Falha ao criar Modelo",
          `${error.response?.data?.message}`,
        );
      }
    }
  }

  async function handleEditModel(data: Model) {
    try {
      const access_token = Cookies.get("token");

      const response = await Axios.patch(
        `/admin/models/${dataModel?.Id}`,
        {
          company: data.company,
        },
        {
          headers: {
            Authorization: `Bearer ${access_token}`,
          },
        },
      );

      NotificationSuccess("Model Editada!", response.data.message);

      setIsEditingModelName(false);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        NotificationFail(
          "Falha ao criar Modelo",
          `${error.response?.data?.message}`,
        );
      }
    }
  }

  function handleCancelModelNameEdit() {
    setIsEditingModelName(false);
  }
  return (
    <>

      <Search />
      <div className="grid gap-2 p-4 shadow-xl rounded-lg">
        <div className="flex items-center justify-between gap-2">
          <p>Modelo</p>
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant={"outline"}
                size={"xs"}
                className="bg-slate-200 text-muted-foreground"
              >
                Novo Modelo
                <PlusIcon />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="flex text-accent-foreground items-center gap-2">
                  <BoxIcon size={20} /> Modelo
                </DialogTitle>
              </DialogHeader>

              <form
                onSubmit={handleSubmit((data) =>
                  RegisterModelMutation.mutate(data),
                )}
                className="flex w-full items-center justify-around p-4 gap-2 shadow-md"
              >
                <input
                  type="text"
                  {...register("company")}
                  aria-label="Nome do grupo"
                  className="w-full text-muted-foreground text-[12px] p-2 bg-white border outline-none focus:border-primary focus:ring-0 rounded-[4px]"
                />
                <button
                  type="submit"
                  className="flex cursor-pointer text-center bg-slate-950 text-slate-50 rounded-[4px] p-2"
                >
                  <CheckIcon size={20} />
                </button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {dataModel ? (
          <div className="flex gap-2 items-center">
            <div className="w-full p-2 flex items-center border shadow-md gap-2 rounded-bl-[4px] rounded-tl-[4px]">
              <BoxIcon size={20} />
              {isEditingModelName ? (
                <form
                  onSubmit={handleSubmit((data) =>
                    editModelMutation.mutate(data),
                  )}
                  className="flex w-full items-center gap-2"
                >
                  <div className="grid w-full gap-1">
                    <input
                      type="text"
                      {...register("company")}
                      aria-label="Nome do modelo"
                      className="w-full  text-muted-foreground text-[12px] p-2 bg-white border outline-none focus:border-primary focus:ring-0 rounded-[4px]"
                    />
                  </div>
                  <div className="flex shrink-0 gap-2 bg-slate-100 p-2 rounded-2xl">
                    <button
                      type="button"
                      onClick={handleCancelModelNameEdit}
                      disabled={deleteModelMutation.isPending}
                      aria-label="Cancelar edição do nome do modelo"
                      className="p-2 border shadow-md bg-slate-50 rounded-bl-[4px] rounded-tl-[4px] hover:opacity-60 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <XIcon size={16} />
                    </button>
                    <DeleteConfirmationDialog
                      onConfirm={() => deleteModelMutation.mutate()}
                    >
                      <button
                        type="button"
                        disabled={
                          deleteModelMutation.isPending ||
                          editModelMutation.isPending
                        }
                        aria-label="Excluir modelo"
                        title={
                          deleteModelMutation.isPending
                            ? "Excluindo modelo..."
                            : "Excluir modelo"
                        }
                        className="p-2 border shadow-md bg-red-50 text-red-700 rounded-[4px] hover:opacity-60 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Trash2Icon size={16} />
                      </button>
                    </DeleteConfirmationDialog>
                    <button
                      type="submit"
                      disabled={deleteModelMutation.isPending}
                      aria-label="Confirmar nome do modelo"
                      className="p-2 border shadow-md bg-slate-50 rounded-br-[4px] rounded-tr-[4px] hover:opacity-60 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <PlusIcon size={16} />
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <span>{truncateText(dataModel?.company)}</span>
                  <small className="text-muted-foreground">
                    {truncateText(dataModel?.Id)}
                  </small>
                </>
              )}
            </div>
            {!isEditingModelName && (
              <button
                type="button"
                onClick={() => setIsEditingModelName(true)}
                aria-label="Editar nome do modelo"
                className="p-2 border shadow-md rounded-br-[4px] rounded-tr-[4px] hover:opacity-60"
              >
                <CogIcon />
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-1 shadow-md rounded-md p-2">
            <p className="flex gap-2 items-center text-accent-foreground">
              Não há modelos <FaceNeutralIcon size={20} />
            </p>
            <small className="flex gap-2 items-center text-muted-foreground">
              Pesquise um Modelo ou Crie seu próprio modelo de trabalho
            </small>
          </div>
        )}
      </div>
    </>
  );
}
