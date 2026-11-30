import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeftIcon, CheckIcon, SquarePenIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import z from "zod";

type UserDetailsProps = {
  id: string;
  onBack: () => void;
};

const userSchema = z.object({
  name: z.string().trim().min(1, "O nome é obrigatório"),
  phone: z.string().trim().min(1, "O telefone é obrigatório"),
});

type UserFormData = z.infer<typeof userSchema>;
type EditableUserField = keyof UserFormData;

const initialUserData: UserFormData = {
  name: "Lucas Soares Lima",
  phone: "21 9 8934-3424",
};

// Exibe os dados do usuário e permite editá-los individualmente.
export default function UserDetails({ id, onBack }: UserDetailsProps) {
  const [userData, setUserData] = useState(initialUserData);
  const [editingField, setEditingField] =
    useState<EditableUserField | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: initialUserData,
  });

  // Abre a edição do campo escolhido com seu valor atual.
  function handleEditField(field: EditableUserField) {
    reset(userData);
    setEditingField(field);
  }

  // Envia somente o campo ativo e atualiza os dados exibidos.
  function handleUserSubmit(data: UserFormData) {
    if (editingField === "name") {
      const update = { name: data.name };
      console.log(update);
      setUserData((currentData) => ({ ...currentData, ...update }));
    } else if (editingField === "phone") {
      const update = { phone: data.phone };
      console.log(update);
      setUserData((currentData) => ({ ...currentData, ...update }));
    }

    setEditingField(null);
  }

  // Descarta o valor digitado e encerra a edição.
  function handleCancelEdit() {
    reset(userData);
    setEditingField(null);
  }

  return (
    <div className="grid gap-6">
      <button
        type="button"
        onClick={onBack}
        aria-label="Voltar à etapa"
        className="flex w-fit items-center gap-2 text-sm text-muted-foreground hover:opacity-70"
      >
        <ArrowLeftIcon size={16} />
        Voltar
      </button>
      <div className="flex gap-4 items-center justify-between">
        <div className="flex gap-2 items-center">
          <img alt="" className="w-4 h-4 rounded-md" />
          <div className="grid">
            <span className="text-accent-foreground">{userData.name}</span>
            <small className="text-muted-foreground">{userData.phone}</small>
            <small className="text-muted-foreground">{id}</small>
          </div>
        </div>
        <div className="flex gap-1 items-center bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300 cursor-pointer px-2 rounded-[4px]">
          Deletar
          <XIcon size={16} />
        </div>
      </div>
      <span className="text-muted-foreground">Dados</span>
      <div className="grid gap-4">
        <div className="flex gap-2 items-center justify-between">
          <div className="w-full grid">
            <small className="text-accent-foreground">Nome</small>
            {editingField === "name" ? (
              <form
                onSubmit={handleSubmit(handleUserSubmit)}
                className="flex gap-2"
              >
                <input
                  type="text"
                  placeholder="Alteração de dados"
                  aria-label="Alterar nome"
                  aria-invalid={Boolean(errors.name)}
                  {...register("name")}
                  className="w-full text-muted-foreground border-b outline-none border-b-slate-500"
                />
                {errors.name && (
                  <small className="text-red-500">
                    {errors.name.message}
                  </small>
                )}
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    aria-label="Cancelar edição do nome"
                    className="p-2 border shadow-md rounded hover:opacity-60"
                  >
                    <XIcon size={16} />
                  </button>
                  <button
                    type="submit"
                    aria-label="Confirmar alteração do nome"
                    className="p-2 border shadow-md rounded hover:opacity-60"
                  >
                    <CheckIcon size={16} />
                  </button>
                </div>
              </form>
            ) : (
              <div className="w-full text-muted-foreground border-b border-b-slate-500">
                {userData.name}
              </div>
            )}
          </div>
          {!editingField && (
            <button
              type="button"
              onClick={() => handleEditField("name")}
              aria-label="Editar nome"
              className="text-muted-foreground"
            >
              <SquarePenIcon size={20} />
            </button>
          )}
        </div>
        <div className="flex gap-2 items-center justify-between">
          <div className="w-full grid">
            <small className="text-accent-foreground">Telefone</small>
            {editingField === "phone" ? (
              <form
                onSubmit={handleSubmit(handleUserSubmit)}
                className="flex gap-2"
              >
                <input
                  type="text"
                  placeholder="Alteração de dados"
                  aria-label="Alterar telefone"
                  aria-invalid={Boolean(errors.phone)}
                  {...register("phone")}
                  className="w-full text-muted-foreground border-b outline-none border-b-slate-500"
                />
                {errors.phone && (
                  <small className="text-red-500">
                    {errors.phone.message}
                  </small>
                )}
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    aria-label="Cancelar edição do telefone"
                    className="p-2 border shadow-md rounded hover:opacity-60"
                  >
                    <XIcon size={16} />
                  </button>
                  <button
                    type="submit"
                    aria-label="Confirmar alteração do telefone"
                    className="p-2 border shadow-md rounded hover:opacity-60"
                  >
                    <CheckIcon size={16} />
                  </button>
                </div>
              </form>
            ) : (
              <div className="w-full text-muted-foreground border-b border-b-slate-500">
                {userData.phone}
              </div>
            )}
          </div>
          {!editingField && (
            <button
              type="button"
              onClick={() => handleEditField("phone")}
              aria-label="Editar telefone"
              className="text-muted-foreground"
            >
              <SquarePenIcon size={20} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
