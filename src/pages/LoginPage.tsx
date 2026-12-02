import { Axios } from "@/utils/axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyIcon, RectangleEllipsisIcon, UserIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import * as z from "zod";
import { NotificationFail, NotificationSuccess } from "@/utils/notification";
import axios from "axios";
import { ToastContainer } from "react-toastify";

const login = z.object({
  email: z.email(),
  password: z.string(),
});

type Login = z.infer<typeof login>;

export default function LoginPage() {
  const navigate = useNavigate();

  const { register, handleSubmit } = useForm<Login>({
    resolver: zodResolver(login),
  });

  async function handleRegister(data: Login) {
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
        console.log(error.response?.data?.message);

        NotificationFail("Falha no Login", `${error.response?.data?.message}`);
      }
    }
  }

  return (
    <>
      <main>
        <div className="p-2">
          <div className="p-4 bg-white shadow-md rounded-md">
            <h1 className="font-bold">Bem vindo!</h1>
            <small className="text-muted-foreground">
              Faça o Login para continuar
            </small>
          </div>
        </div>
        <div className="p-2">
          <ToastContainer/>
          <form
            onSubmit={handleSubmit(handleRegister)}
            className="grid p-10 gap-8 bg-white rounded-md shadow-xl"
          >
            <label className="grid gap-1 items-center">
              <span className="flex gap-1  justify-center w-full">
                <input
                  type="text"
                  {...register("email")}
                  placeholder="Insira seu Email..."
                  className=" w-full text-blue-900 text-[12px] p-2 bg-white shadow-md outline-none focus:border-primary focus:ring-0 rounded-[4px]"
                />
                <span className="flex items-center bg-blue-500 rounded-br-[4px] rounded-tr-[4px] p-1">
                  <UserIcon size={20} className=" text-blue-50" />
                </span>
              </span>
            </label>

            <label className="grid gap-1 items-center">
              <span className="flex gap-1  justify-center w-full">
                <input
                  type="password"
                  {...register("password")}
                  placeholder="Insira sua Senha"
                  className=" w-full text-blue-900 text-[12px] p-2 bg-white shadow-md outline-none focus:border-primary focus:ring-0 rounded-[4px]"
                />
                <span className="flex items-center bg-blue-500 rounded-br-[4px] rounded-tr-[4px] p-1">
                  <RectangleEllipsisIcon size={20} className=" text-blue-50" />
                </span>
              </span>
            </label>
            <div className="flex gap-1  justify-center w-full">
              <button
                type="submit"
                className=" w-full bg-blue-500 shadow-lg shadow-blue-500/50 text-blue-50 font-extrabold rounded-bl-[4px] rounded-tl-[4px] p-1 cursor-pointer"
              >
                <p>Entrar</p>
              </button>
              <span className="flex items-center bg-blue-500 rounded-br-[4px] rounded-tr-[4px] p-1">
                <KeyIcon size={20} className=" text-blue-50" />
              </span>
            </div>
            <div className="flex gap-1 items-center ">
              <p className="text-muted-foreground text-[15px]">
                Ainda não é Inscrito?{" "}
              </p>
              <a
                onClick={() => navigate("/register")}
                className="text-blue-900 cursor-pointer font-semibold text-[15px] "
              >
                Cadastre-se
              </a>
            </div>
          </form>
        </div>
      </main>
    </>
  );
}
