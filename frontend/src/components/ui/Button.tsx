import { clsx } from "clsx";
import { Check, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import "./ui.css";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "icon";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  success?: boolean;
  icon?: ReactNode;
  iconRight?: ReactNode;
  viewerLocked?: boolean;
}

export function Button({
  variant = "secondary",
  size = "md",
  loading = false,
  success = false,
  icon,
  iconRight,
  viewerLocked = false,
  disabled,
  title,
  className,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  const isDisabled = Boolean(disabled || loading);
  const resolvedTitle =
    title ?? (viewerLocked && isDisabled ? "Operator login required" : undefined);

  return (
    <motion.button
      type={type}
      whileTap={isDisabled ? undefined : { scale: 0.98 }}
      disabled={isDisabled}
      title={resolvedTitle}
      className={clsx(
        "ss-btn",
        variant === "primary" && "ss-btn-primary",
        variant === "ghost" && "ss-btn-ghost",
        variant === "danger" && "ss-btn-danger",
        variant === "icon" && "ss-btn-icon",
        size === "sm" && "ss-btn-sm",
        size === "lg" && "ss-btn-lg",
        className,
      )}
      {...(rest as Record<string, unknown>)}
    >
      {loading ? (
        <Loader2 size={15} className="ss-spin" aria-hidden="true" />
      ) : success ? (
        <Check size={15} aria-hidden="true" />
      ) : (
        icon && <span aria-hidden="true" style={{ display: "inline-flex" }}>{icon}</span>
      )}
      {children}
      {iconRight && !loading && (
        <span aria-hidden="true" style={{ display: "inline-flex" }}>
          {iconRight}
        </span>
      )}
    </motion.button>
  );
}
