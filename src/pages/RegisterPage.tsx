import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { useForm, type FieldErrors } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { Axios } from "@/utils/axios";
import { NotificationFail, NotificationSuccess } from "@/utils/notification";
import * as z from "zod";
import { ArrowLeftIcon } from "lucide-react";

const registerSchema = z
  .object({
    name: z.string().trim().min(1, "Informe seu nome."),
    email: z.email("Informe um email válido."),
    password: z.string().min(1, "Informe sua senha."),
    confirmPassword: z.string().min(1, "Confirme sua senha."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não conferem.",
    path: ["confirmPassword"],
  });

type Register = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
  } = useForm<Register>({
    resolver: zodResolver(registerSchema),
  });

  function handleInvalid(errors: FieldErrors<Register>) {
    const firstError = Object.values(errors).find((error) => error?.message)
      ?.message;

    NotificationFail(
      "Erro no cadastro",
      String(firstError ?? "Verifique os campos informados."),
    );
  }

  async function handleRegister(data: Register) {
    try {
      await Axios.post("/create/admin", {
        adminName: data.name,
        email: data.email,
        password: data.password,
      });

      NotificationSuccess(
        "Cadastro feito com sucesso",
        "Redirecionando para o login...",
      );

      setTimeout(() => {
        navigate("/login");
      }, 3000);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message ?? error.message;
        NotificationFail("Falha no cadastro", String(message));
      } else {
        NotificationFail(
          "Falha no cadastro",
          "Não foi possível concluir o cadastro.",
        );
      }
    }
  }

  return (
    <>
      <div className="p-2" >
        <button onClick={()=> navigate("/login")} className="flex px-4 py-1 gap-2 rounded-md items-center shadow-md text-muted-foreground cursor-pointer hover:opacity-60"><ArrowLeftIcon size={20}/>Voltar a home</button>
      </div>
      <main className="flex h-screen items-center justify-center">
        <form
          onSubmit={handleSubmit(handleRegister, handleInvalid)}
          className="grid  w-full gap-6 p-15"
        >
          <div className="w-full  justify-start">
            <small>Nome</small>
            <input
              placeholder="Insira seu nome..."
              type="text"
              {...register("name")}
              className="w-full outline-none border-b-2 border-slate-300 text-muted-foreground"
            />
          </div>
          <div className="w-full  justify-start">
            <small>Email</small>
            <input
              placeholder="Insira seu email..."
              type="email"
              {...register("email")}
              className="w-full outline-none border-b-2 border-slate-300 text-muted-foreground"
            />
          </div>
          <div className="w-full  justify-start">
            <small>Senha</small>
            <input
              placeholder="Insira sua senha..."
              {...register("password")}
              type="password"
              className="w-full outline-none border-b border-slate-300 text-muted-foreground"
            />
          </div>
          <div className="w-full  justify-start">
            <small>Confirme sua senha</small>
            <input
              placeholder="Confirme sua senha..."
              {...register("confirmPassword")}
              type="password"
              className="w-full outline-none border-b border-slate-300 text-muted-foreground"
            />
          </div>
          <button
            type="submit"
            className="bg-slate-950 text-accent p-2 rounded-[4px] cursor-pointer hover:opacity-60"
          >
            Cadastrar
          </button>
        </form>
      </main>
    </>
  );
}
