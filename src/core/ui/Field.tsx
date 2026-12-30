import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { cn } from '@/core/utils/cn';

const CONTROL =
  'block w-full rounded-md border bg-white px-3 text-sm text-stone-900 shadow-sm placeholder:text-stone-400 ' +
  'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 disabled:bg-stone-100 disabled:text-stone-500';

function controlClass(invalid: boolean, extra?: string) {
  return cn(CONTROL, invalid ? 'border-red-400' : 'border-stone-300', extra);
}

interface FieldProps {
  label: string;
  /** Error message (e.g. errors.ratePerGram?.message from react-hook-form). */
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  /** Render prop gets the id to put on the control so the label is linked to it. */
  children: (id: string) => ReactNode;
}

/** Label + control + hint/error. Prefer the ready-made Input/Select/Textarea below. */
export function Field({ label, error, hint, required, className, children }: FieldProps) {
  const id = useId();
  return (
    <div className={cn('space-y-1', className)}>
      <label htmlFor={id} className="block text-sm font-medium text-stone-700">
        {label}
        {required && <span className="ml-0.5 text-red-600">*</span>}
      </label>
      {children(id)}
      {error ? (
        <p className="text-xs text-red-600" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-stone-500">{hint}</p>
      ) : null}
    </div>
  );
}

type Common = { label: string; error?: string; hint?: string; containerClassName?: string };

export type InputProps = InputHTMLAttributes<HTMLInputElement> & Common & { ref?: Ref<HTMLInputElement> };

/** Text/number/date input with label and error. Works with react-hook-form: <Input {...register('name')} />. */
export function Input({
  label,
  error,
  hint,
  required,
  containerClassName,
  className,
  ref,
  ...rest
}: InputProps) {
  return (
    <Field label={label} error={error} hint={hint} required={required} className={containerClassName}>
      {(id) => (
        <input
          id={id}
          ref={ref}
          aria-invalid={!!error}
          required={required}
          className={controlClass(!!error, cn('h-10', className))}
          {...rest}
        />
      )}
    </Field>
  );
}

export interface SelectOption {
  value: string;
  label: string;
}

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> &
  Common & {
    options: readonly SelectOption[];
    /** Adds a first empty option, e.g. 'All metals' for filters or 'Select…' for forms. */
    placeholder?: string;
    ref?: Ref<HTMLSelectElement>;
  };

export function Select({
  label,
  error,
  hint,
  required,
  options,
  placeholder,
  containerClassName,
  className,
  ref,
  ...rest
}: SelectProps) {
  return (
    <Field label={label} error={error} hint={hint} required={required} className={containerClassName}>
      {(id) => (
        <select
          id={id}
          ref={ref}
          aria-invalid={!!error}
          required={required}
          className={controlClass(!!error, cn('h-10 pr-8', className))}
          {...rest}
        >
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> &
  Common & { ref?: Ref<HTMLTextAreaElement> };

export function Textarea({
  label,
  error,
  hint,
  required,
  containerClassName,
  className,
  ref,
  ...rest
}: TextareaProps) {
  return (
    <Field label={label} error={error} hint={hint} required={required} className={containerClassName}>
      {(id) => (
        <textarea
          id={id}
          ref={ref}
          rows={3}
          aria-invalid={!!error}
          required={required}
          className={controlClass(!!error, cn('py-2', className))}
          {...rest}
        />
      )}
    </Field>
  );
}
