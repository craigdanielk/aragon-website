"use client";

import { useId, type ComponentPropsWithRef, type ReactNode } from "react";
import { cx } from "./cx";

interface FieldMeta {
  label: string;
  /** Shown under the control until there is an error. */
  hint?: string;
  /** Turns the control red and is announced. Say what to do, not just what is wrong. */
  error?: string;
  /** Marks the field "optional". Required fields are the default and carry no mark. */
  optional?: boolean;
  hideLabel?: boolean;
  /** Classes for the wrapper; `className` styles the control. */
  fieldClassName?: string;
}

const control =
  "w-full rounded-control border bg-raised text-body text-fg placeholder:text-fg-subtle " +
  "transition-colors duration-quick hover:border-fg-subtle " +
  "focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent " +
  "disabled:opacity-60 disabled:bg-sunken";

const border = (error?: string) => (error ? "border-danger" : "border-line-control");

function useFieldIds(id: string | undefined, { hint, error }: Pick<FieldMeta, "hint" | "error">) {
  const auto = useId();
  const fieldId = id ?? auto;
  const noteId = hint || error ? `${fieldId}-note` : undefined;
  return { fieldId, noteId };
}

function Field({
  id,
  noteId,
  label,
  hint,
  error,
  optional,
  hideLabel,
  fieldClassName,
  children,
}: FieldMeta & { id: string; noteId?: string; children: ReactNode }) {
  return (
    <div className={cx("grid content-start gap-1.5", fieldClassName)}>
      <label htmlFor={id} className={cx("text-small font-medium text-fg", hideLabel && "sr-only")}>
        {label}
        {optional && <span className="ml-2 font-normal text-fg-subtle">optional</span>}
      </label>
      {children}
      {noteId && (
        <p id={noteId} role={error ? "alert" : undefined} className={cx("text-small", error ? "text-danger" : "text-fg-subtle")}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

export type InputProps = FieldMeta & ComponentPropsWithRef<"input">;

export function Input({ label, hint, error, optional, hideLabel, fieldClassName, id, className, required, ...rest }: InputProps) {
  const { fieldId, noteId } = useFieldIds(id, { hint, error });
  return (
    <Field {...{ label, hint, error, optional, hideLabel, fieldClassName, noteId }} id={fieldId}>
      <input
        id={fieldId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={noteId}
        className={cx(control, border(error), "h-11 px-3", className)}
        {...rest}
      />
    </Field>
  );
}

export type TextareaProps = FieldMeta & ComponentPropsWithRef<"textarea">;

export function Textarea({ label, hint, error, optional, hideLabel, fieldClassName, id, className, rows = 4, ...rest }: TextareaProps) {
  const { fieldId, noteId } = useFieldIds(id, { hint, error });
  return (
    <Field {...{ label, hint, error, optional, hideLabel, fieldClassName, noteId }} id={fieldId}>
      <textarea
        id={fieldId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={noteId}
        className={cx(control, border(error), "px-3 py-2.5 resize-y", className)}
        {...rest}
      />
    </Field>
  );
}

export type SelectProps = FieldMeta &
  Omit<ComponentPropsWithRef<"select">, "children"> & {
    options: { value: string; label: string; disabled?: boolean }[];
    /** Adds an empty first choice. */
    placeholder?: string;
  };

export function Select({ label, hint, error, optional, hideLabel, fieldClassName, id, className, options, placeholder, ...rest }: SelectProps) {
  const { fieldId, noteId } = useFieldIds(id, { hint, error });
  return (
    <Field {...{ label, hint, error, optional, hideLabel, fieldClassName, noteId }} id={fieldId}>
      <span className="relative block">
        <select
          id={fieldId}
          aria-invalid={error ? true : undefined}
          aria-describedby={noteId}
          className={cx(control, border(error), "h-11 appearance-none pl-3 pr-10", className)}
          {...rest}
        >
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value} disabled={o.disabled}>
              {o.label}
            </option>
          ))}
        </select>
        <svg viewBox="0 0 12 12" className="pointer-events-none absolute right-3 top-1/2 size-3 -translate-y-1/2 text-fg-muted" aria-hidden="true">
          <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </Field>
  );
}

export type CheckboxProps = Omit<ComponentPropsWithRef<"input">, "type"> & { label: string; hint?: string };

export function Checkbox({ label, hint, id, className, ...rest }: CheckboxProps) {
  const { fieldId, noteId } = useFieldIds(id, { hint });
  return (
    <div className={cx("flex items-start gap-3", className)}>
      <input
        id={fieldId}
        type="checkbox"
        aria-describedby={noteId}
        className="mt-0.5 size-5 shrink-0 cursor-pointer rounded-control accent-accent"
        {...rest}
      />
      <div>
        <label htmlFor={fieldId} className="cursor-pointer text-small text-fg">
          {label}
        </label>
        {hint && (
          <p id={noteId} className="text-small text-fg-subtle">
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}
