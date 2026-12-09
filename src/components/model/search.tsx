import axios from "axios";
import Cookies from "js-cookie";
import {
  BookmarkIcon,
  BoxIcon,
  CopyIcon,
  SearchIcon,
  SquareIcon,
  Trash2Icon,
  UserIcon,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Axios } from "@/utils/axios";
import { NotificationFail, NotificationSuccess } from "@/utils/notification";
import { truncateText } from "@/utils/text-small";
import { Button } from "../ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "../ui/sheet";
import { Badge } from "../ui/badge";
import { DeleteConfirmationDialog } from "../ui/delete-confirmation-dialog";

const searchInputSchema = z.object({
  term: z.string().trim().min(1, "Digite um termo para pesquisar."),
});

const searchResultColorSchema = z
  .string()
  .regex(/^#[\da-f]{6}$/i, "A cor recebida pela API é inválida.")
  .nullable()
  .optional();

const modelSearchResultsSchema = z.array(
  z.object({
    Id: z.string().min(1),
    company: z.string().trim().min(1),
    color: searchResultColorSchema,
  }),
);

const modelDetailsSchema = z.object({
  ModelId: z.string().min(1),
  company: z.string().trim().min(1),
  dateOfCreation: z.coerce.date(),
  creator: z.string().trim().min(1),
  credentialAdmin: z.string().min(1),
});

const clientDetailsSchema = z.object({
  client: z.object({
    Id: z.string().min(1),
    name: z.string().trim().min(1),
    cellphone: z.string().nullable().optional(),
    dateOfCreation: z.coerce.date(),
  }),
  group: z.object({
    Id: z.string().min(1),
    type: z.string().trim().min(1),
    color: searchResultColorSchema,
  }),
  stage: z.object({
    Id: z.string().min(1),
    name: z.string().trim().min(1),
    color: searchResultColorSchema,
  }),
  answers: z.array(
    z.object({
      Id: z.string().min(1),
      recordId: z.string().min(1),
      option: z.string(),
      type: z.string().min(1),
      content: z.string(),
      dateOfCreation: z.coerce.date(),
    }),
  ),
});

const clientSearchResultsSchema = z.array(
  z.object({
    Id: z.string().min(1),
    name: z.string().trim().min(1),
    color: searchResultColorSchema,
  }),
);

const deleteClientResponseSchema = z.object({
  message: z.string(),
});

type SearchType = "model" | "client";
type ModelSearchResult = z.infer<typeof modelSearchResultsSchema>[number] & {
  kind: "model";
};
type ClientSearchResult = z.infer<typeof clientSearchResultsSchema>[number] & {
  kind: "client";
};
type SearchResult = ModelSearchResult | ClientSearchResult;

function getApiErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    return String(error.response?.data?.message || error.message);
  }
  if (error instanceof z.ZodError) {
    return "Os dados recebidos da API estão em formato inválido.";
  }
  return error instanceof Error ? error.message : "Ocorreu um erro inesperado.";
}

