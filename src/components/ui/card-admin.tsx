import {
  CogIcon,
  CreditCardIcon,
  LogOutIcon,
  TrashIcon,
  UserRoundCog,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./avatar";
import { Badge } from "./badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog";
import * as z from "zod";
import { Axios } from "@/utils/axios";
import { useQuery } from "@tanstack/react-query";
import Cookies from "js-cookie";

const admin = z.object({
  Id: z.string(),
  name: z.string(),
  email: z.string(),
});

type Admin = z.infer<typeof admin>;

export default function Admin() {
  const {
    data: dataAdmin,
    // isLoading,
    // error,
  } = useQuery({
    queryKey: ["admin"],
    queryFn: handleGetAdminAuth,
  });

  async function handleGetAdminAuth(): Promise<Admin> {
    const access_token = Cookies.get("token");

    const response = await Axios.get("/admin", {
      headers: {
        Authorization: `Bearer ${access_token}`,
      },
    });

    return admin.parse(response.data);
  }

  return (
    <>
      <div className="flex p-4 items-center justify-between shadow-xl rounded-md">
        <div className="flex items-center gap-4">
          <Avatar>
            <AvatarImage src="https://github.com/shadcn.png" />
            <AvatarFallback>CN</AvatarFallback>
          </Avatar>
          <div className="grid">
            <span className="flex gap-1 font-bold">
              {dataAdmin?.name}
              <Badge className="bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300">
                Disponível
              </Badge>
            </span>
            <small className="text-muted-foreground">{dataAdmin?.email}</small>
          </div>
        </div>
        {/* dialog admin */}
        <Dialog>
          <DialogTrigger>
            <CogIcon className="bg-slate-200 rounded-md cursor-pointer" />
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex gap-2 items-center">
                Configurações <CogIcon size={20} />
              </DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 p-4 shadow-xl rounded-md">
              <div className="flex p-4 gap-2 items-center justify-between  hover:opacity-60 rounded-md cursor-pointer border-b-2">
                <p>Editar dados do Usuários</p>
                <UserRoundCog className="rounded-md cursor-pointer" />
              </div>
              <div className="flex p-4 gap-2 items-center justify-between  hover:opacity-60 rounded-md cursor-pointer border-b-2">
                <p>Status de Assinatura</p>
                <CreditCardIcon className="  rounded-md cursor-pointer" />
              </div>
              <div className="flex p-4 gap-2 items-center justify-between  hover:opacity-60 rounded-md cursor-pointer border-b-2">
                <p>Sair</p>
                <LogOutIcon className="  rounded-md cursor-pointer" />
              </div>
              <div className="flex p-4 gap-2 items-center justify-between  hover:opacity-60 rounded-md cursor-pointer border-b-2">
                <p className="text-red-500">Deletar Conta</p>
                <TrashIcon className="bg-red-200 text-red-500  rounded-md cursor-pointer" />
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
