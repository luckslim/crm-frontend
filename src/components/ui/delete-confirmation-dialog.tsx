import type { ReactElement, ReactNode } from "react";
import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import axios from "axios";
import { ArrowLeftIcon, ArrowRightIcon, BookmarkIcon, SquareIcon } from "lucide-react";
import { z } from "zod";
import { Axios } from "@/utils/axios";
import { NotificationFail } from "@/utils/notification";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog";
import { Button } from "./button";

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

type Group = z.infer<typeof groupsSchema>[number];
type Stage = z.infer<typeof stagesSchema>[number];

type DeleteConfirmationDialogProps = {
  children: ReactElement;
  onConfirm?: () => void;
  description?: ReactNode;
  enableMigration?: boolean;
  onDeleteOnly?: () => void;
  onMigrateDelete?: (groupId: string, stageId: string) => void;
  excludeGroupId?: string;
  excludeStageId?: string;
};

export function DeleteConfirmationDialog({
  children,
  onConfirm,
  description,
  enableMigration = false,
  onDeleteOnly,
  onMigrateDelete,
  excludeGroupId,
  excludeStageId,
}: DeleteConfirmationDialogProps) {
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<"confirm" | "groups" | "stages" | "review">("confirm");
  const [groups, setGroups] = useState<Group[]>([]);
  const [stages, setStages] = useState<Stage[]>([]);
  const [groupId, setGroupId] = useState("");
  const [stageId, setStageId] = useState("");
  const [loading, setLoading] = useState(false);

  const selectedGroup = groups.find((group) => group.Id === groupId);
  const selectedStage = stages.find((stage) => stage.Id === stageId);

  useEffect(() => {
    if (!open) {
      setPhase("confirm");
      setGroups([]);
      setStages([]);
      setGroupId("");
      setStageId("");
    }
  }, [open]);

  async function loadGroups() {
    setLoading(true);
    try {
      const accessToken = Cookies.get("token");
      const response = await Axios.get("/admin/groups", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setGroups(groupsSchema.parse(response.data).filter((group) => group.Id !== excludeGroupId));
      setPhase("groups");
    } catch (error) {
      NotificationFail(
        "Falha ao carregar grupos",
        axios.isAxiosError(error)
          ? String(error.response?.data?.message || error.message)
          : error instanceof Error
            ? error.message
            : "Ocorreu um erro inesperado.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadStages(selectedGroupId: string) {
    setLoading(true);
    try {
      const accessToken = Cookies.get("token");
      const response = await Axios.get(`/admin/stages/group/${selectedGroupId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setStages(stagesSchema.parse(response.data).filter((stage) => stage.Id !== excludeStageId));
      setPhase("stages");
    } catch (error) {
      NotificationFail(
        "Falha ao carregar etapas",
        axios.isAxiosError(error)
          ? String(error.response?.data?.message || error.message)
          : error instanceof Error
            ? error.message
            : "Ocorreu um erro inesperado.",
      );
    } finally {
      setLoading(false);
    }
  }

  function closeAndRun(action?: () => void) {
    setOpen(false);
    action?.();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent showCloseButton={false}>
        {phase === "confirm" && (
          <>
            <DialogHeader>
              <DialogTitle>Confirmar exclusão</DialogTitle>
              <DialogDescription>
                {description || "Essa ação não pode ser desfeita, deseja continuar?"}
              </DialogDescription>
            </DialogHeader>
            {enableMigration ? (
              <DialogFooter className="flex flex-wrap">
                <Button type="button" variant="outline" onClick={() => void loadGroups()} disabled={loading}>
                  Migrar Clientes
                </Button>
                <DialogClose asChild>
                  <Button type="button" variant="destructive" onClick={onDeleteOnly}>
                    Deletar Somente
                  </Button>
                </DialogClose>
              </DialogFooter>
            ) : (
              <DialogFooter className="flex">
                <DialogClose asChild>
                  <Button type="button" variant="outline">Não</Button>
                </DialogClose>
                <DialogClose asChild>
                  <Button type="button" variant="destructive" onClick={onConfirm}>Sim</Button>
                </DialogClose>
              </DialogFooter>
            )}
          </>
        )}

        {phase === "groups" && (
          <div className="mt-5 flex flex-col gap-2">
            <DialogTitle>Selecione o grupo</DialogTitle>
            {loading ? (
              <p className="text-sm text-muted-foreground">Carregando grupos...</p>
            ) : (
              groups.map((group) => (
                <div key={group.Id} className="flex items-center justify-between gap-2 rounded-[4px] border border-slate-300 px-2">
                  <div className="flex items-center gap-1">
                    <BookmarkIcon color={group.color} fill={group.color} />
                    <p>{group.type}</p>
                  </div>
                  <Button type="button" variant="outline" className="h-5" onClick={() => {
                    setGroupId(group.Id);
                    setStageId("");
                    void loadStages(group.Id);
                  }}>
                    Selecionar <ArrowRightIcon />
                  </Button>
                </div>
              ))
            )}
          </div>
        )}

        {phase === "stages" && (
          <div className="mt-5 flex flex-col gap-2">
            <DialogTitle>Selecione a etapa</DialogTitle>
            {loading ? (
              <p className="text-sm text-muted-foreground">Carregando etapas...</p>
            ) : (
              stages.map((stage) => (
                <div key={stage.Id} className="flex items-center justify-between gap-2 rounded-[4px] border border-slate-300 px-2">
                  <div className="flex items-center gap-1">
                    <SquareIcon color={stage.color} fill={stage.color} />
                    <p>{stage.name}</p>
                  </div>
                  <Button type="button" variant="outline" className="h-5" onClick={() => {
                    setStageId(stage.Id);
                    setPhase("review");
                  }}>
                    Selecionar <ArrowRightIcon />
                  </Button>
                </div>
              ))
            )}
            <Button type="button" variant="outline" className="w-fit" onClick={() => setPhase("groups")}>
              <ArrowLeftIcon /> Voltar
            </Button>
          </div>
        )}

        {phase === "review" && (
          <div className="flex flex-col gap-4">
            <DialogTitle>Destino da migração</DialogTitle>
            <div className="flex items-center gap-2 text-muted-foreground">
              <BookmarkIcon color={selectedGroup?.color} fill={selectedGroup?.color} />
              <p>{selectedGroup?.type}</p>
              <ArrowRightIcon />
              <SquareIcon color={selectedStage?.color} fill={selectedStage?.color} />
              <p>{selectedStage?.name}</p>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setPhase("stages")}>
                Voltar
              </Button>
              <Button type="button" variant="destructive" disabled={!groupId || !stageId} onClick={() => closeAndRun(() => onMigrateDelete?.(groupId, stageId))}>
                Migrar e Deletar
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
