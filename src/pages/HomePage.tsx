import Model from "@/components/ui/model";
import Group from "@/components/ui/group";
import Admin from "@/components/ui/card-admin";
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
