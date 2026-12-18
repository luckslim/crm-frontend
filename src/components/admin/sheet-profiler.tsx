import { useContext, useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { useNavigate } from "react-router-dom";
import { PlusIcon, SquarePenIcon, UserIcon, XIcon } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import * as z from "zod";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "../ui/sheet";
import { AppContext } from "@/utils/app-context";
import { Axios } from "@/utils/axios";
import { NotificationFail, NotificationSuccess } from "@/utils/notification";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

const adminSchema = z.object({
  Id: z.string(),
  name: z.string(),
  email: z.string(),
});

const nameSchema = z.object({
  adminName: z.string().trim().min(1, "Informe o nome"),
});

const emailSchema = z.object({
  email: z.email("Informe um e-mail válido"),
});

const passwordSchema = z.object({
  password: z.string().min(1, "Informe a senha"),
});

const editAdminSchema = z.object({
  email: z.string().email("Informe um e-mail válido").nullable(),
  password: z.string().min(1, "Informe a senha").nullable(),
  adminName: z.string().min(1, "Informe o nome").nullable(),
});

type Admin = z.infer<typeof adminSchema>;
type NameForm = z.infer<typeof nameSchema>;
type EmailForm = z.infer<typeof emailSchema>;
type PasswordForm = z.infer<typeof passwordSchema>;
type EditAdminPayload = z.infer<typeof editAdminSchema>;
type EditingField = "name" | "email" | "password" | null;

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: unknown; errors?: unknown }
      | undefined;

    if (typeof data?.message === "string") {
      return data.message;
    }

    if (data?.errors) {
      return typeof data.errors === "string"
        ? data.errors
        : JSON.stringify(data.errors);
    }

    return String(data?.message || error.message);
  }

  return error instanceof Error ? error.message : "Ocorreu um erro inesperado.";
}

