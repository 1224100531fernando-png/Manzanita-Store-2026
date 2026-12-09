import type { InputHTMLAttributes, ReactNode } from 'react'

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  hint?: string
  trailing?: ReactNode
}

export function Field({ label, hint, trailing, id, ...props }: FieldProps) {
  const inputId = id ?? props.name

  return (
    <div>
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>

      <div className="relative">
        <input
          id={inputId}
          {...props}
          className="w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-[15px] transition outline-none placeholder:text-muted/60 focus:border-brand focus:ring-4 focus:ring-brand/10"
        />

        {trailing && (
          <div className="absolute inset-y-0 right-2 flex items-center">
            {trailing}
          </div>
        )}
      </div>

      {hint && (
        <p className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      )}
    </div>
  )
}
