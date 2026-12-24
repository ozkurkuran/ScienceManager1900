import { useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";
import { X } from "lucide-react";
import { useI18n } from "../../i18n";
import "./rescue.css";

/** Native dialog on a sheet of ledger paper; focus and Escape come from the browser. */
export function Modal({
  title,
  className = "",
  onClose,
  children,
}: {
  title: string;
  className?: string;
  onClose: () => void;
  children: (close: () => void) => ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const { t } = useI18n();
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);
  const close = () => ref.current?.close();
  return (
    <dialog ref={ref} className={"rescue-modal " + className} aria-labelledby={id} onClose={onClose}>
      <header>
        <h2 id={id}>{title}</h2>
        <button type="button" className="btn btn-square" aria-label={t("common.close")} onClick={close}>
          <X size={18} aria-hidden />
        </button>
      </header>
      <div className="rescue-sheet">{children(close)}</div>
    </dialog>
  );
}

/** One line of the ledger: what, and how much. */
export function Line({ label, children, tone }: { label: string; children: ReactNode; tone?: "danger" | "success" }) {
  return (
    <div className={"rescue-line" + (tone ? " tone-" + tone : "")}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
