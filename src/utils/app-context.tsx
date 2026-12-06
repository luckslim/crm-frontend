import type { Stage } from "@/components/group/group-sheet";
import { createContext, useState } from "react";

export type Model = {
  Id: string;
};

export type AppContextProps = {
  modelState: Model;
  handleSetModelState: (data: Model) => void;
  selectedStage: Stage | null;
  handleSetSelectedStage: (item: Stage | null) => void;
  client: boolean;
  handleSetClient: () => void;
};

const AppContext = createContext<AppContextProps>({} as AppContextProps);

const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [modelState, SetModelState] = useState<Model>({
    Id: "undefined",
  });

  const [selectedStage, setSelectedStage] = useState<Stage | null>(null);

  const [client, SetClient] = useState<boolean>(false);

  function handleSetModelState(data: Model) {
    SetModelState(data);
  }

  function handleSetSelectedStage(item: Stage | null) {
    setSelectedStage(item);
  }

  function handleSetClient() {
    SetClient(!client);
  }

  return (
    <>
      <AppContext.Provider
        value={{
          modelState,
          handleSetModelState,
          selectedStage,
          handleSetSelectedStage,
          client,
          handleSetClient,
        }}
      >
        {children}
      </AppContext.Provider>
    </>
  );
};

export { AppProvider, AppContext };
