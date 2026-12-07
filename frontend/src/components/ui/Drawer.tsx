import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef } from "react";
import type { ReactNode } from "react";
import { useFocusTrap } from "../../lib/hooks";
import { slideInRight } from "../../lib/motion";
import { Button } from "./Button";
import "./ui.css";

export function Drawer({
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
  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(open, panelRef, onClose);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="ss-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={panelRef}
            className="ss-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={typeof title === "string" ? title : "Details"}
            variants={slideInRight}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <div className="ss-drawer-head">
              <div>
                {eyebrow && <div className="ss-eyebrow">{eyebrow}</div>}
                <h2 className="ss-card-title">{title}</h2>
              </div>
              <Button
                variant="ghost"
                size="sm"
                aria-label="Close"
                onClick={onClose}
                icon={<X size={16} />}
              >
                Close
              </Button>
            </div>
            <div className="ss-drawer-body">{children}</div>
            {footer && <div className="ss-drawer-foot">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
