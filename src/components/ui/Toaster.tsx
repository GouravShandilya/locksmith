import { RiCheckboxCircleFill, RiErrorWarningFill, RiInformationFill } from "@remixicon/react";
import { useToastStore, type ToastKind } from "@/stores/toast";

const icons: Record<ToastKind, React.ReactNode> = {
  success: <RiCheckboxCircleFill size={18} className="text-success" />,
  error: <RiErrorWarningFill size={18} className="text-danger" />,
  info: <RiInformationFill size={18} className="text-accent" />,
};

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          onClick={() => dismiss(t.id)}
          className="animate-fade-up pointer-events-auto flex min-w-64 max-w-sm cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-surface px-4 py-3 text-sm shadow-card"
        >
          {icons[t.kind]}
          {t.message}
        </div>
      ))}
    </div>
  );
}
