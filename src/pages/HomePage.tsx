import Model from "@/components/model/model";
import Group from "@/components/group/group";
import Admin from "@/components/admin/card-admin";
import Search from "@/components/model/search";
import Schedules from "@/components/schedules/schedules";

export default function HomePage() {
  return (
    <main className=" px-4 h-[100vh] overflow-y-auto">
      <Admin />
      <Search />
      <Schedules />
      <Model />
      <Group />
    </main>
  );
}
