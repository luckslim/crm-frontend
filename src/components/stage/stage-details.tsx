import { truncateText } from "@/utils/text-small";
import { ArrowLeftIcon, CogIcon, PlusIcon, SquareIcon } from "lucide-react";
import { Button } from "../ui/button";
import { useContext } from "react";
import FindClient from "../client/find-client";
import { AppContext } from "@/utils/app-context";

type stageProps = {
  Id?: string;
  name: string;
  color: string;
};

export function StageDetails({ Id, color, name }: stageProps) {
  const { handleSetSelectedStage, handleSetClient, client } = useContext(AppContext);

  if (client == true) {
    return (
      <>
        <FindClient />
      </>
    );
  }
  return (
    <>
      <div className="flex items-center gap-2 shadow-md p-2">
        <div
          onClick={() => handleSetSelectedStage(null)}
          className="p-2 shadow-md text-muted-foreground rounded-[4px] cursor-pointer"
        >
          <ArrowLeftIcon size={16} />
        </div>
        <div className="flex gap-2 items-center">
          <SquareIcon fill={color} color={color} size={20} />
          <p className="text-accent-foreground">{truncateText(name)}</p>
          <small className="text-muted-foreground">{truncateText(Id)}</small>
        </div>
      </div>

      <div className="flex px-4 items-center justify-between gap-2">
        <p className="text-muted-foreground">Clientes</p>
        <Button
          variant={"outline"}
          onClick={handleSetClient}
          size={"xs"}
          className="bg-slate-200 text-muted-foreground"
        >
          Novo cliente
          <PlusIcon />
        </Button>
      </div>
      <div className="grid p-2 gap-1">
        <div className="flex">
          <div className="flex p-2 items-center w-full gap-2 shadow-md ">
            <img
              src="https://github.com/shadcn.png"
              className="w-6 h-6 rounded-md"
            />
            <p className="text-accent-foreground">Nome</p>
            <small className="text-muted-foreground">312-3123</small>
          </div>
          <div className="flex p-2 text-muted-foreground shadow-md items-center">
            <CogIcon />
          </div>
        </div>
      </div>
    </>
  );
}
