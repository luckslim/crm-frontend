import { toast } from "react-toastify";

export function NotificationSuccess(message?: string, data?: string) {
  toast.success(
    <div className="flex flex-col gap-1">
      <label className="text-sm font-semibold">
        {message ?? "Operação realizada"}
      </label>

      <p className="text-xs">
        {data ?? "A operação foi concluída com suceswso."}
      </p>
    </div>,
    {
      position: "bottom-left",
      autoClose: 2000,
      hideProgressBar: false,
      closeOnClick: false,
      pauseOnHover: true,
      draggable: true,
      theme: "colored",
      className: "p-0 w-[400px] border border-purple-600/40",
      ariaLabel: "Notificação",
    },
  );
}

export function NotificationFail(message?: string, data?: string) {
  toast.warn(
    <div className="flex flex-col gap-1">
      <label className="text-sm font-semibold">
        {message ?? "Erro"}
      </label>

      <p className="text-xs">
        {data ?? "A operação não foi concluída com sucesso."}
      </p>
    </div>,
    {
      position: "bottom-right",
      autoClose: 2000,
      hideProgressBar: false,
      closeOnClick: false,
      pauseOnHover: true,
      draggable: true,
      theme: "colored",
      className: "p-0 w-[400px] border border-purple-600/40",
      ariaLabel: "Notificação",
    },
  );
}