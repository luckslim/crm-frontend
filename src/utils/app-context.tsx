import type { Stage } from "@/components/group/group-sheet";
import { createContext, useState } from "react";

/* eslint-disable react-refresh/only-export-components */

export type Model = {
  Id: string;
};

export type ClientProps = {
  Id: string;
  name: string;
};

export type FindClientProps = {
  name: string;
  urlImage: string;
  cellphone: string;
};

export type ClientInspectionTarget = {
  groupId: string;
  stageId: string;
  stageName: string;
  stageColor: string;
  clientId: string;
  clientName: string;
};

export type AppContextProps = {
  modelState: Model;
  handleSetModelState: (data: Model) => void;
  selectedStage: Stage | null;
  handleSetSelectedStage: (item: Stage | null) => void;
  selectedGroupId: string | null;
  handleSetSelectedGroupId: (groupId: string | null) => void;
  handleSetClientCredential: (data: ClientProps | null) => void;
  clientState: ClientProps | null;
  findClientState: boolean;
  handleSetFindClientState: (visible: boolean) => void;
  findClientCredential: FindClientProps | null;
  handleSetFindClientCredential: (data: FindClientProps | null) => void;
  clientInspectionTarget: ClientInspectionTarget | null;
  handleSetClientInspectionTarget: (
    data: ClientInspectionTarget | null,
  ) => void;
};

const AppContext = createContext<AppContextProps>({} as AppContextProps);

const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [modelState, SetModelState] = useState<Model>({
    Id: "undefined",
  });

  const [clientState, SetClientState] = useState<ClientProps | null>(null);

  const [findClientState, setFindClientState] = useState(false);

  const [findClientCredential, setFindClientCredential] =
    useState<FindClientProps | null>(null);

  const [selectedStage, setSelectedStage] = useState<Stage | null>(null);

  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [clientInspectionTarget, setClientInspectionTarget] =
    useState<ClientInspectionTarget | null>(null);

  function handleSetModelState(data: Model) {
    SetModelState(data);
  }

  function handleSetSelectedStage(item: Stage | null) {
    setSelectedStage(item);
  }

  function handleSetSelectedGroupId(groupId: string | null) {
    setSelectedGroupId(groupId);
  }

  function handleSetClientCredential(data: ClientProps | null) {
    SetClientState(data);
  }

  function handleSetFindClientState(visible: boolean) {
    setFindClientState(visible);
  }

  function handleSetFindClientCredential(data: FindClientProps | null) {
    setFindClientCredential(data);
  }

  function handleSetClientInspectionTarget(
    data: ClientInspectionTarget | null,
  ) {
    setClientInspectionTarget(data);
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
          handleSetClientCredential,
          clientState,
          findClientState,
          handleSetFindClientState,
          findClientCredential,
          handleSetFindClientCredential,
          clientInspectionTarget,
          handleSetClientInspectionTarget,
        }}
      >
        {children}
      </AppContext.Provider>
    </>
  );
};

export { AppProvider, AppContext };
