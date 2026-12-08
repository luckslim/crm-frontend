import type { Stage } from "@/components/group/group-sheet";
import { createContext, useState } from "react";

export type Model = {
  Id: string;
};

export type ClientProps = {
  Id: string;
  name: string;
};

export type AppContextProps = {
  modelState: Model;
  handleSetModelState: (data: Model) => void;
  selectedStage: Stage | null;
  handleSetSelectedStage: (item: Stage | null) => void;
  selectedGroupId: string | null;
  handleSetSelectedGroupId: (groupId: string | null) => void;
  client: boolean;
  handleSetClient: (value?: boolean) => void;
  handleSetClientCredential: (data: ClientProps | null) => void;
  clientState: ClientProps | null;
};

const AppContext = createContext<AppContextProps>({} as AppContextProps);

const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [modelState, SetModelState] = useState<Model>({
    Id: "undefined",
  });

  const [clientState, SetClientState] = useState<ClientProps | null>(null);

  const [selectedStage, setSelectedStage] = useState<Stage | null>(null);

  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);

  const [client, SetClient] = useState<boolean>(false);

  function handleSetModelState(data: Model) {
    SetModelState(data);
  }

  function handleSetSelectedStage(item: Stage | null) {
    setSelectedStage(item);
  }

  function handleSetSelectedGroupId(groupId: string | null) {
    setSelectedGroupId(groupId);
  }

  function handleSetClient(value?: boolean) {
    SetClient((current) => value ?? !current);
  }

  function handleSetClientCredential(data: ClientProps | null) {
    SetClientState(data);
  }
  return (
    <>
      <AppContext.Provider
        value={{
          modelState,
          handleSetModelState,
          selectedStage,
          handleSetSelectedStage,
          selectedGroupId,
          handleSetSelectedGroupId,
          client,
          handleSetClient,
          handleSetClientCredential,
          clientState,
        }}
      >
        {children}
      </AppContext.Provider>
    </>
  );
};

export { AppProvider, AppContext };
