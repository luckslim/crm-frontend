import { Axios } from "@/utils/axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type FieldErrors } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import * as z from "zod";
import { NotificationFail, NotificationSuccess } from "@/utils/notification";
import axios from "axios";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useState } from "react";
import { InfoIcon, SendHorizonalIcon } from "lucide-react";

const login = z.object({
  email: z.email("Informe um email válido."),
  password: z.string().min(1, "Informe sua senha."),
});

type Login = z.infer<typeof login>;

export default function LoginPage() {
  const [state, setState] = useState<boolean>(false);

  const navigate = useNavigate();

  const { register, handleSubmit } = useForm<Login>({
    resolver: zodResolver(login),
  });

  function handleInvalid(errors: FieldErrors<Login>) {
    const firstError = Object.values(errors).find(
      (error) => error?.message,
    )?.message;

    NotificationFail(
      "Erro no login",
      String(firstError ?? "Verifique os campos informados."),
    );
  }

  async function handleLogin(data: Login) {
    try {
      const response = await Axios.post(`/admin/auth`, {
        email: data.email,
        password: data.password,
      });

      const { access_token } = response.data;

      Cookies.set("token", access_token, { expires: 1 });

      NotificationSuccess("Login Feito com sucesso", "redirecionando...");

      setTimeout(() => {
        navigate("/home");
      }, 3000);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message ?? error.message;
        NotificationFail("Falha no login", String(message));
      } else {
        NotificationFail(
          "Falha no login",
          "Não foi possível concluir o login.",
        );
      }
    }
  }

  return (
    <>
      <main className="flex h-screen items-center justify-center">
        <form
          onSubmit={handleSubmit(handleLogin, handleInvalid)}
          className="grid  w-full gap-6 p-15"
        >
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
              placeholder="Insira sua Senha..."
              {...register("password")}
              type="password"
              className="w-full outline-none border-b border-slate-300 text-muted-foreground"
            />
            <span
              onClick={() => setState(true)}
              className="flex cursor-pointer  justify-end text-sm mt-5 text-muted-foreground hover:opacity-60"
            >
              Esqueceu sua senha?
            </span>
          </div>
          <button
            type="submit"
            className="bg-slate-950 text-accent p-2 rounded-[4px] cursor-pointer hover:opacity-60"
          >
            Entrar
          </button>
          <span className="flex gap-4">
            <p>Ainda não é Inscrito?</p>
            <a
              onClick={() => navigate("/register")}
              className="text-muted-foreground cursor-pointer hover:opacity-60 "
            >
              Cadastre-se
            </a>
          </span>
        </form>
      </main>
      <Sheet open={state} onOpenChange={setState}>
        <SheetContent side="top">
          <div className="grid p-2 gap-2 ">
            <div className="flex text-muted-foreground items-stretch gap-2 p-2 border-2  border-blue-400">
              <div className="p-1">
                <InfoIcon />
              </div>
              <div className="grid gap-2">
                <p>Informe seu Email de Cadastro</p>

                <small>1- Enviaremos uma mensagem para seu email.</small>

                <small>2- Crie uma nova senha</small>
              </div>
            </div>
            <div className="flex   gap-2 items-center justify-between">
              <input
                placeholder="Informe seu email..."
                type="text"
                className="w-full p-1 outline-none border border-slate-300 rounded-[4px] text-blue-900"
              />
              <button className="text-muted-foreground p-1.5 border rounded-[4px] cursor-pointer  hover:bg-black hover:text-white">
                <SendHorizonalIcon />
              </button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
