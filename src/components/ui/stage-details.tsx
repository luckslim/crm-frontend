import { ArrowLeftIcon, DiamondIcon, UserIcon, XIcon } from "lucide-react";
import { useState } from "react";
import UserDetails from "./user-details";

type StageDetailsProps = {
  name: string;
  color: string;
  id: string;
  onBack: () => void;
};

const stageUser = {
  id: "user-01",
  name: "nome",
  phone: "21 9 3437-3423",
};

// Exibe os dados da etapa selecionada e oferece retorno à lista.
export default function StageDetails({
  name,
  color,
  id,
  onBack,
}: StageDetailsProps) {
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  // Abre os detalhes do usuário selecionado.
  function handleOpenUserDetails() {
    setSelectedUserId(stageUser.id);
  }

  // Retorna dos detalhes do usuário à etapa.
  function handleBackToStage() {
    setSelectedUserId(null);
  }

  return (
    <div className="grid gap-6 p-4">
      {selectedUserId ? (
        <UserDetails id={selectedUserId} onBack={handleBackToStage} />
      ) : (
        <>
          <button
            type="button"
            onClick={onBack}
            aria-label="Voltar às etapas"
            className="flex w-fit items-center gap-2 text-sm text-muted-foreground hover:opacity-70"
          >
            <ArrowLeftIcon size={16} />
            Voltar
          </button>
          <div className="flex gap-4 items-center justify-between">
            <div className="flex items-center gap-4">
              <DiamondIcon size={20} fill={color} color={color} />
              <div className="grid gap-1">
                <span className="text-accent-foreground">{name}</span>
                <small className="text-muted-foreground">{id}</small>
              </div>
            </div>
            <div className="flex gap-1 items-center bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300 cursor-pointer px-2  rounded-[4px]">
              Deletar
              <XIcon size={16} />
            </div>
          </div>
          <div className="grid gap-1">
            <button
              type="button"
              onClick={handleOpenUserDetails}
              aria-label={`Ver detalhes de ${stageUser.name}`}
              className="w-full cursor-pointer p-2 flex text-accent-foreground items-center border shadow-md gap-2 rounded-bl-[4px] rounded-tl-[4px] hover:opacity-60"
            >
              <UserIcon />
              <img alt="" className="w-4 h-4 rounded-md" />
              <div className="grid gap-0 text-left">
                <span className="text-accent-foreground">{stageUser.name}</span>
                <small className="text-muted-foreground">
                  {stageUser.phone}
                </small>
              </div>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
