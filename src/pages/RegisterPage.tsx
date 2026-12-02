import {
  ArrowLeftIcon,
  CirclePlusIcon,
  MailIcon,
  RectangleEllipsisIcon,
  UserIcon,
} from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { Axios } from "@/utils/axios";
import { NotificationFail, NotificationSuccess } from "@/utils/notification";
import * as z from "zod";
import { ToastContainer } from "react-toastify";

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
    formState: { errors },
  } = useForm<Register>({
    resolver: zodResolver(registerSchema),
  });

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
      <main className="h-screen">
        <div
          onClick={() => navigate("/login")}
          className="flex items-center p-4 cursor-pointer"
        >
          <ArrowLeftIcon size={16} className="text-muted-foreground" />
          <p className="text-muted-foreground text-[12px] bg-white p-1 rounded-md">
            Voltar para o Login
          </p>
        </div>
        <div className="p-2">
          <ToastContainer />
          <form
            onSubmit={handleSubmit(handleRegister)}
            className="grid p-10 gap-8  bg-white rounded-md shadow-md"
          >
            <label className="grid gap-1 items-center">
              <span className="flex gap-1 justify-center w-full">
                <input
                  type="text"
                  {...register("name")}
                  placeholder="Insira seu Nome..."
                  className="w-full text-blue-900 text-[12px] p-2 bg-white shadow-md outline-none focus:border-primary focus:ring-0 rounded-[4px]"
                />
                <span className="flex items-center bg-blue-500 rounded-br-[4px] rounded-tr-[4px] p-1">
                  <UserIcon size={20} className="text-blue-50" />
                </span>
              </span>
              {errors.name && (
                <small className="text-red-600">{errors.name.message}</small>
              )}
            </label>
            <label className="grid gap-1 items-center">
              <span className="flex gap-1 justify-center w-full">
                <input
                  type="email"
                  {...register("email")}
                  placeholder="Insira seu Email..."
                  className="w-full text-blue-900 text-[12px] p-2 bg-white shadow-md outline-none focus:border-primary focus:ring-0 rounded-[4px]"
                />
                <span className="flex items-center bg-blue-500 rounded-br-[4px] rounded-tr-[4px] p-1">
                  <MailIcon size={20} className="text-blue-50" />
                </span>
              </span>
              {errors.email && (
                <small className="text-red-600">{errors.email.message}</small>
              )}
            </label>

            <label className="grid gap-1 items-center">
              <span className="flex gap-1 justify-center w-full">
                <input
                  type="password"
                  {...register("password")}
                  placeholder="Insira sua Senha"
                  className="w-full text-blue-900 text-[12px] p-2 bg-white shadow-md outline-none focus:border-primary focus:ring-0 rounded-[4px]"
                />
                <span className="flex items-center bg-blue-500 rounded-br-[4px] rounded-tr-[4px] p-1">
                  <RectangleEllipsisIcon size={20} className="text-blue-50" />
                </span>
              </span>
              {errors.password && (
                <small className="text-red-600">
                  {errors.password.message}
                </small>
              )}
            </label>

            <label className="grid gap-1 items-center">
              <span className="flex gap-1 justify-center w-full">
                <input
                  type="password"
                  {...register("confirmPassword")}
                  placeholder="Confirme sua Senha"
                  className="w-full text-blue-900 text-[12px] p-2 bg-white shadow-md outline-none focus:border-primary focus:ring-0 rounded-[4px]"
                />
                <span className="flex items-center bg-blue-500 rounded-br-[4px] rounded-tr-[4px] p-1">
                  <RectangleEllipsisIcon size={20} className="text-blue-50" />
                </span>
              </span>
              {errors.confirmPassword && (
                <small className="text-red-600">
                  {errors.confirmPassword.message}
                </small>
              )}
            </label>

            <div className="flex gap-1 justify-center w-full shadow-lg shadow-blue-500/50">
              <button
                type="submit"
                className=" w-full bg-blue-500  text-blue-50 font-extrabold rounded-bl-[4px] rounded-tl-[4px] p-1 cursor-pointer"
              >
                <p>Cadastre-se</p>
              </button>
              <span className="flex items-center bg-blue-500 rounded-br-[4px] rounded-tr-[4px] p-1">
                <CirclePlusIcon size={20} className=" text-blue-50" />
              </span>
            </div>
          </form>
        </div>
      </main>
    </>
  );
}
