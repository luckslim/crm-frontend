import { zodResolver } from "@hookform/resolvers/zod";
import {
  BookmarkIcon,
  CheckIcon,
  CogIcon,
  DiamondIcon,
  XIcon,
} from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import z from "zod";
import { Badge } from "./badge";
import StageDetails from "./stage-details";
import {
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "./sheet";

type GroupSheetProps = {
  id: string | undefined;
};

const stageSchema = z.object({
  name: z.string().trim().min(1, "O nome da etapa é obrigatório"),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "A cor da etapa é inválida"),
});

type Stage = z.infer<typeof stageSchema>;

const initialStage: Stage = {
  name: "Etapa-01",
  color: "#ffff00",
};

const stageId = "123-213-21-23";

export default function GroupSheet({ id }: GroupSheetProps) {
  const [stage, setStage] = useState<Stage>(initialStage);
  const [isEditingStage, setIsEditingStage] = useState(false);
  const [showStageDetails, setShowStageDetails] = useState(false);

  const {
    control: stageFormControl,
    register: registerStage,
    handleSubmit: handleStageFormSubmit,
    reset: resetStageForm,
    formState: { errors: stageErrors },
  } = useForm<Stage>({
    resolver: zodResolver(stageSchema),
    defaultValues: initialStage,
  });
  const editedStageColor = useWatch({
    control: stageFormControl,
    name: "color",
  });

  // Prepara os valores atuais da etapa para edição.
  function handleEditStage() {
    resetStageForm(stage);
    setIsEditingStage(true);
  }

  // Salva os campos validados da etapa.
  function handleStageSubmit(data: Stage) {
    setStage(data);
    setIsEditingStage(false);
  }

  // Descarta alterações não salvas na etapa.
  function handleCancelStageEdit() {
    resetStageForm(stage);
    setIsEditingStage(false);
  }

  // Abre os detalhes somente fora do modo de edição.
  function handleOpenStageDetails() {
    if (!isEditingStage) {
      setShowStageDetails(true);
    }
  }

  // Retorna dos detalhes à lista de etapas.
  function handleBackToGroupSheet() {
    setShowStageDetails(false);
  }

  // Exibe a lista do grupo, o formulário da etapa ou seus detalhes.
  return (
    <SheetContent>
      {showStageDetails ? (
        <StageDetails
          name={stage.name}
          color={stage.color}
          id={stageId}
          onBack={handleBackToGroupSheet}
        />
      ) : (
        <>
          <SheetHeader>
            <SheetTitle>
              <div className="flex gap-4 items-center">
                <div>
                  <BookmarkIcon fill="blue" color="blue" />
                </div>
                <div className="grid gap-1">
                  <p className="text-accent-foreground">grupo</p>
                  <small className="text-muted-foreground">{id}</small>
                </div>
              </div>
            </SheetTitle>
            <SheetDescription>Etapas Relacionadas ao Grupo</SheetDescription>
          </SheetHeader>
          <div className="grid p-4 gap-2">
            <div className="flex gap-1">
              {isEditingStage ? (
                <form
                  onSubmit={handleStageFormSubmit(handleStageSubmit)}
                  className="grid w-full gap-2 border p-2 shadow-md rounded"
                >
                  <div className="flex items-center gap-2">
                    <DiamondIcon
                      fill={editedStageColor || stage.color}
                      color={editedStageColor || stage.color}
                      size={20}
                    />
                    <div className="grid w-full gap-1">
                      <input
                        type="text"
                        {...registerStage("name")}
                        aria-label="Nome da etapa"
                        aria-invalid={Boolean(stageErrors.name)}
                        className="w-full text-muted-foreground text-[12px] p-2 bg-white border outline-none focus:border-primary focus:ring-0 rounded-[4px]"
                      />
                      {stageErrors.name && (
                        <small className="text-red-500">
                          {stageErrors.name.message}
                        </small>
                      )}
                    </div>
                    <input
                      type="color"
                      {...registerStage("color")}
                      aria-label="Cor da etapa"
                      aria-invalid={Boolean(stageErrors.color)}
                      className="h-9 w-12 cursor-pointer rounded border bg-white p-1"
                    />
                  </div>
                  {stageErrors.color && (
                    <small className="text-red-500">
                      {stageErrors.color.message}
                    </small>
                  )}
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={handleCancelStageEdit}
                      aria-label="Cancelar edição da etapa"
                      className="p-2 border shadow-md rounded hover:opacity-60"
                    >
                      <XIcon size={16} />
                    </button>
                    <button
                      type="submit"
                      aria-label="Salvar etapa"
                      className="p-2 border shadow-md rounded hover:opacity-60"
                    >
                      <CheckIcon size={16} />
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleOpenStageDetails}
                    className="w-full cursor-pointer p-2 flex text-accent-foreground items-center border shadow-md gap-2 rounded-bl-[4px] rounded-tl-[4px] hover:opacity-60"
                  >
                    <DiamondIcon
                      fill={stage.color}
                      color={stage.color}
                      size={20}
                    />
                    <span>{stage.name}</span>
                    <Badge className="bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300">
                      50 Usuários
                    </Badge>
                  </button>
                  <button
                    type="button"
                    onClick={handleEditStage}
                    aria-label={`Editar ${stage.name}`}
                    className="p-2 cursor-pointer border shadow-md rounded-br-[4px] rounded-tr-[4px] hover:opacity-60"
                  >
                    <CogIcon />
                  </button>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </SheetContent>
  );
}
