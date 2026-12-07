import { AlertTriangle, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef } from "react";
import type { ReactNode } from "react";
import { useFocusTrap } from "../../lib/hooks";
import { popIn } from "../../lib/motion";
import { Button } from "./Button";
import "./ui.css";

export function Modal({
  open,
  onClose,
  eyebrow,
  title,
  footer,
  children,
}: {
  open: boolean;
  onClose: () => void;
  eyebrow?: ReactNode;
  title: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const modalRef = useRef<HTMLDivElement>(null);
  useFocusTrap(open, modalRef, onClose);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="ss-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={modalRef}
            className="ss-modal"
            role="dialog"
            aria-modal="true"
            aria-label={typeof title === "string" ? title : "Confirmation"}
            variants={popIn}
            initial="hidden"
            animate="visible"
            exit="hidden"
          >
            <div className="ss-modal-head">
              <div>
                {eyebrow && <div className="ss-eyebrow">{eyebrow}</div>}
                <h2 className="ss-card-title">{title}</h2>
              </div>
              <Button
                variant="icon"
                size="sm"
                aria-label="Close dialog"
                onClick={onClose}
                icon={<X size={16} />}
              />
            </div>
            <div className="ss-modal-body">{children}</div>
            {footer && <div className="ss-modal-foot">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ConfirmDialog({
  open,
  onCancel,
  onConfirm,
  title,
  message,
  confirmLabel = "Confirm",
  danger = false,
  busy = false,
}: {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  busy?: boolean;
}) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      eyebrow="SAFETY CONFIRMATION"
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
          <Button
            variant={danger ? "danger" : "primary"}
            loading={busy}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="ss-row-wrap" style={{ alignItems: "flex-start", flexWrap: "nowrap" }}>
        <AlertTriangle
          size={20}
          style={{ color: danger ? "var(--danger)" : "var(--warn)", flexShrink: 0, marginTop: 2 }}
          aria-hidden="true"
        />
        <p style={{ color: "var(--ink-2)" }}>{message}</p>
      </div>
    </Modal>
  );
}
