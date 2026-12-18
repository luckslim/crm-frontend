import { useState } from "react";
import {
  AlarmClockPlusIcon,
  CreditCardIcon,
  ListIcon,
  LogOutIcon,
  SendHorizonalIcon,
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
import SheetTime from "./sheet-time";
import MessageSheet from "./sheet-message";
import SheetProfiler from "./sheet-profiler";

export default function DropDownAdmin() {
  const [openSheet, setOpenSheet] = useState(false);
  const [openSheetTimes, setOpenSheetTimes] = useState(false);
  const [openSheetMessage, setOpenSheetMessage] = useState(false);
  const [openSheetProfile, setOpenSheetProfile] = useState(false);

  const navigate = useNavigate();

  async function handleLogout() {
    Cookies.remove("token");
    navigate("/login");
  }

  return (
    <>
      <DropdownMenuContent className="mx-8">
        <DropdownMenuItem onClick={() => setOpenSheetProfile(true)}>
          <UserIcon />
          Perfil
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => setOpenSheet(true)}>
          <ListIcon />
          Ficha
        </DropdownMenuItem>

        <DropdownMenuItem onClick={() => setOpenSheetTimes(true)}>
          <AlarmClockPlusIcon />
          Horários
        </DropdownMenuItem>

        <DropdownMenuItem onClick={() => setOpenSheetMessage(true)}>
          <SendHorizonalIcon />
          Mensagens
        </DropdownMenuItem>

        <DropdownMenuItem>
          <CreditCardIcon />
          Assinatura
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
      <Sheet open={openSheetTimes} onOpenChange={setOpenSheetTimes}>
        <SheetTime />
      </Sheet>
      <Sheet open={openSheetMessage} onOpenChange={setOpenSheetMessage}>
        <MessageSheet />
      </Sheet>
      <Sheet open={openSheetProfile} onOpenChange={setOpenSheetProfile}>
        <SheetProfiler />
      </Sheet>
    </>
  );
}