export default function Search() {
  const [searchTerm, setSearchTerm] = useState("");
  const [searchType, setSearchType] = useState<SearchType>("model");
  const [submittedSearch, setSubmittedSearch] = useState<{
    type: SearchType;
    term: string;
  } | null>(null);
  const [searchValidationMessage, setSearchValidationMessage] = useState("");
  const [selectedResult, setSelectedResult] = useState<SearchResult | null>(
    null,
  );

  const queryClient = useQueryClient();

  const searchQuery = useQuery({
    queryKey: ["model-search", submittedSearch?.type, submittedSearch?.term],
    enabled: submittedSearch !== null,
    retry: false,
    queryFn: async (): Promise<SearchResult[]> => {
      if (!submittedSearch) {
        throw new Error("Informe o tipo e o termo da pesquisa.");
      }

      const accessToken = Cookies.get("token");
      if (!accessToken) {
        throw new Error("Sua sessão expirou. Entre novamente para pesquisar.");
      }

      const response =
        submittedSearch.type === "model"
          ? await Axios.get("/admin/models/search", {
              headers: { Authorization: `Bearer ${accessToken}` },
              params: { company: submittedSearch.term },
            })
          : await Axios.get("/admin/clients/search", {
              headers: { Authorization: `Bearer ${accessToken}` },
              params: { clientName: submittedSearch.term },
            });

      if (submittedSearch.type === "model") {
        return modelSearchResultsSchema
          .parse(response.data)
          .map((item) => ({ ...item, kind: "model" }));
      }

      return clientSearchResultsSchema
        .parse(response.data)
        .map((item) => ({ ...item, kind: "client" }));
    },
  });

  const modelDetailsQuery = useQuery({
    queryKey: ["model-search-details", selectedResult?.Id],
    enabled: selectedResult?.kind === "model",
    retry: false,
    queryFn: async () => {
      if (selectedResult?.kind !== "model") {
        throw new Error("Selecione um modelo para carregar os detalhes.");
      }

      const accessToken = Cookies.get("token");
      if (!accessToken) {
        throw new Error("Sua sessão expirou. Entre novamente para continuar.");
      }

      const response = await Axios.get(
        `/admin/models/by-id/${encodeURIComponent(selectedResult.Id)}`,
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );

      return modelDetailsSchema.parse(response.data);
    },
  });

  const clientDetailsQuery = useQuery({
    queryKey: ["client-search-details", selectedResult?.Id],
    enabled: selectedResult?.kind === "client",
    retry: false,
    queryFn: async () => {
      if (selectedResult?.kind !== "client") {
        throw new Error("Selecione um cliente para carregar os detalhes.");
      }

      const accessToken = Cookies.get("token");
      if (!accessToken) {
        throw new Error("Sua sessão expirou. Entre novamente para continuar.");
      }

      const response = await Axios.get(
        `/admin/clients/details/${encodeURIComponent(selectedResult.Id)}`,
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );

      return clientDetailsSchema.parse(response.data);
    },
  });

  const aggregateModelMutation = useMutation({
    mutationFn: async (result: ModelSearchResult) => {
      const accessToken = Cookies.get("token");
      if (!accessToken) {
        throw new Error("Sua sessão expirou. Entre novamente para continuar.");
      }

      const response = await Axios.post(
        "/admin/models/aggregate",
        { modelId: result.Id },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );

      return response.data;
    },
    onSuccess: () => {
      NotificationSuccess(
        "Modelo copiado!",
        "O modelo e seu fluxo de trabalho foram importados.",
      );
      void queryClient.invalidateQueries({ queryKey: ["model"] });
      setSelectedResult(null);
    },
    onError: (error) => {
      NotificationFail("Falha ao copiar modelo", getApiErrorMessage(error));
    },
  });

  const deleteClientMutation = useMutation({
    mutationFn: async (result: ClientSearchResult) => {
      const accessToken = Cookies.get("token");
      if (!accessToken) {
        throw new Error("Sua sessão expirou. Entre novamente para continuar.");
      }

      const response = await Axios.delete(
        `/admin/clients/${encodeURIComponent(result.Id)}`,
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );

      return {
        clientId: result.Id,
        message: deleteClientResponseSchema.parse(response.data).message,
      };
    },
    onSuccess: ({ clientId, message }) => {
      NotificationSuccess("Cliente excluído!", message);
      void queryClient.invalidateQueries({ queryKey: ["model-search"] });
      queryClient.removeQueries({
        queryKey: ["client-search-details", clientId],
      });
      setSelectedResult(null);
    },
    onError: (error) => {
      NotificationFail("Falha ao excluir cliente", getApiErrorMessage(error));
    },
  });

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedInput = searchInputSchema.safeParse({ term: searchTerm });

    if (!parsedInput.success) {
      setSearchValidationMessage(
        parsedInput.error.issues[0]?.message ?? "Informe um termo de busca.",
      );
      setSubmittedSearch(null);
      setSelectedResult(null);
      return;
    }

    setSearchValidationMessage("");
    setSelectedResult(null);
    setSubmittedSearch({ type: searchType, term: parsedInput.data.term });
  }

  return (
    <div className="grid gap-2">
      <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
        <input
          placeholder="O que você está procurando?"
          type="search"
          value={searchTerm}
          onChange={(event) => {
            setSearchTerm(event.target.value);
            setSearchValidationMessage("");
          }}
          aria-label="Termo da pesquisa"
          className="w-full border-b border-slate-400 p-2 text-muted-foreground outline-none"
        />
        <div className="flex gap-0">
          <select
            value={searchType}
            onChange={(event) => {
              const nextType = event.currentTarget.value;
              if (nextType === "model" || nextType === "client") {
                setSearchType(nextType);
                setSubmittedSearch(null);
                setSelectedResult(null);
              }
            }}
            aria-label="Pesquisar por"
            className="rounded-[4px] p-1 text-muted-foreground shadow-md"
          >
            <option value="model">Modelo</option>
            <option value="client">Cliente</option>
          </select>
          <button
            type="submit"
            aria-label="Pesquisar"
            className="cursor-pointer rounded-[4px] p-2 text-muted-foreground shadow-md hover:opacity-60"
          >
            <SearchIcon size={20} />
          </button>
        </div>
      </form>

      {searchValidationMessage && (
        <p role="alert" className="px-2 text-sm text-destructive">
          {searchValidationMessage}
        </p>
      )}

      {submittedSearch && (
        <div className="max-h-[50vh] overflow-auto p-2 pr-3">
          {searchQuery.isPending ? (
            <p role="status" className="p-2 text-sm text-muted-foreground">
              Pesquisando...
            </p>
          ) : searchQuery.error ? (
            <p role="alert" className="p-2 text-sm text-destructive">
              {getApiErrorMessage(searchQuery.error)}
            </p>
          ) : searchQuery.data?.length ? (
            <div className="grid gap-2">
              {searchQuery.data.map((item) => (
                <button
                  key={`${item.kind}-${item.Id}`}
                  type="button"
                  onClick={() => setSelectedResult(item)}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-[4px] p-2 text-left text-muted-foreground shadow-md hover:opacity-60"
                >
                  {item.kind === "model" ? (
                    <BoxIcon size={20} color={item.color ?? undefined} />
                  ) : (
                    <UserIcon size={20} color={item.color ?? undefined} />
                  )}
                  <span className="min-w-0 flex-1 truncate">
                    {item.kind === "model" ? item.company : item.name}
                  </span>
                  <small className="shrink-0">{truncateText(item.Id)}</small>
                </button>
              ))}
            </div>
          ) : (
            <p role="status" className="p-2 text-sm text-muted-foreground">
              Nenhum {submittedSearch.type === "model" ? "modelo" : "cliente"}{" "}
              encontrado.
            </p>
          )}
        </div>
      )}

      <Sheet
        open={selectedResult !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setSelectedResult(null);
          }
        }}
      >
        <SheetContent side="top">
          {selectedResult && (
            <>
              <SheetHeader>
                <div className="flex items-center gap-4">
                  <SheetTitle className="flex gap-2 ">
                    {selectedResult.kind === "model" ? (
                      <BoxIcon
                        color={selectedResult.color ?? undefined}
                        size={20}
                      />
                    ) : (
                      <UserIcon
                        color={selectedResult.color ?? undefined}
                        size={20}
                      />
                    )}
                    {selectedResult.kind === "model"
                      ? "Modelo"
                      : selectedResult.name}
                  </SheetTitle>
                  {selectedResult.kind === "model" && (
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      disabled={aggregateModelMutation.isPending}
                      onClick={() =>
                        aggregateModelMutation.mutate(selectedResult)
                      }
                      aria-label="Copiar modelo"
                    >
                      <CopyIcon size={16} />
                      {aggregateModelMutation.isPending
                        ? "Copiando..."
                        : "Copiar modelo"}
                    </Button>
                  )}
                  {selectedResult.kind === "client" && (
                    <DeleteConfirmationDialog
                      onConfirm={() =>
                        deleteClientMutation.mutate(selectedResult)
                      }
                    >
                      <button
                        type="button"
                        disabled={deleteClientMutation.isPending}
                        aria-label={`Excluir cliente ${selectedResult.name}`}
                        className=" flex items-center gap-2 rounded-[4px] bg-red-100 px-3  text-red-800 shadow-md hover:opacity-60 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Trash2Icon size={16} />
                        {deleteClientMutation.isPending
                          ? "Excluindo..."
                          : "Deletar"}
                      </button>
                    </DeleteConfirmationDialog>
                  )}
                </div>
                <SheetDescription>
                  Informações retornadas pela pesquisa.
                </SheetDescription>
              </SheetHeader>
              <div className="grid max-h-[70vh] w-full gap-2 overflow-y-auto p-2 text-muted-foreground">
                {selectedResult.kind === "model" ? (
                  modelDetailsQuery.isPending ? (
                    <p role="status" className="p-2 text-sm">
                      Carregando detalhes do modelo...
                    </p>
                  ) : modelDetailsQuery.error ? (
                    <p role="alert" className="p-2 text-sm text-destructive">
                      Não foi possível carregar os detalhes:{" "}
                      {getApiErrorMessage(modelDetailsQuery.error)}
                    </p>
                  ) : modelDetailsQuery.data ? (
                    <>
                      <div className="grid grid-cols-[8rem_minmax(0,1fr)] items-center gap-x-3 rounded-[4px] p-2 sm:grid-cols-[10rem_minmax(0,1fr)]">
                        <p>Empresa</p>
                        <small className="min-w-0 break-words">
                          {modelDetailsQuery.data.company}
                        </small>
                      </div>
                      <div className="grid grid-cols-[8rem_minmax(0,1fr)] items-center gap-x-3 rounded-[4px] p-2 sm:grid-cols-[10rem_minmax(0,1fr)]">
                        <p>Credencial do modelo</p>
                        <small className="min-w-0 break-words">
                          {truncateText(modelDetailsQuery.data.ModelId)}
                        </small>
                      </div>
                      <div className="grid grid-cols-[8rem_minmax(0,1fr)] items-center gap-x-3 rounded-[4px] p-2 sm:grid-cols-[10rem_minmax(0,1fr)]">
                        <p>Criado em</p>
                        <small className="min-w-0 break-words">
                          {modelDetailsQuery.data.dateOfCreation.toLocaleString(
                            "pt-BR",
                          )}
                        </small>
                      </div>
                      <div className="grid grid-cols-[8rem_minmax(0,1fr)] items-center gap-x-3 rounded-[4px] p-2 sm:grid-cols-[10rem_minmax(0,1fr)]">
                        <p>Criador</p>
                        <small className="min-w-0 break-words">
                          {modelDetailsQuery.data.creator}
                        </small>
                      </div>
                      <div className="grid grid-cols-[8rem_minmax(0,1fr)] items-center gap-x-3 rounded-[4px] p-2 sm:grid-cols-[10rem_minmax(0,1fr)]">
                        <p>Credencial do criador</p>
                        <small className="min-w-0 break-words">
                          {truncateText(modelDetailsQuery.data.credentialAdmin)}
                        </small>
                      </div>
                    </>
                  ) : null
                ) : clientDetailsQuery.isPending ? (
                  <p role="status" className="p-2 text-sm">
                    Carregando detalhes do cliente...
                  </p>
                ) : clientDetailsQuery.error ? (
                  <p role="alert" className="p-2 text-sm text-destructive">
                    Não foi possível carregar os detalhes:{" "}
                    {getApiErrorMessage(clientDetailsQuery.error)}
                  </p>
                ) : clientDetailsQuery.data ? (
                  <>
                    <div className="grid grid-cols-[8rem_minmax(0,1fr)] items-center gap-x-3 rounded-[4px] p-2 sm:grid-cols-[10rem_minmax(0,1fr)]">
                      <p>Credencial</p>
                      <small className="min-w-0 break-words">
                        {truncateText(clientDetailsQuery.data.client.Id)}
                      </small>
                    </div>
                    {clientDetailsQuery.data.client.cellphone && (
                      <div className="grid grid-cols-[8rem_minmax(0,1fr)] items-center gap-x-3 rounded-[4px] p-2 sm:grid-cols-[10rem_minmax(0,1fr)]">
                        <p>Telefone</p>
                        <small className="min-w-0 break-words">
                          {clientDetailsQuery.data.client.cellphone}
                        </small>
                      </div>
                    )}
                    <div className="grid grid-cols-[8rem_minmax(0,1fr)] items-center gap-x-3 rounded-[4px] p-2 sm:grid-cols-[10rem_minmax(0,1fr)]">
                      <p>Criado em</p>
                      <small className="min-w-0 break-words">
                        {clientDetailsQuery.data.client.dateOfCreation.toLocaleString(
                          "pt-BR",
                        )}
                      </small>
                    </div>
                    <div className="grid grid-cols-[8rem_minmax(0,1fr)] items-center gap-x-3 rounded-[4px] p-2 sm:grid-cols-[10rem_minmax(0,1fr)]">
                      <p className="flex items-center gap-2">Grupo</p>
                      <small className="flex gap-2 min-w-0 break-words">
                        <BookmarkIcon
                          fill={clientDetailsQuery.data.group.color ?? "none"}
                          color={
                            clientDetailsQuery.data.group.color ?? undefined
                          }
                          size={20}
                        />
                        {clientDetailsQuery.data.group.type}
                      </small>
                    </div>
                    <div className="grid grid-cols-[8rem_minmax(0,1fr)] items-center gap-x-3 rounded-[4px] p-2 sm:grid-cols-[10rem_minmax(0,1fr)]">
                      <p className="flex items-center gap-2">Etapa</p>
                      <small className="flex gap-2 min-w-0 break-words">
                        <SquareIcon
                          fill={clientDetailsQuery.data.stage.color ?? "none"}
                          color={
                            clientDetailsQuery.data.stage.color ?? undefined
                          }
                          size={20}
                        />
                        {clientDetailsQuery.data.stage.name}
                      </small>
                    </div>
                    <div className="grid gap-2">
                      {clientDetailsQuery.data.answers.length ? (
                        clientDetailsQuery.data.answers.map((answer) => (
                          <div
                            key={answer.Id}
                            className="grid gap-1 rounded-[4px] p-2"
                          >
                            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                              <p>{answer.option || "Resposta"}</p>
                              <small>
                                <Badge className="bg-slate-100 text-slate-950">
                                  {answer.type}
                                </Badge>
                              </small>
                            </div>
                            <small>{answer.content || "Sem conteúdo"}</small>
                            <small>
                              {answer.dateOfCreation.toLocaleString("pt-BR")}
                            </small>
                          </div>
                        ))
                      ) : (
                        <p
                          role="status"
                          className="p-2 text-sm text-muted-foreground"
                        >
                          Este cliente ainda não possui respostas.
                        </p>
                      )}
                    </div>
                  </>
                ) : null}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
