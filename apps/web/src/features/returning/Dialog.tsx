import { useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { useI18n } from "../../i18n";

const QUIET_CHECK_MS = 400;
/** Becomes true once no other dialog is open, so two never stack. */
export function useQuietMoment(waiting: boolean): boolean {
  const [quiet, setQuiet] = useState(false);
  useEffect(() => {
    if (!waiting) return setQuiet(false);
    const check = () => {
      if (document.querySelector("dialog[open]")) return;
      setQuiet(true);
      clearInterval(timer);
    };
    const timer = setInterval(check, QUIET_CHECK_MS);
    return () => clearInterval(timer);
  }, [waiting]);
  return waiting && quiet;
}

/** Native modal in the style of the career dialogs. `data-first` marks the control that gets the focus. */
export function Dialog({
  id,
  title,
  onClose,
  children,
}: {
  id: string;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const { t } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    const before = document.activeElement as HTMLElement | null;
    if (dialog && !dialog.open) {
      dialog.showModal();
      dialog.querySelector<HTMLElement>("[data-first]")?.focus({ preventScroll: true });
    }
    return () => {
      if (before?.isConnected) before.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog ref={ref} className="career-modal ret-modal" aria-labelledby={id} onClose={onClose}>
      <header>
        <h2 id={id}>{title}</h2>
        <button type="button" className="btn" aria-label={t("common.close")} onClick={() => ref.current?.close()}>
          <X size={18} aria-hidden />
        </button>
      </header>
      <div className="career-content">{children}</div>
    </dialog>
  );
}
