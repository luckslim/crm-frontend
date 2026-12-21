import type { Stage } from "@/components/group/group-sheet";
import { getLoggedInWhatsAppProfileImage } from "@/features/whatsapp";
import { createContext, useEffect, useState } from "react";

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
  handleInspectClient: (data: ClientInspectionTarget) => void;
  whatsappProfileImage: string | null;
  handleSetWhatsAppProfileImage: (url: string | null) => void;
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
  const [whatsappProfileImage, setWhatsAppProfileImage] = useState<string | null>(
    null,
  );

  useEffect(() => {
    let cancelled = false;
    let retryTimeout: number | undefined;

    async function findWhatsAppProfileImage() {
      const imageUrl = await getLoggedInWhatsAppProfileImage();

      if (cancelled) return;

      if (imageUrl) {
        setWhatsAppProfileImage(imageUrl);
        return;
      }

      retryTimeout = window.setTimeout(() => {
        if (!cancelled) void findWhatsAppProfileImage();
      }, 750);
    }

    void findWhatsAppProfileImage();

    return () => {
      cancelled = true;
      if (retryTimeout !== undefined) window.clearTimeout(retryTimeout);
    };
  }, []);

  function handleSetWhatsAppProfileImage(url: string | null) {
    setWhatsAppProfileImage(url);
  }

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

  function handleInspectClient(data: ClientInspectionTarget) {
    setSelectedGroupId(data.groupId);
    setSelectedStage({
      Id: data.stageId,
      name: data.stageName,
      color: data.stageColor,
    });
    SetClientState({
      Id: data.clientId,
      name: data.clientName,
    });
    setFindClientState(false);
    setFindClientCredential(null);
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
          handleInspectClient,
          whatsappProfileImage,
          handleSetWhatsAppProfileImage,
        }}
      >
        {children}
      </AppContext.Provider>
    </>
  );
};

export { AppProvider, AppContext };
