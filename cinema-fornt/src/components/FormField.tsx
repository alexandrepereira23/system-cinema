import { clsx } from 'clsx';
import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

interface BaseProps {
  label: string;
  error?: string;
  required?: boolean;
}

interface InputProps extends BaseProps, InputHTMLAttributes<HTMLInputElement> {
  as?: 'input';
}

interface TextareaProps extends BaseProps, TextareaHTMLAttributes<HTMLTextAreaElement> {
  as: 'textarea';
}

interface SelectProps extends BaseProps, SelectHTMLAttributes<HTMLSelectElement> {
  as: 'select';
  children: React.ReactNode;
}

type FormFieldProps = InputProps | TextareaProps | SelectProps;

const fieldBase =
  'w-full rounded-lg px-3 py-2.5 text-sm transition-all duration-150 input-dark';

export default function FormField(props: FormFieldProps) {
  const { label, error, required, as = 'input', ...rest } = props;

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
        {required && <span className="ml-1 text-red-400">*</span>}
      </label>

      {as === 'textarea' ? (
        <textarea
          {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
          className={clsx(
            fieldBase,
            'resize-none',
            error && 'border-red-500/50',
            rest.className,
          )}
          rows={3}
        />
      ) : as === 'select' ? (
        <select
          {...(rest as SelectHTMLAttributes<HTMLSelectElement>)}
          className={clsx(fieldBase, error && 'border-red-500/50', rest.className)}
        >
          {(rest as SelectProps).children}
        </select>
      ) : (
        <input
          {...(rest as InputHTMLAttributes<HTMLInputElement>)}
          className={clsx(
            fieldBase,
            error && 'border-red-500/50',
            rest.className,
          )}
        />
      )}

      {error && (
        <p className="flex items-center gap-1 text-xs text-red-400">
          <span>⚠</span> {error}
        </p>
      )}
    </div>
  );
}
