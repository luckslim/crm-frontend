import Model from "@/components/model/model";
import Group from "@/components/group/group";
import Admin from "@/components/admin/card-admin";

export default function HomePage() {
  return (
    <main className="grid gap-4 p-2">
      <Admin />
      <div className="grid gap-4 p-4 shadow-xl rounded-md">
        <Model />
        <Group />
      </div>
    </main>
  );
}
