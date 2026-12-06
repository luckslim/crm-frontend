import Model from "@/components/model/model";
import Group from "@/components/group/group";
import Admin from "@/components/admin/card-admin";
import Navigate from "@/components/ui/navigate";

export default function HomePage() {
  return (
    <main className="grid gap-4 p-8">
      <Admin />
      <Navigate />
      <div className="grid gap-4 p-4 shadow-xl rounded-md">
        <Model />
        <Group />
      </div>
    </main>
  );
}
