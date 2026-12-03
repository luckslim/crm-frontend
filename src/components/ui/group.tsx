import { zodResolver } from "@hookform/resolvers/zod";
import {
  BookmarkIcon,
  CheckIcon,
  CogIcon,
  PlusIcon,
  XIcon,
} from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import z from "zod";
import { Button } from "./button";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog";
import {
  Sheet
} from "./sheet";
import GroupSheet from "./group-sheet";

const groupSchema = z.object({
  name: z.string().trim().min(1, "O nome do grupo é obrigatório"),
  id: z.string().optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "A cor do grupo é inválida"),
});

type Group = z.infer<typeof groupSchema>;

const initialGroups = z
  .array(groupSchema)
  .parse([{ name: "Grupo-main", id: "2313-3131-3213", color: "#3b82f6" }]);

export default function Group() {
  const [editingGroupId, setEditingGroupId] = useState<
    string | null | undefined
  >(null);
  const [groups, setGroups] = useState<Group[]>(initialGroups);
  const [openSheetIndex, setOpenSheetIndex] = useState<number | null>(null);

  const {
    control: groupFormControl,
    register: registerGroup,
    handleSubmit: handleGroupFormSubmit,
    reset: resetGroupForm,
    formState: { errors: groupErrors },
  } = useForm<Group>({
    resolver: zodResolver(groupSchema),
    defaultValues: { name: "", id: "", color: "#000000" },
  });
  const editedGroupColor = useWatch({
    control: groupFormControl,
    name: "color",
  });

  function handleGroupSubmit(data: Group) {
    console.log(data);
    setGroups((currentGroups) =>
      currentGroups.map((group) => (group.id === data.id ? data : group)),
    );
    setEditingGroupId(null);
  }

  function handleCancelGroupEdit() {
    const groupBeingEdited = groups.find(
      (group) => group.id === editingGroupId,
    );
    if (groupBeingEdited) {
      resetGroupForm(groupBeingEdited);
    }
    setEditingGroupId(null);
  }

  function handleNewGroup(data: Group) {
    console.log(data);
  }

  return (
    <>
      <div className="grid gap-2 p-4 shadow-xl rounded-lg">
        <div className="flex justify-between">
          <p>Grupos</p>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant={"outline"} size={"xs"} className="bg-slate-200 text-muted-foreground">
                Novo grupo
                <PlusIcon />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="flex text-accent-foreground items-center">
                  Novo Grupo <BookmarkIcon size={20} />
                </DialogTitle>
                <DialogDescription className=" flex text-muted-foreground items-center">
                  Crie novos Grupos e mude seu fluxo de trabalho
                </DialogDescription>
              </DialogHeader>

              <form
                onSubmit={handleGroupFormSubmit(handleNewGroup)}
                className="flex w-full items-center justify-around p-4 gap-2 shadow-md"
              >
                <input
                  type="hidden"
                  {...registerGroup("id")}
                  value={"fsdfsdfsdfsdfsdfsd"}
                />
                {groupErrors.id?.message}
                <input
                  type="text"
                  {...registerGroup("name")}
                  aria-label="Nome do grupo"
                  aria-invalid={Boolean(groupErrors.name)}
                  className="w-full text-muted-foreground text-[12px] p-2 bg-white border outline-none focus:border-primary focus:ring-0 rounded-[4px]"
                />
                {groupErrors.name && (
                  <small className="text-red-500">
                    {groupErrors.name.message}
                  </small>
                )}

                <input
                  type="color"
                  {...registerGroup("color")}
                  aria-label="Cor do grupo"
                  aria-invalid={Boolean(groupErrors.color)}
                  className="h-9 w-12 cursor-pointer rounded border bg-white p-1"
                />
                {groupErrors.color && (
                  <small className="text-red-500">
                    {groupErrors.color.message}
                  </small>
                )}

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
        {groups.map((group, index) => {
          const isEditingGroup = editingGroupId === group.id;

          return (
            <div
              key={group.id}
              className="flex gap-2 items-center cursor-pointer"
            >
              <Sheet
                open={openSheetIndex === index}
                onOpenChange={(open) => setOpenSheetIndex(open ? index : null)}
              >
                <div
                  onClick={() => {
                    if (!isEditingGroup) {
                      setOpenSheetIndex(index);
                    }
                  }}
                  className="w-full p-2 flex items-center border shadow-md gap-2 rounded-bl-[4px] rounded-tl-[4px] hover:opacity-60"
                >
                  <BookmarkIcon
                    fill={
                      isEditingGroup
                        ? editedGroupColor || group.color
                        : group.color
                    }
                    size={20}
                    color={
                      isEditingGroup
                        ? editedGroupColor || group.color
                        : group.color
                    }
                  />
                  {isEditingGroup ? (
                    <form
                      onSubmit={handleGroupFormSubmit(handleGroupSubmit)}
                      onClick={(event) => event.stopPropagation()}
                      className="flex w-full items-center gap-2"
                    >
                      <input type="hidden" {...registerGroup("id")} />
                      <div className="flex w-full gap-2 items-center">
                        <div className="grid gap-1">
                          <input
                            type="text"
                            {...registerGroup("name")}
                            aria-label="Nome do grupo"
                            aria-invalid={Boolean(groupErrors.name)}
                            className="w-full  text-muted-foreground text-[12px] p-2 bg-white border outline-none focus:border-primary focus:ring-0 rounded-[4px]"
                          />
                          {groupErrors.name && (
                            <small className="text-red-500">
                              {groupErrors.name.message}
                            </small>
                          )}
                        </div>
                        <div className="grid gap-1">
                          <input
                            type="color"
                            {...registerGroup("color")}
                            aria-label="Cor do grupo"
                            aria-invalid={Boolean(groupErrors.color)}
                            className="h-9 w-12 cursor-pointer rounded border bg-white p-1"
                          />
                          {groupErrors.color && (
                            <small className="text-red-500">
                              {groupErrors.color.message}
                            </small>
                          )}
                        </div>
                      </div>
                      <div className="flex shrink-0 gap-2 bg-slate-100 p-2 rounded-2xl">
                        <button
                          type="button"
                          onClick={handleCancelGroupEdit}
                          aria-label="Cancelar edição do grupo"
                          className="p-2 border shadow-md bg-slate-50 rounded-bl-[4px] rounded-tl-[4px] hover:opacity-60"
                        >
                          <XIcon size={16} />
                        </button>
                        <button
                          type="submit"
                          aria-label="Confirmar edição do grupo"
                          className="p-2 border shadow-md bg-slate-50 rounded-br-[4px] rounded-tr-[4px] hover:opacity-60"
                        >
                          <PlusIcon size={16} />
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <span>{group.name}</span>
                      <small className="text-muted-foreground">
                        {group.id?.slice(6)}
                      </small>
                    </>
                  )}
                </div>
                <GroupSheet id={group.id} />
              </Sheet>

              {!isEditingGroup && (
                <button
                  type="button"
                  onClick={() => {
                    resetGroupForm(group);
                    setEditingGroupId(group.id);
                  }}
                  aria-label={`Editar ${group.name}`}
                  className="p-2 border shadow-md rounded-br-[4px] rounded-tr-[4px] hover:opacity-60"
                >
                  <CogIcon />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
