import {
  CogIcon,
  CreditCardIcon,
  GripIcon,
  LogOutIcon,
  SettingsIcon,
  UserIcon,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./avatar";
import { Badge } from "./badge";
import * as z from "zod";
import { Axios } from "@/utils/axios";
import { useQuery } from "@tanstack/react-query";
import Cookies from "js-cookie";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { useNavigate } from "react-router-dom";
import { truncateText } from "@/utils/text-small";

const admin = z.object({
  Id: z.string(),
  name: z.string(),
  email: z.string(),
});

type Admin = z.infer<typeof admin>;

export default function Admin() {
  const navigate = useNavigate();
  const { data: dataAdmin, error } = useQuery({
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

  async function handleLogout() {
    Cookies.remove("token");
    navigate("/login");
  }
  return (
    <>
      {error ? (
        <div>Erro ao carregar administrador</div>
      ) : (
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

              <small className="flex items-center gap-2 text-muted-foreground">
                {dataAdmin?.email} <GripIcon size={10}/> {truncateText(dataAdmin?.Id)}
              </small>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="p-2 border shadow-md bg-slate-50 rounded-[4px] hover:opacity-60">
                <CogIcon size={23} />
              </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent>
              <DropdownMenuItem>
                <UserIcon />
                Profile
              </DropdownMenuItem>

              <DropdownMenuItem>
                <CreditCardIcon />
                Billing
              </DropdownMenuItem>

              <DropdownMenuItem>
                <SettingsIcon />
                Settings
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem onClick={handleLogout} variant="destructive">
                <LogOutIcon />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
    </>
  );
}
