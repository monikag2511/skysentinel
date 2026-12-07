import { clsx } from "clsx";
import type { ReactNode } from "react";
import "./ui.css";

export function Card({
  eyebrow,
  title,
  description,
  actions,
  footer,
  variant = "default",
  tone,
  compact = false,
  className,
  children,
}: {
  eyebrow?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  variant?: "default" | "tinted" | "interactive";
  tone?: "ok" | "warn" | "danger" | "info";
  compact?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <section
      className={clsx(
        "ss-card card",
        compact && "ss-card-compact",
        variant === "interactive" && "ss-card-interactive",
        variant === "tinted" && "ss-card-tinted",
        tone && `ss-card-tone-${tone}`,
        className,
      )}
    >
      {(eyebrow || title || description || actions) && (
        <div className="ss-card-head">
          <div>
            {eyebrow && <div className="ss-eyebrow">{eyebrow}</div>}
            {title && <h2 className="ss-card-title">{title}</h2>}
            {description && <p className="ss-card-desc">{description}</p>}
          </div>
          {actions && <div className="ss-row-wrap">{actions}</div>}
        </div>
      )}
      {children}
      {footer && <div className="ss-card-footer">{footer}</div>}
    </section>
  );
}
