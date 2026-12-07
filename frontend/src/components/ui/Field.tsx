import { clsx } from "clsx";
import { ChevronDown, Search } from "lucide-react";
import { useId } from "react";
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
} from "react";
import "./ui.css";

export function Field({
  label,
  htmlFor,
  helper,
  error,
  children,
}: {
  label: ReactNode;
  htmlFor?: string;
  helper?: ReactNode;
  error?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="ss-field">
      <label className="ss-field-label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {error ? (
        <span className="ss-field-error" role="alert">
          {error}
        </span>
      ) : (
        helper && <span className="ss-field-helper">{helper}</span>
      )}
    </div>
  );
}

export function Input({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={clsx("ss-input", className)} {...props} />;
}

export function DateField(props: InputHTMLAttributes<HTMLInputElement>) {
  return <Input type="date" {...props} />;
}

export function SearchField({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="ss-search-wrap">
      <Search size={15} className="ss-search-icon" aria-hidden="true" />
      <input
        type="search"
        className={clsx("ss-input", className)}
        {...props}
      />
    </div>
  );
}

export function Select({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="ss-select-wrap">
      <select className={clsx("ss-select", className)} {...props}>
        {children}
      </select>
      <ChevronDown size={15} className="ss-select-chevron" aria-hidden="true" />
    </div>
  );
}

export function Checkbox({
  label,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <label className="ss-check-label" htmlFor={id}>
      <input
        id={id}
        type="checkbox"
        className="ss-checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>{label}</span>
    </label>
  );
}

export function Switch({
  label,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <label className="ss-switch" htmlFor={id}>
      <input
        id={id}
        type="checkbox"
        className="ss-switch-input"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="ss-switch-track" aria-hidden="true">
        <span className="ss-switch-thumb" />
      </span>
      <span>{label}</span>
    </label>
  );
}
