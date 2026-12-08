import { zodResolver } from "@hookform/resolvers/zod";
import {
  BoxIcon,
  CheckIcon,
  CogIcon,
  FaceNeutralIcon,
  PlusIcon,
  SearchIcon,
  XIcon,
} from "lucide-react";
import { useContext, useState } from "react";
import { useForm } from "react-hook-form";
import z from "zod";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "../ui/sheet";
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
import { ToastContainer } from "react-toastify";
import axios from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { truncateText } from "@/utils/text-small";
import { AppContext } from "@/utils/app-context";

const model = z.object({
  Id: z.string().optional(),
  company: z.string(),
});

type Model = z.infer<typeof model>;
export default function Model() {
  const { modelState, handleSetModelState } = useContext(AppContext);

  const [isEditingModelName, setIsEditingModelName] = useState(false);

  const [open, setOpen] = useState(false);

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

  const { data: dataModel } = useQuery({
    queryKey: ["model"],
    queryFn: handleGetModel,
  });

  const { register, handleSubmit } = useForm<Model>({
    resolver: zodResolver(model),
    defaultValues: dataModel,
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
      <ToastContainer />
      <div className="grid gap-2">
        <div className="flex gap-2 items-center">
          <input
            placeholder="Oque você está procurando?"
            type="text"
            className="w-full outline-none p-2 border-b text-muted-foreground border-slate-400 "
          />
          <select name="" id="" className="p-1 text-muted-foreground">
            <option value="model">Modelo</option>
            <option value="client">Client</option>
          </select>
          <button className="p-2 shadow-md text-muted-foreground rounded-[4px] hover:opacity-60 cursor-pointer">
            <SearchIcon size={20} />
          </button>
        </div>
        <div className="p-2 pr-3 max-h-[50vh] overflow-auto">
          <span className="flex gap-2 shadow-md p-2 items-center text-muted-foreground rounded-[4px] hover:opacity-60 cursor-pointer">
            <BoxIcon size={20} />
            <p>model</p>
            <small>{crypto.randomUUID()}</small>
          </span>
          <span className="flex gap-2 shadow-md p-2 items-center text-muted-foreground rounded-[4px] hover:opacity-60 cursor-pointer">
            <BoxIcon size={20} />
            <p>model</p>
            <small>{crypto.randomUUID()}</small>
          </span>
          <span className="flex gap-2 shadow-md p-2 items-center text-muted-foreground rounded-[4px] hover:opacity-60 cursor-pointer">
            <BoxIcon size={20} />
            <p>model</p>
            <small>{crypto.randomUUID()}</small>
          </span>
          <span className="flex gap-2 shadow-md p-2 items-center text-muted-foreground rounded-[4px] hover:opacity-60 cursor-pointer">
            <BoxIcon size={20} />
            <p>model</p>
            <small>{crypto.randomUUID()}</small>
          </span>
          <span className="flex gap-2 shadow-md p-2 items-center text-muted-foreground rounded-[4px] hover:opacity-60 cursor-pointer">
            <BoxIcon size={20} />
            <p>model</p>
            <small>{crypto.randomUUID()}</small>
          </span>
          <span className="flex gap-2 shadow-md p-2 items-center text-muted-foreground rounded-[4px] hover:opacity-60 cursor-pointer">
            <BoxIcon size={20} />
            <p>model</p>
            <small>{crypto.randomUUID()}</small>
          </span>
          <span className="flex gap-2 shadow-md p-2 items-center text-muted-foreground rounded-[4px] hover:opacity-60 cursor-pointer">
            <BoxIcon size={20} />
            <p>model</p>
            <small>{crypto.randomUUID()}</small>
          </span>
          <span className="flex gap-2 shadow-md p-2 items-center text-muted-foreground rounded-[4px] hover:opacity-60 cursor-pointer">
            <BoxIcon size={20} />
            <p>model</p>
            <small>{crypto.randomUUID()}</small>
          </span>
          <span className="flex gap-2 shadow-md p-2 items-center text-muted-foreground rounded-[4px] hover:opacity-60 cursor-pointer">
            <BoxIcon size={20} />
            <p>model</p>
            <small>{crypto.randomUUID()}</small>
          </span>
          <span className="flex gap-2 shadow-md p-2 items-center text-muted-foreground rounded-[4px] hover:opacity-60 cursor-pointer">
            <BoxIcon size={20} />
            <p>model</p>
            <small>{crypto.randomUUID()}</small>
          </span>
          <span className="flex gap-2 shadow-md p-2 items-center text-muted-foreground rounded-[4px] hover:opacity-60 cursor-pointer">
            <BoxIcon size={20} />
            <p>model</p>
            <small>{crypto.randomUUID()}</small>
          </span>
          <span className="flex gap-2 shadow-md p-2 items-center text-muted-foreground rounded-[4px] hover:opacity-60 cursor-pointer">
            <BoxIcon size={20} />
            <p>model</p>
            <small>{crypto.randomUUID()}</small>
          </span>
          <span className="flex gap-2 shadow-md p-2 items-center text-muted-foreground rounded-[4px] hover:opacity-60 cursor-pointer">
            <BoxIcon size={20} />
            <p>model</p>
            <small>{crypto.randomUUID()}</small>
          </span>
          <span className="flex gap-2 shadow-md p-2 items-center text-muted-foreground rounded-[4px] hover:opacity-60 cursor-pointer">
            <BoxIcon size={20} />
            <p>model</p>
            <small>{crypto.randomUUID()}</small>
          </span>
          <span className="flex gap-2 shadow-md p-2 items-center text-muted-foreground rounded-[4px] hover:opacity-60 cursor-pointer">
            <BoxIcon size={20} />
            <p>model</p>
            <small>{crypto.randomUUID()}</small>
          </span>
        </div>
      </div>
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
            <Sheet open={open} onOpenChange={setOpen}>
              <div
                onClick={() => {
                  if (!isEditingModelName) {
                    setOpen(true);
                  }
                }}
                className="w-full p-2 flex items-center border shadow-md gap-2 rounded-bl-[4px] rounded-tl-[4px] hover:opacity-60"
              >
                <BoxIcon size={20} />
                {isEditingModelName ? (
                  <form
                    onSubmit={handleSubmit((data) =>
                      editModelMutation.mutate(data),
                    )}
                    onClick={(event) => event.stopPropagation()}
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
                        aria-label="Cancelar edição do nome do modelo"
                        className="p-2 border shadow-md bg-slate-50 rounded-bl-[4px] rounded-tl-[4px] hover:opacity-60"
                      >
                        <XIcon size={16} />
                      </button>
                      <button
                        type="submit"
                        aria-label="Confirmar nome do modelo"
                        className="p-2 border shadow-md bg-slate-50 rounded-br-[4px] rounded-tr-[4px] hover:opacity-60"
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
              <SheetContent side="top">
                <SheetHeader>
                  <SheetTitle>Are you absolutely sure?</SheetTitle>
                  <SheetDescription>
                    This action cannot be undone.
                  </SheetDescription>
                </SheetHeader>
              </SheetContent>
            </Sheet>
            {!isEditingModelName && (
              <button
                type="button"
                onClick={() => {
                  //reset({ name: modelName });
                  setIsEditingModelName(true);
                }}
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
