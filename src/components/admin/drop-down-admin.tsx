import { useState } from "react";
import {
  CreditCardIcon,
  ListIcon,
  LogOutIcon,
  SettingsIcon,
  UserIcon,
} from "lucide-react";

import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "../ui/dropdown-menu";

import { Sheet } from "../ui/sheet";
import SheetOptionRecord from "./sheet-option-record";
import Cookies from "js-cookie";
import { useNavigate } from "react-router-dom";

export default function DropDownAdmin() {
  const [openSheet, setOpenSheet] = useState(false);
  const navigate = useNavigate()

  async function handleLogout() {
    Cookies.remove("token");
    navigate("/login")
  }

  return (
    <>
      <DropdownMenuContent className="mx-12">
        <DropdownMenuItem>
          <UserIcon />
          Profile
        </DropdownMenuItem>

        <DropdownMenuItem onSelect={() => setOpenSheet(true)}>
          <ListIcon />
          Ficha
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

      <Sheet open={openSheet} onOpenChange={setOpenSheet}>
        <SheetOptionRecord />
      </Sheet>
    </>
  );
}
