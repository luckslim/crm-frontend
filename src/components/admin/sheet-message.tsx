import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import Cookies from "js-cookie";
import {
  MessageSquareTextIcon,
  PencilIcon,
  PlusIcon,
  SendHorizonalIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { sendMessageToWhatsApp } from "@/features/whatsapp";
import { Axios } from "@/utils/axios";
import { NotificationFail, NotificationSuccess } from "@/utils/notification";
import { DeleteConfirmationDialog } from "../ui/delete-confirmation-dialog";
import { Button } from "../ui/button";
import {
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "../ui/sheet";
import { Textarea } from "../ui/textarea";

const messageFormSchema = z.object({
  message: z.string().trim().min(1, "Digite o conteúdo da mensagem."),
});

const messagesResponseSchema = z.object({
  message: z.array(
    z.object({
      Id: z.string(),
      message: z.string(),
    }),
  ),
});

const mutationResponseSchema = z.object({
  message: z.string(),
});

type MessageForm = z.infer<typeof messageFormSchema>;
type MessageItem = z.infer<typeof messagesResponseSchema>["message"][number];

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const responseMessage = error.response?.data?.message;
    if (typeof responseMessage === "string" && responseMessage.length > 0) {
      return responseMessage;
    }
    return error.message;
  }
  return error instanceof Error ? error.message : "Ocorreu um erro inesperado.";
}

