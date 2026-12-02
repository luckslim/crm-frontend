import { SquarePenIcon } from "lucide-react";


export default function RecordDetails() {
  return (
    <div className="grid gap-6 ">
      <span className="text-muted-foreground">Ficha de Cliente</span>
      <div className="grid gap-4 pr-7 scrollbar-thin overflow-auto h-100">
        <div className="flex gap-2 items-center justify-between">
          <div className="w-full grid">
            <small className="text-accent-foreground">interesse</small>
            <div className="w-full text-muted-foreground border-b border-b-slate-500">
              Lorem
            </div>
          </div>
          <button
            type="button"
            aria-label="Editar nome"
            className="text-muted-foreground"
          >
            <SquarePenIcon size={20} />
          </button>
        </div>
        <div className="flex gap-2 items-center justify-between">
          <div className="w-full grid">
            <small className="text-accent-foreground">Origem</small>
            <div className="w-full text-muted-foreground border-b border-b-slate-500">
              Lorem
            </div>
          </div>
          <button
            type="button"
            aria-label="Editar nome"
            className="text-muted-foreground"
          >
            <SquarePenIcon size={20} />
          </button>
        </div>
        <div className="flex gap-2 items-center justify-between">
          <div className="w-full grid">
            <small className="text-accent-foreground">
              Propriedade de Interesse
            </small>
            <div className="w-full text-muted-foreground border-b border-b-slate-500">
              Lorem
            </div>
          </div>
          <button
            type="button"
            aria-label="Editar nome"
            className="text-muted-foreground"
          >
            <SquarePenIcon size={20} />
          </button>
        </div>
        <div className="flex gap-2 items-center justify-between">
          <div className="w-full grid">
            <small className="text-accent-foreground">Investimento</small>
            <div className="w-full text-muted-foreground border-b border-b-slate-500">
              Lorem
            </div>
          </div>
          <button
            type="button"
            aria-label="Editar nome"
            className="text-muted-foreground"
          >
            <SquarePenIcon size={20} />
          </button>
        </div>
        <div className="flex gap-2 items-center justify-between">
          <div className="w-full grid">
            <small className="text-accent-foreground">Próximo Contato</small>
            <div className="w-full text-muted-foreground border-b border-b-slate-500">
              Lorem
            </div>
          </div>
          <button
            type="button"
            aria-label="Editar nome"
            className="text-muted-foreground"
          >
            <SquarePenIcon size={20} />
          </button>
        </div>
        <div className="flex gap-2 items-center justify-between">
          <div className="w-full grid">
            <small className="text-accent-foreground">Periodo</small>
            <div className="w-full text-muted-foreground border-b border-b-slate-500">
              Lorem
            </div>
          </div>
          <button
            type="button"
            aria-label="Editar nome"
            className="text-muted-foreground"
          >
            <SquarePenIcon size={20} />
          </button>
        </div>
        <div className="flex gap-2 items-center justify-between">
          <div className="w-full grid">
            <small className="text-accent-foreground">Tags</small>
            <div className="w-full text-muted-foreground border-b border-b-slate-500">
              Lorem
            </div>
          </div>
          <button
            type="button"
            aria-label="Editar nome"
            className="text-muted-foreground"
          >
            <SquarePenIcon size={20} />
          </button>
        </div>
        <div className="flex gap-2 items-center justify-between">
          <div className="w-full grid">
            <small className="text-accent-foreground">Anotações</small>
            <div className="w-full text-muted-foreground border-b border-b-slate-500">
              Lorem
            </div>
          </div>
          <button
            type="button"
            aria-label="Editar nome"
            className="text-muted-foreground"
          >
            <SquarePenIcon size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
