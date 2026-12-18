import { CogIcon, GripIcon, UserIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Badge } from "../ui/badge";
import * as z from "zod";
import { Axios } from "@/utils/axios";
import { useQuery } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { DropdownMenu, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { truncateText } from "@/utils/text-small";
import DropDownAdmin from "./drop-down-admin";
import { AppContext } from "@/utils/app-context";
import { useContext, useEffect } from "react";
import { NotificationFail } from "@/utils/notification";

const admin = z.object({
  Id: z.string(),
  name: z.string(),
  email: z.string(),
});

type Admin = z.infer<typeof admin>;

export default function Admin() {
  const { whatsappProfileImage } = useContext(AppContext);
  const { data: dataAdmin, error } = useQuery({
    queryKey: ["admin"],
    queryFn: handleGetAdminAuth,
  });

  useEffect(() => {
    if (error) {
      NotificationFail("Erro ao carregar administrador", "Não foi possível carregar os dados do administrador.");
    }
  }, [error]);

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
      {!error && (
        <div className="flex p-4 items-center justify-between shadow-sm rounded-md">
          <div className="flex items-center gap-4">
            <Avatar>
              <AvatarImage
                src={whatsappProfileImage ?? undefined}
                className="rounded-[4px]"
              />
              <AvatarFallback>
                <UserIcon  size={20}/>
              </AvatarFallback>
            </Avatar>

            <div className="grid">
              <span className="flex gap-1 font-bold">
                {dataAdmin?.name}
                <Badge className="bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300">
                  Disponível
                </Badge>
              </span>

              <small className="flex items-center gap-2 text-muted-foreground">
                {dataAdmin?.email} <GripIcon size={10} />{" "}
                {truncateText(dataAdmin?.Id)}
              </small>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="p-2 text-muted-foreground border shadow-md bg-slate-50 rounded-[4px] hover:opacity-60">
                <CogIcon size={23} />
              </button>
            </DropdownMenuTrigger>
            <DropDownAdmin />
          </DropdownMenu>
        </div>
      )}
    </>
  );
}