export default function MessageSheet() {
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const createForm = useForm<MessageForm>({
    resolver: zodResolver(messageFormSchema),
    defaultValues: { message: "" },
  });

  const editForm = useForm<MessageForm>({
    resolver: zodResolver(messageFormSchema),
    defaultValues: { message: "" },
  });

  const messagesQuery = useQuery({
    queryKey: ["messages"],
    queryFn: handleGetMessages,
    retry: false,
  });

  const createMessageMutation = useMutation({
    mutationFn: handleCreateMessage,
    onSuccess: () => {
      createForm.reset({ message: "" });
      void queryClient.invalidateQueries({ queryKey: ["messages"] });
    },
  });

  const editMessageMutation = useMutation({
    mutationFn: handleEditMessage,
    onSuccess: () => {
      setEditingMessageId(null);
      editForm.reset({ message: "" });
      void queryClient.invalidateQueries({ queryKey: ["messages"] });
    },
  });

  const deleteMessageMutation = useMutation({
    mutationFn: handleDeleteMessage,
    onSuccess: (_response, deletedMessageId) => {
      queryClient.setQueryData<MessageItem[]>(["messages"], (currentMessages) =>
        currentMessages?.filter((item) => item.Id !== deletedMessageId),
      );
      if (editingMessageId === deletedMessageId) {
        setEditingMessageId(null);
        editForm.reset({ message: "" });
      }
      void queryClient.invalidateQueries({ queryKey: ["messages"] });
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: sendMessageToWhatsApp,
    onSuccess: () =>
      NotificationSuccess("Mensagem enviada!", "Enviada pelo WhatsApp Web."),
    onError: (error) =>
      NotificationFail("Falha ao enviar mensagem", getErrorMessage(error)),
  });

  async function handleGetMessages(): Promise<MessageItem[]> {
    try {
      const accessToken = Cookies.get("token");
      const response = await Axios.get("/admin/messages", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      return messagesResponseSchema.parse(response.data).message;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return [];
      }
      NotificationFail("Falha ao carregar mensagens", getErrorMessage(error));
      throw error;
    }
  }

  async function handleCreateMessage(data: MessageForm) {
    try {
      const accessToken = Cookies.get("token");
      const response = await Axios.post(
        "/admin/messages",
        { message: data.message },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      const result = mutationResponseSchema.parse(response.data);
      NotificationSuccess("Mensagem criada!", result.message);
    } catch (error) {
      NotificationFail("Falha ao criar mensagem", getErrorMessage(error));
      throw error;
    }
  }

  async function handleEditMessage({
    messageId,
    data,
  }: {
    messageId: string;
    data: MessageForm;
  }) {
    try {
      const accessToken = Cookies.get("token");
      const response = await Axios.patch(
        `/admin/messages/${messageId}`,
        { message: data.message },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      const result = mutationResponseSchema.parse(response.data);
      NotificationSuccess("Mensagem editada!", result.message);
    } catch (error) {
      NotificationFail("Falha ao editar mensagem", getErrorMessage(error));
      throw error;
    }
  }

  async function handleDeleteMessage(messageId: string) {
    try {
      const accessToken = Cookies.get("token");
      const response = await Axios.delete(`/admin/messages/${messageId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const result = mutationResponseSchema.parse(response.data);
      NotificationSuccess("Mensagem excluída!", result.message);
    } catch (error) {
      NotificationFail("Falha ao excluir mensagem", getErrorMessage(error));
      throw error;
    }
  }

  function startEditing(item: MessageItem) {
    setEditingMessageId(item.Id);
    editForm.reset({ message: item.message });
  }

  function cancelEditing() {
    setEditingMessageId(null);
    editForm.reset({ message: "" });
  }

  return (
    <SheetContent side="left" className="min-h-0">
      <SheetHeader className="min-h-0 flex-1 overflow-hidden">
        <SheetTitle className="flex items-center gap-2 text-muted-foreground">
          <MessageSquareTextIcon size={20} />
          Mensagens
        </SheetTitle>
        <SheetDescription>
          Crie e gerencie suas mensagens personalizadas.
        </SheetDescription>

        <form
          className="flex items-start gap-2 mb-5 shrink-0 rounded-md p-3 shadow-md"
          onSubmit={createForm.handleSubmit((data) =>
            createMessageMutation.mutate(data),
          )}
        >
          <Textarea
            {...createForm.register("message")}
            placeholder="Escreva uma mensagem..."
            aria-label="Nova mensagem"
            aria-invalid={Boolean(createForm.formState.errors.message)}
            disabled={createMessageMutation.isPending}
          />
          {createForm.formState.errors.message && (
            <small className="text-destructive">
              {createForm.formState.errors.message.message}
            </small>
          )}
          <Button
            type="submit"
            disabled={createMessageMutation.isPending}
            className="w-10 shrink-0 rounded-md"
            aria-label="Criar mensagem"
          >
            <PlusIcon size={20} />
          </Button>
        </form>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-1">
          {messagesQuery.isPending ? (
            <p className="p-3 text-sm text-muted-foreground">
              Carregando mensagens...
            </p>
          ) : messagesQuery.isError ? (
            <div className="grid gap-2 rounded-md p-3 text-sm shadow-md">
              <p className="text-destructive">
                Não foi possível carregar mensagens.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void messagesQuery.refetch()}
              >
                Tentar novamente
              </Button>
            </div>
          ) : messagesQuery.data.length === 0 ? (
            <div className="grid gap-1 rounded-md p-3 shadow-md">
              <p className="text-accent-foreground">Não há mensagens</p>
              <small className="text-muted-foreground">
                Crie uma mensagem para ela aparecer nesta lista.
              </small>
            </div>
          ) : (
            messagesQuery.data.map((item) => (
              <article
                key={item.Id}
                className="grid gap-2 mb-5 rounded-md border p-3 shadow-sm"
              >
                {editingMessageId === item.Id ? (
                  <form
                    className="grid gap-2"
                    onSubmit={editForm.handleSubmit((data) =>
                      editMessageMutation.mutate({ messageId: item.Id, data }),
                    )}
                  >
                    <Textarea
                      {...editForm.register("message")}
                      aria-label="Editar mensagem"
                      aria-invalid={Boolean(editForm.formState.errors.message)}
                      disabled={editMessageMutation.isPending}
                    />
                    {editForm.formState.errors.message && (
                      <small className="text-destructive">
                        {editForm.formState.errors.message.message}
                      </small>
                    )}
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        onClick={cancelEditing}
                        disabled={editMessageMutation.isPending}
                        aria-label="Cancelar edição"
                      >
                        <XIcon size={16} />
                      </Button>
                      <Button
                        type="submit"
                        size="icon-sm"
                        disabled={editMessageMutation.isPending}
                        aria-label="Confirmar edição"
                      >
                        <PlusIcon size={16} />
                      </Button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="flex items-start">
                      <p className="min-w-0 flex-1 whitespace-pre-wrap break-words text-sm text-muted-foreground">
                        {item.message}
                      </p>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        onClick={() => startEditing(item)}
                        disabled={deleteMessageMutation.isPending}
                        aria-label="Editar mensagem"
                      >
                        <PencilIcon size={16} />
                      </Button>
                      <DeleteConfirmationDialog
                        onConfirm={() => deleteMessageMutation.mutate(item.Id)}
                      >
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon-sm"
                          disabled={deleteMessageMutation.isPending}
                          aria-label="Excluir mensagem"
                        >
                          <Trash2Icon size={16} />
                        </Button>
                      </DeleteConfirmationDialog>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        onClick={() => sendMessageMutation.mutate(item.message)}
                        disabled={sendMessageMutation.isPending}
                        aria-label="Enviar mensagem pelo WhatsApp"
                      >
                        <SendHorizonalIcon size={16} />
                      </Button>
                    </div>
                  </>
                )}
              </article>
            ))
          )}
        </div>
      </SheetHeader>
    </SheetContent>
  );
}
