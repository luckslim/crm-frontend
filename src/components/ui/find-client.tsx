import { AppContext } from "@/utils/app-context";
import { truncateText } from "@/utils/text-small";
import { ArrowLeftIcon } from "lucide-react";
import { useContext } from "react";

export default function FindClient() {
  const { handleSetClient } = useContext(AppContext);

  return (
    <>
      <main className="grid gap-2">
        <div className="flex items-center gap-2 shadow-md p-2">
          <div className="p-2 shadow-md text-muted-foreground rounded-[4px] cursor-pointer">
            <ArrowLeftIcon onClick={handleSetClient} size={16} />
          </div>
          <div className="flex gap-2 items-center">
            <img
              src="https://github.com/shadcn.png"
              alt=""
              className="w-8 h-8 rounded-[4px]"
            />
            <p className="text-accent-foreground">nome</p>
            <small className="text-muted-foreground">
              {truncateText(crypto.randomUUID())}
            </small>
          </div>
        </div>
        
      </main>
    </>
  );
}
