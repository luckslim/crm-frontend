import { zodResolver } from "@hookform/resolvers/zod";
import { BookmarkIcon, BoxIcon, CheckIcon, CogIcon, PlusIcon, SearchIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import z from "zod";
import { InputGroup, InputGroupAddon, InputGroupInput } from "./input-group";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "./sheet";
import { Button } from "./button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./dialog";

const modelNameSchema = z.object({
  name: z.string().trim().min(1, "O nome do modelo é obrigatório"),
});

type ModelNameForm = z.infer<typeof modelNameSchema>;
export default function Model() {
  const [isEditingModelName, setIsEditingModelName] = useState(false);
  const [modelName, setModelName] = useState("Modelo-main");
  const [open, setOpen] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ModelNameForm>({
    resolver: zodResolver(modelNameSchema),
    defaultValues: { name: modelName },
  });
  function handleModelNameSubmit(data: ModelNameForm) {
    setModelName(data.name);
    setIsEditingModelName(false);
  }

  function handleCancelModelNameEdit() {
    reset({ name: modelName });
    setIsEditingModelName(false);
  }
  return (
    <>
      <div>
        <InputGroup>
          <InputGroupInput placeholder="Buscar Modelos de Trabalho..." />
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
        </InputGroup>
      </div>
      <div className="grid gap-2 p-4 shadow-xl rounded-lg">
        <div className="flex items-center justify-between gap-2">
          <p>Modelo</p>
          <Dialog>
            <DialogTrigger >
              <Button variant={"outline"} size={"xs"} className="bg-slate-200 text-muted-foreground">
                Novo Modelo
                <PlusIcon />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="flex text-accent-foreground items-center">
                  Novo Modelo <BookmarkIcon size={20} />
                </DialogTitle>
                <DialogDescription className=" flex text-muted-foreground items-center">
                  Crie novos Modelos e mude seu fluxo de trabalho
                </DialogDescription>  
              </DialogHeader>

              <form
                // onSubmit={handleGroupFormSubmit(handleNewGroup)}
                className="flex w-full items-center justify-around p-4 gap-2 shadow-md"
              >
                <input
                  type="hidden"
                  // {...registerGroup("id")}
                  value={"fsdfsdfsdfsdfsdfsd"}
                />
                {/* {groupErrors.id?.message} */}
                <input
                  type="text"
                  // {...registerGroup("name")}
                  aria-label="Nome do grupo"
                  // aria-invalid={Boolean(groupErrors.name)}
                  className="w-full text-muted-foreground text-[12px] p-2 bg-white border outline-none focus:border-primary focus:ring-0 rounded-[4px]"
                />
                {/* {groupErrors.name && ( */}
                  <small className="text-red-500">
                    {/* {groupErrors.name.message} */}
                  </small>
                {/* )} */}

                <input
                  type="color"
                  // {...registerGroup("color")}
                  aria-label="Cor do grupo"
                  // aria-invalid={Boolean(groupErrors.color)}
                  className="h-9 w-12 cursor-pointer rounded border bg-white p-1"
                />
                {/* {groupErrors.color && ( */}
                  <small className="text-red-500">
                    {/* {groupErrors.color.message} */}
                  </small>
                {/* )} */}

                <button
                  type="submit"
                  className="flex text-center bg-slate-950 text-slate-50 rounded-[4px] p-2"
                >
                  <CheckIcon size={20} />
                </button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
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
                  onSubmit={handleSubmit(handleModelNameSubmit)}
                  onClick={(event) => event.stopPropagation()}
                  className="flex w-full items-center gap-2"
                >
                  <div className="grid w-full gap-1">
                    <input
                      type="text"
                      {...register("name")}
                      aria-label="Nome do modelo"
                      aria-invalid={Boolean(errors.name)}
                      className="w-full  text-muted-foreground text-[12px] p-2 bg-white border outline-none focus:border-primary focus:ring-0 rounded-[4px]"
                    />
                    {errors.name && (
                      <small className="text-red-500">
                        {errors.name.message}
                      </small>
                    )}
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
                  <span>{modelName}</span>
                  <small className="text-muted-foreground">2313</small>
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
                reset({ name: modelName });
                setIsEditingModelName(true);
              }}
              aria-label="Editar nome do modelo"
              className="p-2 border shadow-md rounded-br-[4px] rounded-tr-[4px] hover:opacity-60"
            >
              <CogIcon />
            </button>
          )}
        </div>
      </div>
    </>
  );
}