export default function SheetProfiler() {
  const [openSheetDelete, setOpenSheetDelete] = useState<boolean>(false);
  const { whatsappProfileImage } = useContext(AppContext);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [editingField, setEditingField] = useState<EditingField>(null);

  const nameForm = useForm<NameForm>({
    resolver: zodResolver(nameSchema),
    defaultValues: { adminName: "" },
  });
  const emailForm = useForm<EmailForm>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "" },
  });
  const passwordForm = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: "" },
  });

  async function handleGetAdmin(): Promise<Admin> {
    const accessToken = Cookies.get("token");
    const response = await Axios.get("/admin", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    return adminSchema.parse(response.data);
  }

  const adminQuery = useQuery({
    queryKey: ["admin"],
    queryFn: handleGetAdmin,
    retry: false,
  });

  useEffect(() => {
    if (adminQuery.isError) {
      NotificationFail(
        "Não foi possível carregar o administrador",
        getErrorMessage(adminQuery.error),
      );
    }
  }, [adminQuery.error, adminQuery.isError]);

  useEffect(() => {
    const error = nameForm.formState.errors.adminName?.message;
    if (error) NotificationFail("Nome inválido", error);
  }, [nameForm.formState.errors.adminName?.message]);

  useEffect(() => {
    const error = emailForm.formState.errors.email?.message;
    if (error) NotificationFail("E-mail inválido", error);
  }, [emailForm.formState.errors.email?.message]);

  useEffect(() => {
    const error = passwordForm.formState.errors.password?.message;
    if (error) NotificationFail("Senha inválida", error);
  }, [passwordForm.formState.errors.password?.message]);

  type EditVariables =
    | { field: "name"; adminName: string }
    | { field: "email"; email: string }
    | { field: "password"; password: string };

  const editAdminMutation = useMutation({
    mutationFn: async (variables: EditVariables) => {
      const accessToken = Cookies.get("token");
      const payload: EditAdminPayload = editAdminSchema.parse({
        email: variables.field === "email" ? variables.email : null,
        password:
          variables.field === "password" ? variables.password : null,
        adminName:
          variables.field === "name" ? variables.adminName : null,
      });

      return Axios.patch("/admin", payload, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
    },
    onSuccess: (_response, variables) => {
      queryClient.setQueryData<Admin>(["admin"], (current) => {
        if (!current) return current;
        if (variables.field === "name") {
          return { ...current, name: variables.adminName };
        }
        if (variables.field === "email") {
          return { ...current, email: variables.email };
        }
        return current;
      });

      setEditingField(null);
      nameForm.reset({ adminName: "" });
      emailForm.reset({ email: "" });
      passwordForm.reset({ password: "" });
      NotificationSuccess("Administrador atualizado");
      void queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (error) => {
      NotificationFail("Não foi possível atualizar", getErrorMessage(error));
    },
  });

  const deleteAdminMutation = useMutation({
    mutationFn: async () => {
      const accessToken = Cookies.get("token");
      return Axios.delete("/admin", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
    },
    onSuccess: () => {
      Cookies.remove("token");
      queryClient.clear();
      setOpenSheetDelete(false);
      NotificationSuccess("Conta excluída");
      navigate("/login", { replace: true });
    },
    onError: (error) => {
      NotificationFail("Não foi possível excluir a conta", getErrorMessage(error));
    },
  });

  function startEditing(field: EditingField) {
    if (!field || !adminQuery.data) return;

    setEditingField(field);
    if (field === "name") {
      nameForm.reset({ adminName: adminQuery.data.name });
    } else if (field === "email") {
      emailForm.reset({ email: adminQuery.data.email });
    } else {
      passwordForm.reset({ password: "" });
    }
  }

  function cancelEditing(field: Exclude<EditingField, null>) {
    setEditingField(null);
    if (field === "name") {
      nameForm.reset({ adminName: adminQuery.data?.name ?? "" });
    } else if (field === "email") {
      emailForm.reset({ email: adminQuery.data?.email ?? "" });
    } else {
      passwordForm.reset({ password: "" });
    }
  }

  const admin = adminQuery.data;

  return (
    <>
      <SheetContent side="left">
        <SheetHeader>
          <SheetTitle>
            <div className="flex items-center gap-2">
              <Avatar>
                <AvatarImage
                  src={whatsappProfileImage ?? undefined}
                  className="rounded-[4px]"
                />
                <AvatarFallback>
                  <UserIcon size={20} />
                </AvatarFallback>
              </Avatar>
              <span>{admin?.name ?? "Administrador"}</span>
              <button
                onClick={() => setOpenSheetDelete(true)}
                className="h-5 px-4 bg-red-100 text-red-600 text-sm cursor-pointer hover:opacity-60"
              >
                Deletar
              </button>
            </div>
          </SheetTitle>
        </SheetHeader>

        <div className="grid gap-2 p-2">
          {adminQuery.isLoading ? (
            <span className="text-muted-foreground p-2">Carregando...</span>
          ) : adminQuery.isError ? null : admin ? (
            <>
              {editingField !== "name" ? (
                <div className="flex items-center gap-2 p-2 text-muted-foreground">
                  <span className="font-medium text-foreground">Nome</span>
                  <span>{admin.name}</span>
                  <button
                    type="button"
                    onClick={() => startEditing("name")}
                    aria-label="Editar nome"
                    className="cursor-pointer hover:opacity-60"
                  >
                    <SquarePenIcon size={20} />
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={nameForm.handleSubmit((data) =>
                    editAdminMutation.mutate({
                      field: "name",
                      adminName: data.adminName.trim(),
                    }),
                  )}
                  className="flex items-center gap-2 p-2 text-muted-foreground"
                >
                  <span className="font-medium text-foreground">Nome</span>
                  <input
                    {...nameForm.register("adminName")}
                    aria-label="Nome"
                    className="w-full border-0 border-b border-slate-300 bg-transparent px-0 outline-none"
                  />
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => cancelEditing("name")}
                      disabled={editAdminMutation.isPending}
                      aria-label="Cancelar edição do nome"
                      className="cursor-pointer rounded-md p-2 shadow-md hover:opacity-60"
                    >
                      <XIcon size={20} />
                    </button>
                    <button
                      type="submit"
                      disabled={editAdminMutation.isPending}
                      aria-label="Salvar nome"
                      className="cursor-pointer rounded-md p-2 shadow-md hover:opacity-60"
                    >
                      <PlusIcon size={20} />
                    </button>
                  </div>
                </form>
              )}
              {editingField !== "email" ? (
                <div className="flex items-center gap-2 p-2 text-muted-foreground">
                  <span className="font-medium text-foreground">E-mail</span>
                  <span>{admin.email}</span>
                  <button
                    type="button"
                    onClick={() => startEditing("email")}
                    aria-label="Editar e-mail"
                    className="cursor-pointer hover:opacity-60"
                  >
                    <SquarePenIcon size={20} />
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={emailForm.handleSubmit((data) =>
                    editAdminMutation.mutate({
                      field: "email",
                      email: data.email.trim(),
                    }),
                  )}
                  className="flex items-center gap-2 p-2 text-muted-foreground"
                >
                  <span className="whitespace-nowrap font-medium text-foreground">
                    E-mail
                  </span>
                  <input
                    {...emailForm.register("email")}
                    type="email"
                    aria-label="E-mail"
                    className="w-full border-0 border-b border-slate-300 bg-transparent px-0 outline-none"
                  />
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => cancelEditing("email")}
                      disabled={editAdminMutation.isPending}
                      aria-label="Cancelar edição do e-mail"
                      className="cursor-pointer rounded-md p-2 shadow-md hover:opacity-60"
                    >
                      <XIcon size={20} />
                    </button>
                    <button
                      type="submit"
                      disabled={editAdminMutation.isPending}
                      aria-label="Salvar e-mail"
                      className="cursor-pointer rounded-md p-2 shadow-md hover:opacity-60"
                    >
                      <PlusIcon size={20} />
                    </button>
                  </div>
                </form>
              )}
              {editingField !== "password" ? (
                <div className="flex items-center gap-2 p-2 text-muted-foreground">
                  <span className="font-medium text-foreground">Senha</span>
                  <span>*******</span>
                  <button
                    type="button"
                    onClick={() => startEditing("password")}
                    aria-label="Editar senha"
                    className="cursor-pointer hover:opacity-60"
                  >
                    <SquarePenIcon size={20} />
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={passwordForm.handleSubmit((data) =>
                    editAdminMutation.mutate({
                      field: "password",
                      password: data.password,
                    }),
                  )}
                  className="flex items-center gap-2 p-2 text-muted-foreground"
                >
                  <span className="font-medium text-foreground">Senha</span>
                  <input
                    {...passwordForm.register("password")}
                    type="password"
                    aria-label="Nova senha"
                    className="w-full border-0 border-b border-slate-300 bg-transparent px-0 outline-none"
                  />
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => cancelEditing("password")}
                      disabled={editAdminMutation.isPending}
                      aria-label="Cancelar edição da senha"
                      className="cursor-pointer rounded-md p-2 shadow-md hover:opacity-60"
                    >
                      <XIcon size={20} />
                    </button>
                    <button
                      type="submit"
                      disabled={editAdminMutation.isPending}
                      aria-label="Salvar senha"
                      className="cursor-pointer rounded-md p-2 shadow-md hover:opacity-60"
                    >
                      <PlusIcon size={20} />
                    </button>
                  </div>
                </form>
              )}
            </>
          ) : null}
        </div>
      </SheetContent>
      <Sheet open={openSheetDelete} onOpenChange={setOpenSheetDelete}>
        <SheetContent side="top">
          <div className="grid gap-3 rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/20">
            <div>
              <h3 className="font-semibold text-slate-700 dark:text-slate-400">
                Excluir conta permanentemente
              </h3>

              <p className="mt-1 text-sm text-red-600/80 dark:text-red-400/80">
                Ao excluir sua conta, todos os seus dados, clientes, grupos e
                registros serão permanentemente apagados. Essa ação é
                irreversível e não poderá ser desfeita.
              </p>
            </div>

            <button
              type="button"
              onClick={() => deleteAdminMutation.mutate()}
              disabled={deleteAdminMutation.isPending}
              className="self-end rounded-[4px] bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {deleteAdminMutation.isPending
                ? "Excluindo..."
                : "Deletar conta"}
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
