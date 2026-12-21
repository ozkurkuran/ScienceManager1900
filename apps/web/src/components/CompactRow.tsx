import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronRight, X } from "lucide-react";
import { useI18n } from "../i18n";
import { MOBILE_QUERY, useMedia } from "../settings";

export function useListLayout() {
  const { preferences } = useI18n();
  return useMedia(MOBILE_QUERY) && preferences.mobile.lists;
}
function Sheet({
  name,
  close,
  children,
}: {
  name: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { t } = useI18n();
  useEffect(() => {
    const node = ref.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      className="record-sheet"
      aria-label={name}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div>
        <div className="sheet-head">
          <strong>{name}</strong>
          <button
            className="icon-btn"
            type="button"
            aria-label={t("common.close")}
            onClick={close}
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function CompactRow({
  list,
  name,
  meta,
  score,
  price,
  children,
}: {
  list: boolean;
  name: string;
  meta: string;
  score?: number;
  price: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const { pick } = useI18n();
  if (!list) return children;
  return (
    <div className="compact-entry">
      <button
        type="button"
        className="record-row"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <span>
          <strong>{name}</strong>
          <small>{meta}</small>
        </span>
        {score !== undefined && (
          <b className="mono">
            <span className="sr-only">{pick("Puan|Score")} </span>
            {score}/100
          </b>
        )}
        <span className="mono">{price}</span>
        <ChevronRight size={16} />
      </button>
      {open && (
        <Sheet name={name} close={() => setOpen(false)}>
          {children}
        </Sheet>
      )}
    </div>
  );
}
